# DFRA AI Service — FastAPI + scikit-learn

ML-powered risk scoring, SHAP explainability, and predictive analysis.

## Tech Stack
- Python 3.11
- FastAPI + Uvicorn
- scikit-learn (GradientBoostingRegressor)
- SHAP (TreeExplainer)
- Pydantic v2
- NumPy + Pandas

## Folder Structure
```
ai-service/
├── app/
│   ├── main.py               # FastAPI app entry point
│   ├── routers/
│   │   ├── analyze.py        # POST /api/analyze  — full pipeline
│   │   ├── score.py          # POST /api/score    — quick scoring
│   │   ├── explain.py        # POST /api/explain  — SHAP XAI
│   │   ├── predict.py        # POST /api/predict  — future risk
│   │   └── recommend.py      # POST /api/recommend — AI actions
│   ├── models/
│   │   └── risk_model.py     # ML model loader + predictor
│   ├── services/
│   │   ├── explainer.py      # SHAP explainability
│   │   └── risk_calculator.py# Full risk pipeline
│   ├── schemas/
│   │   └── scan_schema.py    # Pydantic request/response models
│   └── utils/
│       └── feature_engineer.py # OSINT → feature vector
├── ml/
│   ├── training/
│   │   └── train_model.py    # Model training script
│   └── artifacts/
│       ├── risk_model.pkl    # Trained model (generated)
│       └── scaler.pkl        # Feature scaler (generated)
├── requirements.txt
└── .env
```

## Setup Instructions

### Step 1 — Install Python 3.11
Make sure Python 3.11 is installed:
```powershell
python --version
```

### Step 2 — Create virtual environment
```powershell
cd C:\Users\RK\digital-footprint-risk-analyzer\ai-service
python -m venv venv
venv\Scripts\activate
```

### Step 3 — Install dependencies
```powershell
pip install -r requirements.txt
```

### Step 4 — Train the ML model
```powershell
python ml/training/train_model.py
```

You should see:
```
Model Performance:
  MAE : ~3.5 points
  R²  : ~0.97
✅ Model saved → ml/artifacts/risk_model.pkl
✅ Scaler saved → ml/artifacts/scaler.pkl
```

### Step 5 — Start the AI service
```powershell
uvicorn app.main:app --reload --port 8000
```

You should see:
```
✅ ML model loaded
🚀 DFRA AI Service running on http://localhost:8000
```

### Step 6 — Test it
Open browser:
```
http://localhost:8000/docs
```
This opens the interactive Swagger UI with all endpoints.

Or test health check:
```
http://localhost:8000/api/health
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/analyze | Full OSINT analysis + risk score + XAI |
| POST | /api/score | Quick risk score from numeric inputs |
| POST | /api/explain | SHAP explanation of risk score |
| POST | /api/predict | Predict future risk (3 scenarios) |
| POST | /api/recommend | Personalized security recommendations |
| GET  | /api/health | Health check |
| GET  | /docs | Swagger interactive docs |

## How the ML Model Works

1. **Feature Engineering** — Raw OSINT data → 10 numerical features
2. **Scaling** — StandardScaler normalizes features
3. **Prediction** — GradientBoostingRegressor predicts 0-100 risk score
4. **Explainability** — SHAP TreeExplainer shows which features drove the score
5. **Recommendations** — Rule-based engine generates personalized action items

## Connecting to Node.js Backend

The Node.js backend calls this service via HTTP when a scan is triggered.
Add this to your backend `.env`:
```
AI_SERVICE_URL=http://localhost:8000
```
