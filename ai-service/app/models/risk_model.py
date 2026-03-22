import joblib
import numpy as np
import os
from typing import Tuple

# ─── Model singleton ─────────────────────────────────────────────────────────
_model  = None
_scaler = None


def load_model():
    global _model, _scaler

    model_path  = os.getenv('MODEL_PATH',  'ml/artifacts/risk_model.pkl')
    scaler_path = os.getenv('SCALER_PATH', 'ml/artifacts/scaler.pkl')

    if not os.path.exists(model_path):
        raise FileNotFoundError(
            f"Model not found at {model_path}. "
            f"Run: python ml/training/train_model.py"
        )

    _model  = joblib.load(model_path)
    _scaler = joblib.load(scaler_path)
    print(f"✅ ML model loaded from {model_path}")


def predict_risk(features: np.ndarray) -> Tuple[int, float]:
    """
    Run the ML model on a feature vector.
    Returns (risk_score: int, confidence: float)
    """
    global _model, _scaler

    if _model is None or _scaler is None:
        load_model()

    # Scale features
    features_scaled = _scaler.transform(features.reshape(1, -1))

    # Predict
    raw_score = _model.predict(features_scaled)[0]

    # Clip to 0-100 and round
    risk_score = int(np.clip(round(raw_score), 0, 100))

    # Confidence based on feature completeness
    non_zero   = np.count_nonzero(features)
    confidence = round(min(non_zero / len(features) * 1.2, 1.0), 2)

    return risk_score, confidence


def get_feature_importances() -> dict:
    """Return feature importances from the trained model"""
    global _model

    if _model is None:
        load_model()

    from app.utils.feature_engineer import FEATURE_NAMES

    importances = _model.feature_importances_
    return {
        name: round(float(imp), 4)
        for name, imp in zip(FEATURE_NAMES, importances)
    }
