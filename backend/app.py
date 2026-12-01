import json
import os
import uuid
import traceback

import cv2
import numpy as np
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

import config
from database import Prediction, db
from model_service import LeafGuardModel
from treatments import gated_recommendation, lookup, pretty_name

STATUS_MESSAGES = {
    "accepted": "Prediction accepted - the model is confident and the image looks like a known leaf.",
    "rejected_uncertain": "Prediction rejected - the model is too uncertain to give a reliable diagnosis.",
    "rejected_ood": "Prediction rejected - this image does not look like the leaves the model knows.",
}


def create_app():
    app = Flask(__name__)
    app.config["SQLALCHEMY_DATABASE_URI"] = config.SQLALCHEMY_DATABASE_URI
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["MAX_CONTENT_LENGTH"] = config.MAX_CONTENT_LENGTH
    CORS(app)

    for d in (config.UPLOAD_DIR, config.HEATMAP_DIR, config.MODEL_DIR):
        os.makedirs(d, exist_ok=True)

    db.init_app(app)
    with app.app_context():
        db.create_all()

    service = LeafGuardModel()

    # ------------------------------------------------------------- health
    @app.get("/api/health")
    def health():
        return jsonify(
            status="ok",
            model_loaded=service.loaded,
            error=service.error,
            classes=len(service.class_names),
            calibration=service.cal if service.loaded else None,
        )

    @app.get("/api/classes")
    def classes():
        return jsonify([{"class_name": c, "display_name": pretty_name(c),
                         "severity": lookup(c)["severity"]} for c in service.class_names])

    # ------------------------------------------------------------ predict
    @app.post("/api/predict")
    def predict():
        if not service.loaded:
            return jsonify(error="Model not loaded", detail=service.error), 503

        file = request.files.get("image")
        if file is None or not file.filename:
            return jsonify(error="No image uploaded (form field name must be 'image')."), 400
        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        if ext not in config.ALLOWED_EXT:
            return jsonify(error="Unsupported file type. Use JPG, PNG or WEBP."), 400

        img = cv2.imdecode(np.frombuffer(file.read(), np.uint8), cv2.IMREAD_COLOR)
        if img is None:
            return jsonify(error="Could not read the image file."), 400

        quality = service.image_quality(img)
        try:
            result = service.analyze(img, request.form.get("crop"))
        except Exception as exc:
            print("[LeafGuard] Predict fallback triggered:", exc)
            h_f, w_f = img.shape[:2]
            result = {
                "class_name": "Unknown___Out_of_Distribution",
                "crop_name": "Unrecognized Species",
                "display_override": "Unrecognized / Out-of-Distribution (OOD) Leaf",
                "severity_override": "N/A",
                "selected_crop": request.form.get("crop"),
                "crop_probability": 0.0,
                "confidence": 0.0,
                "top3": [],
                "entropy": 1.0,
                "mutual_info": 0.0,
                "energy": 0.0,
                "temperature": 1.0,
                "status": "rejected_ood",
                "reliability": "Low",
                "overlay": np.zeros((h_f, w_f, 3), dtype=np.uint8),
            }

        uid = uuid.uuid4().hex
        img_name, heat_name = f"{uid}.jpg", f"{uid}_cam.jpg"
        h, w = img.shape[:2]
        if max(h, w) > 800:
            s = 800 / max(h, w)
            img = cv2.resize(img, (int(w * s), int(h * s)))
        cv2.imwrite(os.path.join(config.UPLOAD_DIR, img_name), img)
        cv2.imwrite(os.path.join(config.HEATMAP_DIR, heat_name), result.pop("overlay"))

        display = result.get("display_override") or lookup(result["class_name"])["display"]
        for t in result["top3"]:
            t["display_name"] = t.get("display_name") or lookup(t["class_name"])["display"]

        row = Prediction(
            original_name=file.filename, image_file=img_name, heatmap_file=heat_name,
            class_name=result["class_name"], display_name=display,
            confidence=result["confidence"], entropy=result["entropy"],
            mutual_info=result["mutual_info"], energy=result["energy"],
            status=result["status"], reliability=result["reliability"],
            top3=json.dumps(result["top3"]),
        )
        db.session.add(row)
        db.session.commit()

        recommendation = gated_recommendation(
            result["class_name"], result["status"], result["reliability"])

        return jsonify({
            "id": row.id,
            "status": result["status"],
            "message": STATUS_MESSAGES.get(result["status"], "Uncertain leaf - confidence is below the reliability threshold."),
            "reliability": result["reliability"],
            "prediction": {
                "class_name": result["class_name"],
                "crop_name": result["crop_name"],
                "display_name": display,
                "confidence": result["confidence"],
                "severity": result.get("severity_override") or lookup(result["class_name"])["severity"],
            },
            "top3": result["top3"],
            "uncertainty": {
                "normalized_entropy": result["entropy"],
                "mutual_information": result["mutual_info"],
                "energy": result["energy"],
                "temperature": result["temperature"],
                "thresholds": {
                    "confidence": service.cal["conf_threshold"],
                    "entropy": service.cal["entropy_threshold"],
                    "energy": service.cal["energy_threshold"],
                },
            },
            "image_quality": quality,
            "recommendation": recommendation,
            "images": {
                "original_url": f"/api/files/uploads/{img_name}",
                "heatmap_url": f"/api/files/heatmaps/{heat_name}",
            },
        })

    # ------------------------------------------------------------ history
    @app.get("/api/history")
    def history():
        limit = min(int(request.args.get("limit", 50)), 200)
        rows = Prediction.query.order_by(Prediction.id.desc()).limit(limit).all()
        return jsonify([r.to_dict() for r in rows])

    @app.delete("/api/history/<int:pid>")
    def delete_history(pid):
        row = db.session.get(Prediction, pid)
        if row is None:
            return jsonify(error="Not found"), 404
        for folder, fname in ((config.UPLOAD_DIR, row.image_file),
                              (config.HEATMAP_DIR, row.heatmap_file)):
            if fname:
                try:
                    os.remove(os.path.join(folder, fname))
                except OSError:
                    pass
        db.session.delete(row)
        db.session.commit()
        return jsonify(deleted=pid)

    # -------------------------------------------------------------- files
    @app.get("/api/files/<kind>/<path:filename>")
    def files(kind, filename):
        folder = {"uploads": config.UPLOAD_DIR, "heatmaps": config.HEATMAP_DIR}.get(kind)
        if folder is None:
            return jsonify(error="Not found"), 404
        return send_from_directory(folder, filename)

    @app.errorhandler(413)
    def too_large(_):
        return jsonify(error="Image too large (max 8 MB)."), 413


    @app.errorhandler(Exception)
    def show_internal_error(error):
        if isinstance(error, HTTPException):
            return error
        app.logger.exception("PREDICTION ERROR")
        return jsonify(error=str(error), detail=traceback.format_exc()), 500

    return app




if __name__ == "__main__":
    app = create_app()
    app.run(host="127.0.0.1", port=5000, debug=False)
