# LeafGuard AI 2.0
Uncertainty-aware & explainable deep learning framework for plant disease diagnosis and evidence-based treatment decision support.

## Project structure
```
leafguard-ai/
├── training/leafguard_training.ipynb   # Run in Google Colab (GPU) -> produces model files
├── backend/                            # Python Flask REST API + SQLite
│   ├── app.py                          # API routes
│   ├── model_service.py                # MobileNetV2, temp-scaling, MC-Dropout, energy OOD, Grad-CAM
│   ├── treatments.py                   # disease knowledge base + reliability-gated recommendations
│   ├── database.py / config.py
│   └── models/                         # put the 3 trained files here
├── frontend/                           # React (Vite) UI
└── requirements.txt
```

## Step 1 - Train the model (Google Colab)
1. Upload your dataset to Google Drive: `MyDrive/LeafGuard/dataset/<class_name>/*.jpg`
   (optional: `dataset/_ood/` with non-leaf images to evaluate OOD detection).
2. Open `training/leafguard_training.ipynb` in Colab, set **Runtime -> T4 GPU**, run all cells.
3. Download from `MyDrive/LeafGuard/outputs/` and copy into `backend/models/`:
   - `leafguard_mobilenetv2.keras`
   - `class_mapping.json`
   - `calibration.json`
   The same folder also contains the CNN model, graphs (PNG) and `performance_metrics.csv` for your report.

## Step 2 - Run the backend (VS Code terminal)
```
python -m venv venv
venv\Scripts\activate            # Windows   (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
cd backend
python app.py                    # http://127.0.0.1:5000
```
Check `http://127.0.0.1:5000/api/health` -> `"model_loaded": true`.

## Step 3 - Run the frontend (second terminal)
```
cd frontend
npm install
npm run dev                      # http://localhost:5173
```

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | backend + model status |
| GET | `/api/classes` | list of disease classes |
| POST | `/api/predict` | multipart field `image` -> diagnosis, uncertainty, Grad-CAM, recommendation |
| GET | `/api/history` | past scans (SQLite) |
| DELETE | `/api/history/<id>` | delete a scan |

## How the 9 algorithms map to the code
| # | Technique | Where |
|---|---|---|
| 1 | CNN baseline | notebook section 3 |
| 2 | MobileNetV2 transfer learning | notebook section 4 |
| 3 | Fine-tuning | notebook section 4, phase 2 |
| 4 | Temperature scaling | notebook section 6 -> `calibration.json`; applied in `model_service.py` |
| 5 | Monte Carlo Dropout | notebook section 7; `analyze()` in `model_service.py` (20 stochastic passes) |
| 6 | Grad-CAM | `_gradcam()` in `model_service.py` |
| 7 | Energy-based OOD | notebook section 8; `energy` check in `analyze()` |
| 8 | Selective prediction | notebook section 9; accept/reject logic in `analyze()` |
| 9 | Reliability-gated recommendation | `gated_recommendation()` in `treatments.py` |

## Decision logic
1. Energy score > threshold -> **rejected (OOD)**
2. Calibrated confidence < 0.70 or normalised entropy > threshold -> **rejected (uncertain)**
3. Otherwise **accepted**; reliability = *High* (conf >= 0.90 and low entropy) or *Moderate*
4. Recommendation: High -> full guidance, Moderate -> cautious guidance, Rejected -> withheld

## Notes
- The model must be trained first; until then the UI shows "model missing".
- Class names come from your dataset folder names; the knowledge base matches keywords such as "early blight", "leaf mold", "mosaic", "spider mite", so PlantVillage-style names work out of the box.
- Treatment text is general guidance - verify with an agronomist before real-world use.
