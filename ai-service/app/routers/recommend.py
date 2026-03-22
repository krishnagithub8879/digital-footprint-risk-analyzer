from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Dict

router = APIRouter()


class RecommendRequest(BaseModel):
    riskScore:      int
    riskLevel:      str
    breachCount:    int  = 0
    darkWebHits:    int  = 0
    publicProfiles: int  = 0
    hasDmarc:       bool = True
    hasSpf:         bool = True
    passwordExposed:bool = False


class RecommendItem(BaseModel):
    icon:        str
    text:        str
    priority:    str
    category:    str
    effort:      str
    impact:      str


class RecommendResponse(BaseModel):
    success:         bool
    recommendations: List[RecommendItem]
    quickWins:       List[str]
    priorityActions: List[str]


@router.post("/recommend", response_model=RecommendResponse)
async def get_recommendations(request: RecommendRequest):
    """
    Personalized security recommendations based on risk profile.
    Returns prioritized action items with effort/impact ratings.
    """

    recs: List[RecommendItem] = []

    # Password / breach recommendations
    if request.passwordExposed or request.breachCount > 0:
        recs.append(RecommendItem(
            icon     = '🔑',
            text     = f'Change passwords on all {request.breachCount} breached services',
            priority = 'critical',
            category = 'Passwords',
            effort   = 'Medium',
            impact   = 'High',
        ))
        recs.append(RecommendItem(
            icon     = '🔐',
            text     = 'Enable 2FA on every account using an authenticator app',
            priority = 'critical',
            category = 'Authentication',
            effort   = 'Low',
            impact   = 'High',
        ))

    # Dark web recommendations
    if request.darkWebHits > 0:
        recs.append(RecommendItem(
            icon     = '🌑',
            text     = 'Set up dark web monitoring alerts for your email',
            priority = 'critical',
            category = 'Dark Web',
            effort   = 'Low',
            impact   = 'Medium',
        ))

    # Social exposure recommendations
    if request.publicProfiles > 2:
        recs.append(RecommendItem(
            icon     = '📵',
            text     = f'Review and restrict privacy settings on {request.publicProfiles} public profiles',
            priority = 'warning',
            category = 'Social Media',
            effort   = 'Low',
            impact   = 'Medium',
        ))
        recs.append(RecommendItem(
            icon     = '📞',
            text     = 'Remove phone number from public social media profiles',
            priority = 'warning',
            category = 'Social Media',
            effort   = 'Low',
            impact   = 'Medium',
        ))

    # DNS recommendations
    if not request.hasDmarc:
        recs.append(RecommendItem(
            icon     = '🛡️',
            text     = 'Add DMARC DNS record to prevent email spoofing',
            priority = 'warning',
            category = 'Domain Security',
            effort   = 'Medium',
            impact   = 'High',
        ))

    if not request.hasSpf:
        recs.append(RecommendItem(
            icon     = '📋',
            text     = 'Configure SPF record for your domain',
            priority = 'warning',
            category = 'Domain Security',
            effort   = 'Low',
            impact   = 'Medium',
        ))

    # General recommendations
    recs.append(RecommendItem(
        icon     = '🌐',
        text     = 'Submit opt-out requests to major data broker sites',
        priority = 'warning',
        category = 'Data Brokers',
        effort   = 'High',
        impact   = 'High',
    ))
    recs.append(RecommendItem(
        icon     = '📧',
        text     = 'Use a unique email alias for each service you sign up for',
        priority = 'info',
        category = 'Email',
        effort   = 'Low',
        impact   = 'Medium',
    ))
    recs.append(RecommendItem(
        icon     = '🔒',
        text     = 'Use a password manager to generate unique passwords',
        priority = 'info',
        category = 'Passwords',
        effort   = 'Low',
        impact   = 'High',
    ))

    quick_wins = [
        r.text for r in recs
        if r.effort == 'Low' and r.priority in ('critical', 'warning')
    ]

    priority_actions = [
        r.text for r in recs
        if r.priority == 'critical'
    ]

    return RecommendResponse(
        success         = True,
        recommendations = recs[:8],
        quickWins       = quick_wins[:3],
        priorityActions = priority_actions[:3],
    )
