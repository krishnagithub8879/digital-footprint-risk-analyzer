import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routers import analyze, score, explain, predict, recommend
from app.models.risk_model import load_model

load_dotenv()


# ─── Startup / Shutdown ───────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load ML model on startup
    print("\n🚀 DFRA AI Service starting...")
    try:
        load_model()
        print("✅ ML model ready")
    except FileNotFoundError as e:
        print(f"⚠️  {e}")
        print("   Run: python ml/training/train_model.py")
    yield
    print("👋 DFRA AI Service shutting down")


# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title       = "DFRA AI Service",
    description = "Digital Footprint Risk Analyzer — ML-powered risk scoring, SHAP explainability, predictive analysis",
    version     = "1.0.0",
    lifespan    = lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins     = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:5174",
        os.getenv("FRONTEND_URL", ""),
    ],
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ─── Routes ───────────────────────────────────────────────────────────────────
app.include_router(analyze.router,    prefix="/api", tags=["Analysis"])
app.include_router(score.router,      prefix="/api", tags=["Scoring"])
app.include_router(explain.router,    prefix="/api", tags=["Explainability"])
app.include_router(predict.router,    prefix="/api", tags=["Prediction"])
app.include_router(recommend.router,  prefix="/api", tags=["Recommendations"])


# ─── Health check ─────────────────────────────────────────────────────────────
@app.get("/api/health", tags=["Health"])
async def health():
    return {
        "success":     True,
        "service":     "DFRA AI Service",
        "version":     "1.0.0",
        "status":      "running",
        "endpoints": [
            "POST /api/analyze",
            "POST /api/score",
            "POST /api/explain",
            "POST /api/predict",
            "POST /api/recommend",
        ],
    }


# ─── Root ─────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "DFRA AI Service — visit /docs for interactive API documentation",
        "docs":    "http://localhost:8000/docs",
    }
