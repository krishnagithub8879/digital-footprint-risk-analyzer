import numpy as np
from typing import Dict, Any


def extract_features(osint: Dict[str, Any], dark_web: Dict[str, Any]) -> np.ndarray:
    """
    Convert raw OSINT + dark web data into a numerical feature vector
    for the ML model.

    Feature vector (10 features):
    0  breach_count         — number of breaches found
    1  dark_web_hits        — number of dark web hits
    2  active_listings      — number of active dark web listings
    3  paste_count          — number of paste site exposures
    4  public_profiles      — number of public social profiles
    5  data_points          — total OSINT data points collected
    6  has_dmarc            — domain has DMARC record (0/1)
    7  has_spf              — domain has SPF record (0/1)
    8  breach_severity      — weighted breach score by records exposed
    9  password_exposure    — whether password was in any breach (0/1)
    """

    # Feature 0: breach count
    breaches    = osint.get('breaches', [])
    breach_count = len(breaches)

    # Feature 1: dark web hits
    dark_web_hits = dark_web.get('totalHits', 0)

    # Feature 2: active dark web listings
    active_listings = dark_web.get('activeListings', 0)

    # Feature 3: paste count
    paste_count = len(osint.get('pastes', []))

    # Feature 4: public social profiles
    social_profiles  = osint.get('socialProfiles', [])
    public_profiles  = sum(1 for p in social_profiles if p.get('public', False))

    # Feature 5: data points
    data_points = osint.get('dataPoints', 0)

    # Feature 6: DMARC
    domain_info = osint.get('domainInfo', {})
    has_dmarc   = 1 if domain_info.get('dmarc', False) else 0

    # Feature 7: SPF
    has_spf = 1 if domain_info.get('spf', False) else 0

    # Feature 8: breach severity (log scale of records exposed)
    total_records  = sum(b.get('pwn', 0) for b in breaches)
    breach_severity = np.log1p(total_records / 1_000_000)

    # Feature 9: password exposure
    password_exposed = 0
    for breach in breaches:
        data_classes = [d.lower() for d in breach.get('dataClasses', [])]
        if any('password' in d for d in data_classes):
            password_exposed = 1
            break

    features = np.array([
        breach_count,
        dark_web_hits,
        active_listings,
        paste_count,
        public_profiles,
        data_points / 100,   # normalize
        has_dmarc,
        has_spf,
        breach_severity,
        password_exposed,
    ], dtype=np.float64)

    return features


def features_from_simple(data: Dict[str, Any]) -> np.ndarray:
    """
    Build feature vector from simple numeric inputs
    (used by the /score endpoint)
    """
    breach_count    = data.get('breachCount',    0)
    dark_web_hits   = data.get('darkWebHits',    0)
    paste_count     = data.get('pasteCount',     0)
    public_profiles = data.get('publicProfiles', 0)
    has_dmarc       = 1 if data.get('hasDmarc', True)  else 0
    has_spf         = 1 if data.get('hasSpf',   True)  else 0
    data_points     = data.get('dataPoints',     0)

    features = np.array([
        breach_count,
        dark_web_hits,
        dark_web_hits * 0.75,   # estimate active listings
        paste_count,
        public_profiles,
        data_points / 100,
        has_dmarc,
        has_spf,
        np.log1p(breach_count * 50),
        1 if breach_count > 0 else 0,
    ], dtype=np.float64)

    return features


FEATURE_NAMES = [
    'breach_count',
    'dark_web_hits',
    'active_listings',
    'paste_count',
    'public_profiles',
    'data_points_normalized',
    'has_dmarc',
    'has_spf',
    'breach_severity',
    'password_exposed',
]
