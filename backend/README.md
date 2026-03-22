# DFRA Backend — Digital Footprint Risk Analyzer

Node.js + Express + MongoDB REST API

## Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs password hashing
- express-rate-limit
- Nodemailer (email alerts)

## Folder Structure
```
backend/
├── server.js               # Entry point
├── .env                    # Environment variables
├── config/
│   └── db.js               # MongoDB connection
├── models/
│   ├── User.js             # User schema
│   ├── Scan.js             # Scan results schema
│   └── Alert.js            # Alerts schema
├── routes/
│   ├── auth.js             # POST /register, /login, GET /me
│   ├── scan.js             # POST /scan, GET /scan/:id
│   ├── risk.js             # GET /score, /alerts, /report
│   ├── user.js             # GET/PUT /profile, PUT /password
│   └── darkweb.js          # GET /hits, /stats
├── middleware/
│   ├── auth.js             # JWT protect middleware
│   ├── errorHandler.js     # Global error handler
│   └── rateLimiter.js      # Rate limiting
├── services/
│   ├── osintService.js     # OSINT data collection
│   ├── darkWebService.js   # Dark web scanning
│   ├── riskService.js      # AI risk scoring
│   └── emailService.js     # Email alerts
└── utils/
    ├── generateToken.js    # JWT token generator
    ├── asyncHandler.js     # Async wrapper
    └── validators.js       # Input validation
```

## Setup

### 1. Install dependencies
```bash
cd backend
npm install
```

### 2. Configure environment
Edit `.env` file:
```
PORT=3000
MONGO_URI=mongodb://localhost:27017/dfra
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Start MongoDB (Windows)
```powershell
net start MongoDB
```

### 4. Start backend
```bash
npm run dev
```

You should see:
```
  DFRA API running on http://localhost:3000
  MongoDB connected: localhost
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| GET  | /api/auth/me | Get current user |

### Scan
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/scan | Start new scan |
| GET  | /api/scan/:id | Get scan result |
| GET  | /api/scan | Get all scans |

### Risk
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/risk/score | Latest risk score |
| GET | /api/risk/alerts | Latest alerts |
| GET | /api/risk/report | Full report |
| GET | /api/risk/recommendations | AI recommendations |
| GET | /api/risk/history | Scan history |

### User
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | /api/user/profile | Get profile |
| PUT    | /api/user/profile | Update profile |
| PUT    | /api/user/password | Change password |
| DELETE | /api/user/data | Delete scan data |
| DELETE | /api/user/account | Delete account |

### Dark Web
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/darkweb/hits | Dark web detections |
| GET | /api/darkweb/stats | Dark web statistics |

## Frontend Updates Required
Copy these files to your frontend:
- `LOGIN_UPDATED.jsx` → `frontend/src/pages/Login.jsx`
- `REGISTER_UPDATED.jsx` → `frontend/src/pages/Register.jsx`
