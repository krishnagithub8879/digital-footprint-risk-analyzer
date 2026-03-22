from fastapi import APIRouter
from app.schemas.scan_schema import ScoreOnlyRequest, ScoreOnlyResponse
from app.services.risk_calculator import calculate_simple_risk

router = APIRouter()


@router.post("/score", response_model=ScoreOnlyResponse)
async def get_score(data: ScoreOnlyRequest):
    """
    Quick risk score from simple numeric inputs.
    No OSINT collection needed — just pass counts directly.
    """
    result = calculate_simple_risk(data.model_dump())

    return ScoreOnlyResponse(
        success    = True,
        riskScore  = result['riskScore'],
        riskLevel  = result['riskLevel'],
        confidence = result['confidence'],
    )
