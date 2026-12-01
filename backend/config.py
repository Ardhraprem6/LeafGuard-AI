import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODEL_DIR, "leafguard_mobilenetv2.keras")
CALIB_PATH = os.path.join(MODEL_DIR, "calibration.json")
CLASS_MAP_PATH = os.path.join(MODEL_DIR, "class_mapping.json")

UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
HEATMAP_DIR = os.path.join(BASE_DIR, "heatmaps")
DB_PATH = os.path.join(BASE_DIR, "leafguard.db")
SQLALCHEMY_DATABASE_URI = "sqlite:///" + DB_PATH.replace("\\", "/")

MAX_CONTENT_LENGTH = 8 * 1024 * 1024  # 8 MB
ALLOWED_EXT = {"jpg", "jpeg", "png", "webp"}
IMG_SIZE = 224

# Used only if calibration.json is missing keys
DEFAULT_CALIBRATION = {
    "temperature": 1.0,
    "conf_threshold": 0.70,        # minimum calibrated confidence to accept
    "high_conf_threshold": 0.90,   # confidence needed for "High" reliability
    "entropy_threshold": 0.45,     # max normalised predictive entropy to accept
    "energy_threshold": 0.0,       # energy above this => out-of-distribution
    "mc_samples": 20,
}
