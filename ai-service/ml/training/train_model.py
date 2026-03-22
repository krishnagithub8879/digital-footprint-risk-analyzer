"""
DFRA Risk Scoring Model — Training Script
Run this once to generate the model artifacts:
    python ml/training/train_model.py
"""

import numpy as np
import joblib
import os
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score

# ─── Generate synthetic training data ────────────────────────────────────────
# Features: breach_count, dark_web_hits, active_listings, paste_count,
#           public_profiles, data_points_norm, has_dmarc, has_spf,
#           breach_severity, password_exposed

np.random.seed(42)
N = 2000  # number of training samples

def generate_training_data(n):
    breach_count     = np.random.randint(0, 15, n)
    dark_web_hits    = np.random.randint(0, 8,  n)
    active_listings  = (dark_web_hits * np.random.uniform(0.5, 1.0, n)).astype(int)
    paste_count      = np.random.randint(0, 6,  n)
    public_profiles  = np.random.randint(0, 6,  n)
    data_points_norm = np.random.uniform(0.5, 3.0, n)
    has_dmarc        = np.random.randint(0, 2, n)
    has_spf          = np.random.randint(0, 2, n)
    breach_severity  = np.log1p(breach_count * np.random.uniform(10, 100, n))
    password_exposed = (breach_count > 0).astype(int)

    X = np.column_stack([
        breach_count, dark_web_hits, active_listings, paste_count,
        public_profiles, data_points_norm, has_dmarc, has_spf,
        breach_severity, password_exposed,
    ])

    # Ground truth risk score (rule-based with noise)
    score = (
        breach_count     * 5.0   +
        dark_web_hits    * 7.0   +
        active_listings  * 4.0   +
        paste_count      * 3.0   +
        public_profiles  * 2.5   +
        breach_severity  * 3.0   +
        password_exposed * 8.0   +
        (1 - has_dmarc)  * 3.0   +
        (1 - has_spf)    * 2.0   +
        np.random.normal(0, 3, n)  # noise
    )

    # Clip to 0-100
    score = np.clip(score, 0, 100)

    return X, score


print("Generating training data...")
X, y = generate_training_data(N)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# ─── Scale features ───────────────────────────────────────────────────────────
print("Scaling features...")
scaler  = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled  = scaler.transform(X_test)

# ─── Train model ─────────────────────────────────────────────────────────────
print("Training GradientBoostingRegressor...")
model = GradientBoostingRegressor(
    n_estimators=200,
    learning_rate=0.08,
    max_depth=4,
    min_samples_split=10,
    subsample=0.8,
    random_state=42,
)

model.fit(X_train_scaled, y_train)

# ─── Evaluate ────────────────────────────────────────────────────────────────
y_pred = model.predict(X_test_scaled)
mae    = mean_absolute_error(y_test, y_pred)
r2     = r2_score(y_test, y_pred)

print(f"\nModel Performance:")
print(f"  MAE : {mae:.2f} points")
print(f"  R²  : {r2:.4f}")

# ─── Save artifacts ──────────────────────────────────────────────────────────
os.makedirs('ml/artifacts', exist_ok=True)

joblib.dump(model,  'ml/artifacts/risk_model.pkl')
joblib.dump(scaler, 'ml/artifacts/scaler.pkl')

print(f"\n✅ Model saved  → ml/artifacts/risk_model.pkl")
print(f"✅ Scaler saved → ml/artifacts/scaler.pkl")
print(f"\nReady to start the API server.")
