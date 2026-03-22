from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict, Any
from app.utils.feature_engineer import extract_features, FEATURE_NAMES
from app.services.explainer import explain_prediction, explanations_to_xai_factors
from app.models.risk_model import get_feature_importances

router = APIRouter()


class ExplainRequest(BaseModel):
    osint:   Dict[str, Any]
    darkWeb: Dict[str, Any]


class ExplainResponse(BaseModel):
    success:          bool
    xaiFactors:       List[Dict]
    featureValues:    Dict[str, float]
    featureImportance:Dict[str, float]
    explanation:      str


@router.post("/explain", response_model=ExplainResponse)
async def explain_risk(request: ExplainRequest):
    """
    SHAP-based explainability endpoint.
    Returns why the model scored the risk as it did.
    """
    features     = extract_features(request.osint, request.darkWeb)
    explanations = explain_prediction(features)
    xai_factors  = explanations_to_xai_factors(explanations)
    importances  = get_feature_importances()

    feature_values = {
        name: round(float(val), 3)
        for name, val in zip(FEATURE_NAMES, features)
    }

    # Build human-readable explanation
    top = xai_factors[:3] if xai_factors else []
    if top:
        factors_text = ', '.join([f['factor'].lower() for f in top])
        explanation  = f"The risk score is primarily driven by: {factors_text}."
    else:
        explanation  = "Risk score is based on your digital footprint analysis."

    return ExplainResponse(
        success           = True,
        xaiFactors        = xai_factors,
        featureValues     = feature_values,
        featureImportance = importances,
        explanation       = explanation,
    )


@router.get("/explain/features")
async def get_feature_info():
    """Returns feature names and their model importances"""
    importances = get_feature_importances()
    return {
        'success':    True,
        'features':   FEATURE_NAMES,
        'importance': importances,
    }
