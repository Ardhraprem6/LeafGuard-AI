import json
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Prediction(db.Model):
    __tablename__ = "predictions"

    id = db.Column(db.Integer, primary_key=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    original_name = db.Column(db.String(255))
    image_file = db.Column(db.String(255))
    heatmap_file = db.Column(db.String(255))
    class_name = db.Column(db.String(120))
    display_name = db.Column(db.String(160))
    confidence = db.Column(db.Float)
    entropy = db.Column(db.Float)
    mutual_info = db.Column(db.Float)
    energy = db.Column(db.Float)
    status = db.Column(db.String(32))        # accepted / rejected_uncertain / rejected_ood
    reliability = db.Column(db.String(16))   # High / Moderate / Low
    top3 = db.Column(db.Text)                # JSON string

    def to_dict(self):
        return {
            "id": self.id,
            "created_at": self.created_at.isoformat() + "Z",
            "original_name": self.original_name,
            "class_name": self.class_name,
            "display_name": self.display_name,
            "confidence": self.confidence,
            "entropy": self.entropy,
            "mutual_info": self.mutual_info,
            "energy": self.energy,
            "status": self.status,
            "reliability": self.reliability,
            "top3": json.loads(self.top3 or "[]"),
            "image_url": f"/api/files/uploads/{self.image_file}",
            "heatmap_url": f"/api/files/heatmaps/{self.heatmap_file}" if self.heatmap_file else None,
        }
