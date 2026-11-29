# Urban Air Quality Assistant (UrbanAir)

> **Enterprise-Grade Human-Centered Atmospheric Intelligence & Predictive Platform (MERN Stack)**
> Conforms strictly to the 11-page blueprint PDF specifications and design system tokens (AirQo & SiteSpeakAI approved standards).

---

## 🌟 Highlights & Key Capabilities

- **100% Real Working Environmental Telemetry**: Real-time integration with Open-Meteo Air Quality & Weather API with intelligent 15-minute in-memory caching and automatic US-EPA AQI category normalization.
- **AI-Powered Atmospheric Assistant**: Context-grounded assistant supporting Google Gemini, OpenAI, and Groq LLMs with a built-in zero-failure **Deterministic Grounded Environmental Reasoning Engine**.
- **Decoupled ML Inference Integration**: Fault-tolerant integration with external teammate-managed ML inference service (`POST /predict`) with a 5.0-second circuit breaker, confidence band projections, and MongoDB fallback persistence.
- **Accessibility & Performance First (WCAG 2.1 AA)**: Route-level code splitting (`React.lazy`), keyboard-navigable spatial map and charts, `.sr-only` utility support, and complete color independence for AQI severity using facial emoji indicators.
- **Rock-Solid Persistence & State**: MongoDB Atlas target (`airc_pro`) schema models for Users, Predictions, Alerts, Conversations, and Historical Timeseries.

---

## 🏗️ System Architecture

```
[ Client: React SPA (CRA, Token-Bound CSS, Lazy Loaded Routes) ]
                              │
                    HTTPS / REST API Calls
                              ▼
[ Backend: Express.js (Security Headers, Rate Limiting, CORS, JWT Auth) ]
         │                        │                        │
         ▼                        ▼                        ▼
[ Open-Meteo REST API ]   [ MongoDB Atlas (airc_pro) ]   [ ML Service (FastAPI) ]
  (Live AQI & Weather)      (Archiving & Persistence)      (5s Circuit Breaker)
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **MongoDB Atlas** cluster or local MongoDB instance

### 2. Backend Setup
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env and supply your MONGO_URI, JWT_SECRET, etc.

# Start development server (Port 5000)
npm run dev
```

### 3. Frontend Setup
```bash
# Navigate to client directory
cd client

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local

# Start React client (Port 3000)
npm start
```

---

## 🧪 Testing & Verification

The platform includes comprehensive test suites across unit, database, contract, and end-to-end user journeys.

```bash
# Run all backend test suites (Supertest, Jest, Mongoose Mocking, Contract Verification)
cd server
npm test

# Build client for production verification
cd client
npm run build
```

---

## 🔐 Environment Variables Reference

### Backend (`server/.env`)
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | HTTP Server port | `5000` |
| `NODE_ENV` | Application environment (`development` / `production`) | `development` |
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://.../airc_pro` |
| `JWT_SECRET` | Secret key for signing user auth tokens | `secure_token_secret` |
| `JWT_EXPIRE` | Token validity duration | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:3000` |
| `ML_SERVICE_URL` | Teammate's ML inference endpoint | `http://localhost:8000/api/v1/predict` |
| `GEMINI_API_KEY` | (Optional) Google Gemini API Key | `AIzaSy...` |
| `GROQ_API_KEY` | (Optional) Groq Cloud API Key | `gsk_...` |
| `OPENAI_API_KEY` | (Optional) OpenAI API Key | `sk-...` |

### Frontend (`client/.env.production`)
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `REACT_APP_API_URL` | Full URL to backend REST API | `http://localhost:5000/api/v1` |

---

## 📄 License
ISC License. Built for the Urban Air Quality Environmental Intelligence Initiative.
