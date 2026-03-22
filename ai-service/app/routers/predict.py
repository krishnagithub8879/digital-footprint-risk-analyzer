from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict
import numpy as np

from app.models.risk_model import predict_risk
from app.utils.feature_engineer import features_from_simple

router = APIRouter()


class PredictRequest(BaseModel):
    currentScore:    int
    breachCount:     int   = 0
    darkWebHits:     int   = 0
    pasteCount:      int   = 0
    publicProfiles:  int   = 0
    hasDmarc:        bool  = True
    hasSpf:          bool  = True
    dataPoints:      int   = 0
    months:          int   = 6


class PredictionPoint(BaseModel):
    month:     str
    predicted: int
    scenario:  str


class PredictResponse(BaseModel):
    success:       bool
    currentScore:  int
    predictions:   List[PredictionPoint]
    worstCase:     int
    bestCase:      int
    trend:         str
    advice:        str


@router.post("/predict", response_model=PredictResponse)
async def predict_future_risk(request: PredictRequest):
    """
    Predictive risk analysis — forecasts future risk score
    based on current posture and trends.
    Three scenarios: no action, partial remediation, full remediation.
    """

    months_ahead = min(request.months, 12)
    month_names  = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
    months       = month_names[:months_ahead]

    predictions = []

    for i, month in enumerate(months):
        progress = (i + 1) / months_ahead

        # No action — score drifts slightly upward
        no_action_data = {
            'breachCount':    request.breachCount + int(progress * 2),
            'darkWebHits':    request.darkWebHits,
            'pasteCount':     request.pasteCount  + int(progress),
            'publicProfiles': request.publicProfiles,
            'hasDmarc':       request.hasDmarc,
            'hasSpf':         request.hasSpf,
            'dataPoints':     request.dataPoints,
        }
        no_action_features  = features_from_simple(no_action_data)
        no_action_score, _  = predict_risk(no_action_features)
        no_action_score     = int(np.clip(no_action_score + np.random.normal(0, 2), 0, 100))

        predictions.append(PredictionPoint(
            month     = month,
            predicted = no_action_score,
            scenario  = 'no_action',
        ))

        # Partial fix — score decreases moderately
        partial_data = {
            'breachCount':    max(request.breachCount - int(progress * 2), 0),
            'darkWebHits':    request.darkWebHits,
            'pasteCount':     max(request.pasteCount - int(progress), 0),
            'publicProfiles': max(request.publicProfiles - int(progress * 1.5), 0),
            'hasDmarc':       request.hasDmarc or (progress > 0.5),
            'hasSpf':         request.hasSpf   or (progress > 0.3),
            'dataPoints':     request.dataPoints,
        }
        partial_features  = features_from_simple(partial_data)
        partial_score, _  = predict_risk(partial_features)
        partial_score     = int(np.clip(partial_score + np.random.normal(0, 2), 0, 100))

        predictions.append(PredictionPoint(
            month     = month,
            predicted = partial_score,
            scenario  = 'partial_fix',
        ))

        # Full remediation — score drops significantly
        full_data = {
            'breachCount':    max(request.breachCount - int(progress * 4), 0),
            'darkWebHits':    max(request.darkWebHits - int(progress * 2), 0),
            'pasteCount':     0,
            'publicProfiles': max(request.publicProfiles - int(progress * 3), 0),
            'hasDmarc':       True,
            'hasSpf':         True,
            'dataPoints':     request.dataPoints,
        }
        full_features  = features_from_simple(full_data)
        full_score, _  = predict_risk(full_features)
        full_score     = int(np.clip(full_score + np.random.normal(0, 2), 0, 100))

        predictions.append(PredictionPoint(
            month     = month,
            predicted = full_score,
            scenario  = 'full_remediation',
        ))

    no_action_scores = [p.predicted for p in predictions if p.scenario == 'no_action']
    full_fix_scores  = [p.predicted for p in predictions if p.scenario == 'full_remediation']

    worst_case = max(no_action_scores) if no_action_scores else request.currentScore
    best_case  = min(full_fix_scores)  if full_fix_scores  else request.currentScore

    trend = 'increasing' if worst_case > request.currentScore + 5 else \
            'stable'     if worst_case <= request.currentScore + 5 else 'decreasing'

    advice = (
        "Your risk is actively increasing. Immediate action required."
        if trend == 'increasing' else
        "Your risk is stable but can be significantly reduced with the recommended actions."
        if trend == 'stable' else
        "Good progress — continue implementing the security recommendations."
    )

    return PredictResponse(
        success      = True,
        currentScore = request.currentScore,
        predictions  = predictions,
        worstCase    = worst_case,
        bestCase     = best_case,
        trend        = trend,
        advice       = advice,
    )
