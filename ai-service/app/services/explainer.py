import shap
import numpy as np
import joblib
import os
from typing import List, Dict

from app.utils.feature_engineer import FEATURE_NAMES

_explainer = None
_model     = None
_scaler    = None


def load_explainer():
    global _explainer, _model, _scaler

    model_path  = os.getenv('MODEL_PATH',  'ml/artifacts/risk_model.pkl')
    scaler_path = os.getenv('SCALER_PATH', 'ml/artifacts/scaler.pkl')

    _model   = joblib.load(model_path)
    _scaler  = joblib.load(scaler_path)

    # TreeExplainer works with gradient boosting models
    _explainer = shap.TreeExplainer(_model)
    print("✅ SHAP explainer loaded")


def explain_prediction(features: np.ndarray) -> List[Dict]:
    """
    Use SHAP to explain why the model gave a particular risk score.
    Returns list of factors with their contribution to the score.
    """
    global _explainer, _scaler

    if _explainer is None:
        load_explainer()

    # Scale features
    features_scaled = _scaler.transform(features.reshape(1, -1))

    # Get SHAP values
    shap_values = _explainer.shap_values(features_scaled)[0]

    # Build explanation
    explanations = []
    for i, (name, shap_val) in enumerate(zip(FEATURE_NAMES, shap_values)):
        if abs(shap_val) < 0.1:
            continue  # skip near-zero contributions

        explanations.append({
            'feature':      name,
            'value':        float(features[i]),
            'contribution': round(float(shap_val), 2),
            'direction':    'increase' if shap_val > 0 else 'decrease',
        })

    # Sort by absolute contribution
    explanations.sort(key=lambda x: abs(x['contribution']), reverse=True)

    return explanations[:6]  # top 6 factors


def explanations_to_xai_factors(explanations: List[Dict]) -> List[Dict]:
    """
    Convert raw SHAP explanations into human-readable XAI factors
    for the frontend.
    """

    label_map = {
        'breach_count':          'Data breach exposure',
        'dark_web_hits':         'Dark web detections',
        'active_listings':       'Active dark web listings',
        'paste_count':           'Paste site exposure',
        'public_profiles':       'Social media overexposure',
        'data_points_normalized':'Digital footprint size',
        'has_dmarc':             'Missing DMARC protection',
        'has_spf':               'Missing SPF protection',
        'breach_severity':       'Severity of breaches',
        'password_exposed':      'Password compromised',
    }

    color_map = {
        'breach_count':          '#ef4444',
        'dark_web_hits':         '#ef4444',
        'active_listings':       '#ef4444',
        'paste_count':           '#f59e0b',
        'public_profiles':       '#f59e0b',
        'data_points_normalized':'#06b6d4',
        'has_dmarc':             '#8b5cf6',
        'has_spf':               '#8b5cf6',
        'breach_severity':       '#ef4444',
        'password_exposed':      '#ef4444',
    }

    xai_factors = []
    for exp in explanations:
        feature    = exp['feature']
        contrib    = exp['contribution']
        sign       = '+' if contrib > 0 else ''
        color      = color_map.get(feature, '#64748b')

        xai_factors.append({
            'factor': label_map.get(feature, feature.replace('_', ' ').title()),
            'impact': f"{sign}{round(contrib)} pts",
            'points': abs(contrib),
            'color':  color,
        })

    return xai_factors
