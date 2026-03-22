import numpy as np
from typing import Dict, Any, List

from app.utils.feature_engineer import extract_features, features_from_simple
from app.models.risk_model import predict_risk
from app.services.explainer import explain_prediction, explanations_to_xai_factors


def calculate_full_risk(osint: Dict, dark_web: Dict) -> Dict[str, Any]:
    """
    Full risk calculation pipeline:
    1. Extract features from OSINT + dark web data
    2. Run ML model to get risk score
    3. Run SHAP to explain the score
    4. Generate reasons, alerts, recommendations
    5. Build trend data
    """

    # Step 1: Extract features
    features = extract_features(osint, dark_web)

    # Step 2: ML prediction
    risk_score, confidence = predict_risk(features)

    # Step 3: SHAP explanation
    explanations = explain_prediction(features)
    xai_factors  = explanations_to_xai_factors(explanations)

    # Step 4: Risk level
    risk_level = (
        'Critical' if risk_score >= 80 else
        'High'     if risk_score >= 60 else
        'Medium'   if risk_score >= 40 else
        'Low'
    )

    # Step 5: Build reason bars for dashboard
    breach_count    = len(osint.get('breaches', []))
    dark_web_hits   = dark_web.get('totalHits', 0)
    paste_count     = len(osint.get('pastes', []))
    public_profiles = sum(1 for p in osint.get('socialProfiles', []) if p.get('public', False))
    data_points     = osint.get('dataPoints', 0)

    reasons = [
        {
            'label': 'Data leaks',
            'value': min(int(breach_count * 18), 95),
            'color': '#ef4444',
        },
        {
            'label': 'Social exposure',
            'value': min(int(public_profiles * 16), 85),
            'color': '#f59e0b',
        },
        {
            'label': 'Dark web hits',
            'value': min(int(dark_web_hits * 14), 80),
            'color': '#8b5cf6',
        },
        {
            'label': 'Weak passwords',
            'value': 65 if breach_count > 2 else 30,
            'color': '#06b6d4',
        },
        {
            'label': 'Location data',
            'value': min(int(public_profiles * 10), 55),
            'color': '#10b981',
        },
    ]

    # Step 6: Generate alerts
    alerts = _generate_alerts(osint, dark_web, risk_score)

    # Step 7: Generate recommendations
    recommendations = _generate_recommendations(osint, dark_web, risk_score)

    # Step 8: Build 6-month trend
    trend_data = _build_trend(risk_score)

    return {
        'riskScore':       risk_score,
        'riskLevel':       risk_level,
        'breachCount':     breach_count,
        'darkWebHits':     dark_web_hits,
        'dataPoints':      data_points,
        'reasons':         reasons,
        'alerts':          alerts,
        'recommendations': recommendations,
        'trendData':       trend_data,
        'xaiFactors':      xai_factors,
        'confidence':      confidence,
    }


def calculate_simple_risk(data: Dict) -> Dict[str, Any]:
    """Lightweight scoring from simple numeric inputs"""
    features   = features_from_simple(data)
    risk_score, confidence = predict_risk(features)

    risk_level = (
        'Critical' if risk_score >= 80 else
        'High'     if risk_score >= 60 else
        'Medium'   if risk_score >= 40 else
        'Low'
    )

    return {
        'riskScore':  risk_score,
        'riskLevel':  risk_level,
        'confidence': confidence,
    }


def _generate_alerts(osint: Dict, dark_web: Dict, score: int) -> List[Dict]:
    alerts = []

    active = dark_web.get('activeListings', 0)
    if active > 0:
        alerts.append({
            'type':    'critical',
            'title':   'Dark web exposure',
            'message': f"Your email was found on {active} active dark web marketplace{'s' if active > 1 else ''}",
            'time':    'Just now',
        })

    breaches = osint.get('breaches', [])
    if breaches:
        alerts.append({
            'type':    'warning',
            'title':   'Breach detected',
            'message': f"Found in {len(breaches)} data breaches including {breaches[0].get('name', 'unknown')}",
            'time':    'Just now',
        })

    pastes = osint.get('pastes', [])
    if pastes:
        alerts.append({
            'type':    'warning',
            'title':   'Paste site exposure',
            'message': f"Email found in {len(pastes)} public paste dumps",
            'time':    'Just now',
        })

    public = sum(1 for p in osint.get('socialProfiles', []) if p.get('public', False))
    if public > 2:
        alerts.append({
            'type':    'warning',
            'title':   'Social overexposure',
            'message': f"Your profile is publicly visible on {public} platforms",
            'time':    'Just now',
        })

    alerts.append({
        'type':    'info',
        'title':   'Scan completed',
        'message': f"OSINT scan finished — {osint.get('dataPoints', 0)} data points collected",
        'time':    'Just now',
    })

    return alerts


def _generate_recommendations(osint: Dict, dark_web: Dict, score: int) -> List[Dict]:
    recs = []

    if dark_web.get('activeListings', 0) > 0:
        recs.append({'icon': '🔐', 'text': 'Enable 2FA on all accounts immediately',     'priority': 'critical'})
        recs.append({'icon': '🔑', 'text': 'Change passwords on all breached services',  'priority': 'critical'})

    public = sum(1 for p in osint.get('socialProfiles', []) if p.get('public', False))
    if public > 2:
        recs.append({'icon': '📵', 'text': 'Remove personal info from public profiles',  'priority': 'warning'})

    if len(osint.get('pastes', [])) > 0:
        recs.append({'icon': '🌐', 'text': 'Request removal from data broker sites',     'priority': 'warning'})

    domain_info = osint.get('domainInfo', {})
    if not domain_info.get('dmarc', True):
        recs.append({'icon': '🛡️',  'text': 'Set up DMARC record for your domain',       'priority': 'warning'})

    recs.append({'icon': '📧', 'text': 'Use a unique email alias for public signups',  'priority': 'info'})
    recs.append({'icon': '🔍', 'text': 'Schedule a re-scan in 30 days',                'priority': 'info'})

    return recs[:6]


def _build_trend(current_score: int) -> List[Dict]:
    months    = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
    base      = max(current_score - 35, 5)
    increment = (current_score - base) / 5

    trend = []
    for i, month in enumerate(months):
        noise = int(np.random.normal(0, 3))
        score = int(np.clip(base + i * increment + noise, 0, 100))
        trend.append({'month': month, 'score': score})

    trend[-1]['score'] = current_score  # last point = actual score
    return trend
