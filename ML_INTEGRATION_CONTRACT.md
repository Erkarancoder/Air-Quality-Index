# Machine Learning Integration Contract

## 1. Ownership & Boundary Principle
To guarantee enterprise decoupling and maintainability:
- **Teammate Ownership**: Dataset gathering, preprocessing, outlier treatment, feature engineering (lag features, rolling averages, meteorological correlations), algorithm selection (LSTM, XGBoost, Random Forest, ARIMA), model validation, containerization, inference latency optimization, and deployment of the standalone ML inference service.
- **MERN Team Ownership**: Secure backend proxying via Express, request validation, payload translation, timeout/error fallback handling, persistence of prediction records into MongoDB, and responsive presentation in the React UI.
- **Strict Boundary**: Zero ML training routines, Jupyter notebooks, or pickled model weights exist within the MERN application repository.

---

## 2. API Contract Specification (Express $\leftrightarrow$ ML Service)

### Endpoint: `POST /api/v1/predict` (or `GET /api/v1/predict/:city`)
- **Protocol**: HTTPS / REST
- **Timeout Limit**: 5000 milliseconds (enforced by Express HTTP client)
- **Authentication**: Optional Bearer token or pre-shared internal secret header (`X-ML-Service-Key: <token>`)

#### Request Payload (sent from Express to ML Service):
```json
{
  "city": "Delhi",
  "coordinates": {
    "latitude": 28.6139,
    "longitude": 77.2090
  },
  "horizonHours": 48,
  "recentObservations": [
    {
      "timestamp": "2026-11-24T14:00:00.000Z",
      "aqi": 230,
      "pm25": 180.2,
      "pm10": 290.0,
      "temperature": 24.1,
      "humidity": 65,
      "windSpeed": 6.2
    },
    {
      "timestamp": "2026-11-24T15:00:00.000Z",
      "aqi": 235,
      "pm25": 186.0,
      "pm10": 302.5,
      "temperature": 23.5,
      "humidity": 67,
      "windSpeed": 5.8
    },
    {
      "timestamp": "2026-11-24T16:00:00.000Z",
      "aqi": 242,
      "pm25": 192.4,
      "pm10": 312.1,
      "temperature": 22.4,
      "humidity": 68,
      "windSpeed": 5.4
    }
  ]
}
```

#### Expected Success Response Payload (from ML Service to Express):
```json
{
  "success": true,
  "modelVersion": "aqi-lstm-v2.1",
  "city": "Delhi",
  "generatedAt": "2026-11-24T17:45:00.000Z",
  "forecastHorizonHours": 48,
  "confidenceScore": 0.88,
  "forecast": [
    {
      "targetTimestamp": "2026-11-24T18:00:00.000Z",
      "predictedAqi": 248,
      "predictedCategory": "Very Unhealthy",
      "confidenceLower": 235,
      "confidenceUpper": 260,
      "primaryDriver": "pm25"
    },
    {
      "targetTimestamp": "2026-11-24T19:00:00.000Z",
      "predictedAqi": 255,
      "predictedCategory": "Very Unhealthy",
      "confidenceLower": 240,
      "confidenceUpper": 272,
      "primaryDriver": "pm25"
    }
  ]
}
```

---

## 3. Resilience, Timeouts & Graceful Degradation

```mermaid
flowchart TD
    Req["Express /api/v1/predictions?city=Delhi"] --> CheckCache{"Cached Prediction in MongoDB?\n(Age < 1 hour)"}
    
    CheckCache -- Yes --> ReturnCache["Return Cached Prediction\n(from MongoDB)"]
    CheckCache -- No --> CallML["HTTP POST to ML Service\n(Timeout: 5000ms)"]
    
    CallML --> ResStatus{"ML Response Status?"}
    
    ResStatus -- "200 OK (Valid JSON)" --> SaveMongo["Persist to PredictionRecords\nCollection in MongoDB"]
    SaveMongo --> ReturnFresh["Return Fresh Prediction to Client"]
    
    ResStatus -- "Timeout / 500 / Network Fail" --> HandleFail{"Stale Prediction exists in DB?"}
    
    HandleFail -- Yes --> ReturnStale["Return Stale Prediction\n(flagged: stalePrediction: true)"]
    HandleFail -- No --> FallbackNotice["Return predictionsAvailable: false\nwith Explanatory Message"]
```

---

## 4. UI Presentation Rules
1. **Clear Labelling**: The UI must display a clear **"Predicted Forecast"** label alongside the model version tag (e.g., `Model: LSTM-v2.1`).
2. **Confidence Intervals**: If the model supplies `confidenceLower` and `confidenceUpper`, the frontend charts will render a semi-transparent confidence band around the forecast line.
3. **No False Certainty**: When the ML service is unreachable, the UI must never fabricate forecast points or crash the dashboard. It must show a graceful status card: *"AI/ML prediction engine is currently updating model weights. Live monitoring data is active and accurate."*
4. **Actual vs. Predicted**: Once real data arrives for a previously predicted target timestamp, the analytics view plots both curves together to visually demonstrate model fidelity.
