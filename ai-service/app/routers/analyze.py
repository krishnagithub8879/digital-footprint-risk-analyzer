from fastapi import APIRouter, HTTPException
from app.schemas.scan_schema import ScanRequest, ScanResponse
from app.services.risk_calculator import calculate_full_risk

router = APIRouter()


@router.post("/analyze", response_model=ScanResponse)
async def analyze_scan(request: ScanRequest):
    """
    Full OSINT analysis pipeline:
    - Accepts raw OSINT + dark web data
    - Runs ML model to calculate risk score
    - Returns SHAP explanations, alerts, recommendations
    """
    try:
        osint_dict    = request.osint.model_dump()
        darkweb_dict  = request.darkWeb.model_dump()

        result = calculate_full_risk(osint_dict, darkweb_dict)

        return ScanResponse(
            success         = True,
            riskScore       = result['riskScore'],
            riskLevel       = result['riskLevel'],
            breachCount     = result['breachCount'],
            darkWebHits     = result['darkWebHits'],
            dataPoints      = result['dataPoints'],
            reasons         = result['reasons'],
            alerts          = result['alerts'],
            recommendations = result['recommendations'],
            trendData       = result['trendData'],
            xaiFactors      = result['xaiFactors'],
            confidence      = result['confidence'],
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
