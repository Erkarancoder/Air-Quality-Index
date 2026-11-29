# System Architecture & Technical Specifications

## 1. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React.js SPA)"]
        UI["React 19 UI / Router v7"]
        State["Context API & Custom Hooks"]
        APIClient["Axios HTTP Service"]
        UI --> State
        State --> APIClient
    end

    subgraph Gateway ["Express.js API Gateway (Node.js)"]
        Server["Express App / Server"]
        Security["Middleware: Helmet, CORS, RateLimit"]
        AuthMiddleware["JWT Auth Middleware"]
        Controllers["Controllers & Validators"]
        ServiceLayer["Service Layer (AQI, Weather, AI, ML)"]
        
        Server --> Security
        Security --> AuthMiddleware
        AuthMiddleware --> Controllers
        Controllers --> ServiceLayer
    end

    subgraph DataStorage ["Persistence Layer"]
        MongoDB[("MongoDB Atlas Database\n(airc_pro)")]
    end

    subgraph ExternalServices ["External Systems & APIs"]
        AQIProvider["Environmental Data Provider\n(WAQI / OpenAQ)"]
        WeatherProvider["Weather Provider\n(Open-Meteo / WeatherAPI)"]
        AIAssistant["AI LLM Service\n(Server-Side Integration)"]
        MLService["Teammate ML Microservice\n(FastAPI / Flask Endpoint)"]
    end

    APIClient <==> |JSON over HTTPS / REST| Server
    ServiceLayer <==> |Mongoose ODM Queries| MongoDB
    ServiceLayer <==> |External REST / API Key| AQIProvider
    ServiceLayer <==> |External REST / API Key| WeatherProvider
    ServiceLayer <==> |Context Injected Prompt| AIAssistant
    ServiceLayer <==> |Prediction Contract REST| MLService
```

---

## 2. Architectural Boundaries & Data Flow

### A. React Client Layer
- Single Page Application (SPA) built using React.js and React Router.
- Communicates exclusively with the Express backend via a centralized API service layer (`client/src/services/api.js`).
- Never communicates directly with third-party AQI APIs, AI providers, or the teammate's ML inference service.
- Manages local UI states (modals, active tabs, filter selections, loading skeletons, error toasts) and caches user preferences.

### B. Express Backend Service Layer
- Acts as a secure reverse proxy, data sanitizer, and business orchestrator.
- Normalizes external data payloads into standardized application models.
- Manages server-side in-memory/database caching to optimize upstream rate limits and enhance response times.
- Houses all secret keys (`MONGO_URI`, `JWT_SECRET`, provider API keys) out of reach from client bundles.

### C. MongoDB Persistence Layer
- Hosted on MongoDB Atlas (`airc_pro`).
- Governed by Mongoose schemas with explicit type definitions, index optimization, timestamps, and validation rules.
- Retains historical environmental readings, user preferences, threshold alert notifications, prediction audit logs, and AI conversation sessions.

### D. ML Teammate Microservice Boundary
- Completely isolated service running independently.
- Express backend acts as the sole consumer through a verified HTTP contract (`POST /predict` or `GET /predict/:city`).
- Failures in the ML microservice are isolated: predictions degrade to an informative "Model Offline / Retrying" UI state while all live metrics, maps, and analytics remain fully operational.

---

## 3. Directory Layout & Engineering Conventions

```
AirQualityAssistant/
├── client/
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── assets/              # Icons, imagery, static vectors
│   │   ├── components/
│   │   │   ├── common/          # Reusable design token primitives (Button, Modal, Card, Badge)
│   │   │   ├── layout/          # Navbar, Sidebar, PageShell, Footer, Breadcrumbs
│   │   │   ├── dashboard/       # Metric cards, AQI gauge, quick actions
│   │   │   ├── aqi/             # Pollutant cards, category scale, health guidance
│   │   │   ├── map/             # Mapbox/Leaflet container, station pins, legend
│   │   │   ├── analytics/       # Historical charts, comparative multi-city views
│   │   │   ├── assistant/       # Chat window, message bubbles, context drawer
│   │   │   ├── predictions/     # Forecast curves, actual-vs-predicted visuals
│   │   │   ├── alerts/          # Notification drawer, alert badges, threshold modals
│   │   │   ├── locations/       # Saved locations manager, station search
│   │   │   ├── settings/        # Preferences, theme toggle, units selector
│   │   │   └── auth/            # Login, register, password recovery forms
│   │   ├── context/             # Global React Contexts (Theme, Auth, EnvironmentalState)
│   │   ├── hooks/               # Custom hooks (useAQI, useGeolocation, useDebounce)
│   │   ├── pages/               # Top-level route pages (Landing, Dashboard, Map, etc.)
│   │   ├── services/            # Axios API clients and interceptors
│   │   ├── styles/              # Design tokens, variables, typography, resets
│   │   ├── utils/               # Formatting, AQI classification math, date helpers
│   │   ├── App.js               # Route registrations and error boundaries
│   │   └── index.js             # React DOM mounting
│   ├── .env                     # Client environment configuration
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/              # MongoDB connection, env loader, constants
│   │   ├── constants/           # AQI scale thresholds, error codes, HTTP statuses
│   │   ├── controllers/         # Request handling and response formatting
│   │   ├── middleware/          # Auth verification, rate limiting, error handling, logging
│   │   ├── models/              # Mongoose schemas (User, AQIRecord, Alert, etc.)
│   │   ├── routes/              # Express route declarations (/api/v1/...)
│   │   ├── services/            # External API integrations, cache managers, ML clients
│   │   ├── utils/               # Sanitizers, logger helpers, calculation utilities
│   │   ├── validators/          # Express-validator schema rules
│   │   ├── app.js               # Express application configuration
│   │   └── server.js            # Server entrypoint and graceful shutdown
│   ├── .env                     # Server secret keys and database URI
│   └── package.json
│
├── PROJECT_OVERVIEW.md
├── REQUIREMENTS.md
├── SYSTEM_ARCHITECTURE.md
├── FEATURE_LIST.md
├── API_INTEGRATION_PLAN.md
├── ML_INTEGRATION_CONTRACT.md
├── DATABASE_DESIGN.md
└── DEVELOPMENT_ROADMAP.md
```

---

## 4. Security & Resilience Architecture
1. **Network Security**: Strict CORS headers restricting origin to the React app; helmet header masking; prevention of XSS, clickjacking, and MIME sniffing.
2. **Rate Limiting**: Multi-tiered rate limiters:
   - General API: 120 requests / minute / IP
   - AI Chat endpoint: 15 queries / minute / user
   - Authentication endpoints: 5 attempts / 15 minutes / IP
3. **Data Provenance Enforcement**: Every data response emitted by the backend contains `meta`:
   ```json
   {
     "meta": {
       "source": "Central Pollution Control Board via OpenAQ",
       "stationId": "IN-DEL-004",
       "measuredAt": "2026-11-24T17:45:00.000Z",
       "retrievedAt": "2026-11-24T17:48:12.000Z",
       "isStale": false
     }
   }
   ```
4. **Graceful Degradation Strategy**:
   - Primary API Timeout $\rightarrow$ Serve cached MongoDB document with `isStale: true`.
   - ML Service Timeout $\rightarrow$ Serve standard dashboard with `predictionsAvailable: false` and explanatory notice.
   - Missing Pollutant Field $\rightarrow$ Preserve as `null` with explicit visual representation ("Not Monitored at this Station").
