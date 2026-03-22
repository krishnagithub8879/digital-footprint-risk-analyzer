# 🛡️ Digital Footprint Risk Analyzer (DFRA)

> AI-powered security platform that analyzes your digital footprint, scores your exposure risk using machine learning, and provides actionable recommendations to protect your identity online.

![Risk Score](https://img.shields.io/badge/Risk%20Score-AI%20Powered-ef4444?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20FastAPI-06b6d4?style=for-the-badge)
![ML](https://img.shields.io/badge/ML-scikit--learn%20%7C%20SHAP-8b5cf6?style=for-the-badge)

---

## ✨ Features

- 🔍 **OSINT Collection** — Scrapes public data sources, breach databases, social profiles
- 🤖 **AI Risk Scoring** — ML model (GradientBoosting, 98% R²) calculates 0-100 risk score
- 🧠 **Explainable AI** — SHAP values show exactly why your score is what it is
- 📈 **Predictive Analysis** — Forecasts future risk across 3 scenarios
- 🌑 **Dark Web Detection** — Scans dark web marketplaces for your data
- 🔔 **Real-time Alerts** — Instant notifications for new breaches and exposures
- 🛡️ **Personalized Recommendations** — AI-generated action plan to reduce your risk
- 🌐 **Browser Extension** — Chrome extension with risk badge and floating alerts

---

## 🏗️ Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   React Frontend │────▶│  Node.js Backend  │────▶│   MongoDB       │
│   (port 5173)   │     │  (port 3000)      │     │   Database      │
└─────────────────┘     └──────────────────┘     └─────────────────┘
                                  │
                                  ▼
                        ┌──────────────────┐
                        │  FastAPI AI Svc  │
                        │  (port 8000)     │
                        │                  │
                        │  • scikit-learn  │
                        │  • SHAP XAI      │
                        │  • Predictions   │
                        └──────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework |
| Tailwind CSS | Styling |
| React Router v6 | Navigation |
| Zustand | State management |
| Recharts | Charts and visualizations |
| Axios | API communication |

### Backend
| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database |
| JWT + bcryptjs | Authentication |
| express-rate-limit | Security |
| Nodemailer | Email alerts |

### AI Service
| Technology | Purpose |
|---|---|
| FastAPI + Uvicorn | Python API framework |
| scikit-learn | ML model (GradientBoosting) |
| SHAP | Explainable AI |
| NumPy + Pandas | Data processing |
| Pydantic v2 | Data validation |

### Browser Extension
| Technology | Purpose |
|---|---|
| Chrome MV3 | Extension framework |
| Service Worker | Background polling |
| Chrome Storage API | Local data persistence |
| Chrome Notifications | Desktop alerts |

---

## 🚀 Getting Started

### Prerequisites
- Node.js v20+
- Python 3.11+
- MongoDB 8.x
- Chrome browser

### 1. Clone the repository
```bash
git clone https://github.com/YourUsername/digital-footprint-risk-analyzer.git
cd digital-footprint-risk-analyzer
```

### 2. Start MongoDB
```powershell
net start MongoDB
```

### 3. Setup and start Backend
```bash
cd backend
npm install
npm run dev
```
Runs on `http://localhost:3000`

### 4. Setup and start AI Service
```bash
cd ai-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python ml/training/train_model.py
uvicorn app.main:app --reload --port 8000
```
Runs on `http://localhost:8000`

### 5. Setup and start Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

### 6. Install Browser Extension
1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `browser-extension` folder

---

## 📁 Project Structure

```
digital-footprint-risk-analyzer/
│
├── frontend/                    # React + Tailwind frontend
│   └── src/
│       ├── pages/               # 8 pages
│       ├── components/          # Reusable UI components
│       ├── store/               # Zustand state management
│       └── services/            # API service layer
│
├── backend/                     # Node.js + Express API
│   ├── routes/                  # API endpoints
│   ├── models/                  # MongoDB schemas
│   ├── middleware/              # Auth, rate limiting
│   └── services/               # OSINT, dark web, risk
│
├── ai-service/                  # FastAPI + ML service
│   ├── app/
│   │   ├── routers/             # API endpoints
│   │   ├── services/            # Risk calculation, SHAP
│   │   └── utils/               # Feature engineering
│   └── ml/
│       └── training/            # Model training scripts
│
└── browser-extension/           # Chrome extension
    ├── background.js            # Service worker
    ├── content.js               # Page injection
    └── popup/                   # Extension popup UI
```

---

## 🔌 API Endpoints

### Authentication
```
POST /api/auth/register    Create account
POST /api/auth/login       Login
GET  /api/auth/me          Get current user
```

### Scanning
```
POST /api/scan             Trigger OSINT scan
GET  /api/scan/:id         Get scan result
GET  /api/scan             Get all scans
```

### Risk Data
```
GET /api/risk/score           Latest risk score
GET /api/risk/alerts          Latest alerts
GET /api/risk/report          Full risk report
GET /api/risk/recommendations AI recommendations
```

### AI Service
```
POST /api/analyze     Full OSINT analysis + ML scoring
POST /api/score       Quick risk score
POST /api/explain     SHAP explainability
POST /api/predict     Future risk prediction
POST /api/recommend   Personalized recommendations
```

---

## 🤖 ML Model Details

- **Algorithm:** GradientBoostingRegressor
- **Features:** 10 engineered features from OSINT data
- **Training:** 2000 synthetic samples with realistic distributions
- **Performance:** MAE ~1.7 points, R² = 0.98
- **Explainability:** SHAP TreeExplainer for per-prediction explanations

### Feature Engineering
| Feature | Description |
|---|---|
| breach_count | Number of data breaches found |
| dark_web_hits | Dark web marketplace detections |
| active_listings | Currently active dark web listings |
| paste_count | Paste site exposures |
| public_profiles | Number of public social profiles |
| breach_severity | Log-scaled severity of breaches |
| password_exposed | Whether password was compromised |
| has_dmarc | Domain DMARC protection |
| has_spf | Domain SPF protection |
| data_points_norm | Normalized OSINT data points |

---

## 🔒 Security Features

- JWT authentication with 7-day expiry
- bcryptjs password hashing (salt rounds: 10)
- Rate limiting (100 req/15min general, 10 req/15min auth)
- CORS protection
- Input validation with Mongoose
- MongoDB injection protection

---

## 📝 Environment Variables

### Backend `.env`
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/dfra
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
AI_SERVICE_URL=http://localhost:8000
```

### AI Service `.env`
```env
PORT=8000
HOST=0.0.0.0
NODE_BACKEND_URL=http://localhost:3000
ENVIRONMENT=development
```

---

## 🗺️ Roadmap

- [ ] Real HaveIBeenPwned API integration
- [ ] Shodan API for infrastructure scanning
- [ ] PDF report generation
- [ ] Email SMTP alerts
- [ ] Stripe payments for Pro plan
- [ ] Deploy to cloud (Vercel + Railway + Render)
- [ ] Mobile app (React Native)
- [ ] Firefox extension support

---

## 👨‍💻 Author

**Krishna Prajapati**

---

## 📄 License

MIT License — feel free to use this project for learning and personal use.

---

<div align="center">
  Built with ❤️ using React, Node.js, FastAPI and scikit-learn
</div>
