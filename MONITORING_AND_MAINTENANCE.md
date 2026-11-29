# System Monitoring, Reliability & Maintenance Architecture

This document defines the production health probes, structured logging practices, data quality guidelines, reliability policies, and recurring maintenance routines for **Urban Air Quality Assistant (UrbanAir)**.

---

## 1. System Health & Probing Strategy

### Multi-Subsystem Health Endpoint (`GET /api/v1/health`)
The backend provides an automated diagnostic telemetry check:

| Subsystem | Check Type | Healthy Condition | Degraded Condition | Failure Action |
| :--- | :--- | :--- | :--- | :--- |
| **Express HTTP Core** | Synthetic Ping | Returns 200 within 200ms | Latency > 1500ms | Restart container / check CPU exhaustion |
| **MongoDB Atlas** | Driver ReadyState | `readyState === 1` | `readyState === 2` (connecting) | Auto-retry connection in background |
| **Open-Meteo REST** | Cache / Upstream | Responds with valid hourly array | Upstream HTTP 5xx or rate limit | Serve cached payload (15m TTL) |
| **Teammate ML Microservice** | REST Gateway (`POST /predict`) | Responds within 5000ms | Timeout or network failure | Trip circuit breaker, serve archived predictions or fallback banner |
| **AI Assistant** | LLM Provider / Grounded Engine | Gemini/Groq/OpenAI response | LLM quota exhausted / timeout | Grounded Environmental Reasoning Engine acts as zero-failure fallback |

---

## 2. Structured Logging & Secret Redaction

### Logging Rules
1. **Never Log Secrets**: Passwords, raw JWT tokens, API keys (`GEMINI_API_KEY`, `JWT_SECRET`), and user session secrets are strictly redacted before output.
2. **MongoDB URI Sanitization**:
   ```javascript
   const sanitizeMongoUri = (uri) => uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
   ```
3. **Structured Format**: Production logs format entries with timestamps, HTTP method, URL route, status codes, and execution duration in milliseconds.

---

## 3. Data Quality Monitoring

To preserve scientific and operational integrity, **data is never fabricated**:

| Data Defect | Detection Mechanism | Platform Behavior |
| :--- | :--- | :--- |
| **Missing Pollutant (e.g. O3 null)** | Schema validation | Render as `N/A` or `Not Reported` in UI; dominant calculation relies on available criteria pollutants. |
| **Stale AQI Timestamp (> 2 hours old)** | Metadata inspection | Status badge shows `Archived / Stale` indicator with exact observation timestamp. |
| **Sensor Value Anomaly (e.g. PM2.5 < 0 or > 1000)** | Physical boundary check | Exclude outlier from rolling averages; log anomaly alert. |
| **ML Inference Failure** | 5s Circuit Breaker | Set `predictionsAvailable: false` or `isStale: true`. Never fabricate synthetic numbers. |

---

## 4. Reliability, Cache & Recovery Policies

### In-Memory Cache Strategy
- **Open-Meteo Telemetry**: In-memory 15-minute LRU cache per city. Prevents rate-limiting and guarantees < 5ms response times for repeated requests.
- **Cache Invalidation**: Explicit user refresh button (`FiRefreshCw`) bypasses cache to fetch fresh atmospheric data.

### Database Backup & Disaster Recovery (MongoDB Atlas)
- **Automated Snapshots**: Daily automated cloud snapshots retained for 7 days on Atlas free/paid tiers.
- **Point-in-Time Recovery**: Available for production clusters to restore state in the event of accidental collection drops.

---

## 5. Recurring Maintenance Checklist

### Daily
- [ ] Inspect automated error logs for unexpected 500 status spikes.
- [ ] Check MongoDB Atlas connection pool utilization.

### Weekly
- [ ] Run `npm audit` across `client/` and `server/` to detect vulnerable packages.
- [ ] Verify Open-Meteo API response schema for any upstream parameter deprecations.

### Monthly
- [ ] Review MongoDB query performance and collection index utilization (`airc_pro`).
- [ ] Verify external ML contract alignment with teammate model updates.
- [ ] Re-run all automated test suites (`npm test --prefix server`) and production build verification.
