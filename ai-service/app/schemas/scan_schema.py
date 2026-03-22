from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional


# ─── Request Schemas ──────────────────────────────────────────────────────────

class BreachItem(BaseModel):
    name:        str
    date:        str
    dataClasses: List[str]
    pwn:         int

class PasteItem(BaseModel):
    source:     str
    date:       str
    emailCount: int

class SocialProfile(BaseModel):
    platform: str
    url:      str
    public:   bool

class DomainInfo(BaseModel):
    domain:    str
    mxRecords: bool
    spf:       bool
    dmarc:     bool

class OSINTData(BaseModel):
    email:          str
    domain:         str
    username:       str
    breaches:       List[BreachItem]     = []
    pastes:         List[PasteItem]      = []
    socialProfiles: List[SocialProfile]  = []
    domainInfo:     Optional[DomainInfo] = None
    dataPoints:     int                  = 0

class DarkWebHit(BaseModel):
    marketplace: str
    date:        str
    type:        str
    status:      str
    risk:        str

class DarkWebData(BaseModel):
    email:          str
    totalHits:      int           = 0
    activeListings: int           = 0
    hits:           List[DarkWebHit] = []
    lastDetected:   Optional[str] = None

class ScanRequest(BaseModel):
    osint:   OSINTData
    darkWeb: DarkWebData


# ─── Response Schemas ─────────────────────────────────────────────────────────

class RiskReason(BaseModel):
    label: str
    value: float
    color: str

class AlertItem(BaseModel):
    type:    str
    title:   str
    message: str
    time:    str = "Just now"

class Recommendation(BaseModel):
    icon:     str
    text:     str
    priority: str

class TrendPoint(BaseModel):
    month: str
    score: int

class XAIFactor(BaseModel):
    factor: str
    impact: str
    points: float
    color:  str

class ScanResponse(BaseModel):
    success:         bool
    riskScore:       int
    riskLevel:       str
    breachCount:     int
    darkWebHits:     int
    dataPoints:      int
    reasons:         List[RiskReason]
    alerts:          List[AlertItem]
    recommendations: List[Recommendation]
    trendData:       List[TrendPoint]
    xaiFactors:      List[XAIFactor]
    confidence:      float


class ScoreOnlyRequest(BaseModel):
    breachCount:    int   = 0
    darkWebHits:    int   = 0
    pasteCount:     int   = 0
    publicProfiles: int   = 0
    hasDmarc:       bool  = True
    hasSpf:         bool  = True
    dataPoints:     int   = 0

class ScoreOnlyResponse(BaseModel):
    success:    bool
    riskScore:  int
    riskLevel:  str
    confidence: float
