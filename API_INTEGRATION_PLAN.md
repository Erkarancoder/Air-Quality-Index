# External API Integration Plan: Urban Air Quality Assistant

## 1. Provider Evaluation & Selection

To ensure reliable, real-world data without fabricated values, we evaluate the following open, verified environmental and meteorological data providers:

### Primary AQI Providers:
1. **Open-Meteo Air Quality API** (Recommended Primary)
   - *Strengths*: Free for non-commercial use, zero API key requirement, global coverage with hourly particulate ($PM_{2.5}, PM_{10}$), European AQI and US AQI scales, $NO_2, SO_2, CO, O_3$.
   - *Reliability*: High availability, backed by European Copernicus Atmosphere Monitoring Service (CAMS) and NOAA models.
   - *Rate Limits*: Up to 10,000 calls / day free; sufficient for development and demonstration.
2. **WAQI (World Air Quality Index project)** (Recommended Secondary / Station Ground Truth)
   - *Strengths*: Ground-truth sensor data from over 30,000 official stations worldwide (CPCB India, US-EPA, EEA).
   - *Requirements*: Requires a free API token.
   - *Rate Limits*: 1,000 requests/minute with standard token.
3. **OpenAQ API**
   - *Strengths*: Open-source physical sensor measurements directly from government aggregators.
   - *Requirements*: API key required for v3 endpoints.

### Primary Weather Provider:
- **Open-Meteo Weather Forecast API**
  - *Parameters*: Temperature (2m), Relative Humidity, Apparent Temperature, Precipitation, Surface Pressure, Wind Speed (10m), Wind Direction (10m).
  - *Benefits*: Integrates seamlessly with Open-Meteo Air Quality API by sharing identical latitude/longitude spatial coordinates.

---

## 2. Server-Side Caching & Rate-Limit Strategy

Direct browser-to-provider requests are strictly prohibited to protect provider rate limits and avoid exposing client IPs or secret tokens. All queries flow through the Express backend proxy.

```mermaid
sequenceDiagram
    participant React as React Client
    participant Express as Express Backend Proxy
    participant Cache as MongoDB / In-Memory Cache
    participant Provider as External AQI / Weather Provider

    React->>Express: GET /api/v1/aqi/current?city=Delhi
    Express->>Cache: Query cached AQI for city (TTL < 15 mins)
    alt Cache Hit (Valid Fresh Data)
        Cache-->>Express: Return cached document
        Express-->>React: 200 OK (cached, isStale: false)
    else Cache Miss or Expired (Age > 15 mins)
        Express->>Provider: Query Upstream API (Timeout: 4000ms)
        alt Provider Responds 200 OK
            Provider-->>Express: Raw Provider JSON
            Express->>Express: Normalize fields, units, and timestamps
            Express->>Cache: Upsert to AQIRecords / Cache
            Express-->>React: 200 OK (fresh data, source cited)
        else Provider Times Out or Fails
            Express->>Cache: Fetch last-known record regardless of age
            alt Last-known Exists
                Cache-->>Express: Last-known document
                Express-->>React: 200 OK (isStale: true, alert: upstream delayed)
            else No Record in Cache
                Express-->>React: 503 Service Unavailable (Informative error state)
            end
        end
    end
```

---

## 3. Data Transformation & Normalization Pipeline

Upstream APIs supply varying formats and unit scales. The backend service layer (`server/src/services/aqiService.js`) normalizes every response into a canonical application schema before emitting to the client:

```json
{
  "success": true,
  "data": {
    "location": {
      "city": "New Delhi",
      "country": "India",
      "coordinates": {
        "latitude": 28.6139,
        "longitude": 77.2090
      },
      "station": {
        "id": "IN-DEL-01",
        "name": "Mandir Marg, Delhi - DPCC",
        "agency": "Delhi Pollution Control Committee"
      }
    },
    "aqi": {
      "value": 242,
      "category": "Very Unhealthy",
      "color": "#9C27B0",
      "dominantPollutant": "pm25",
      "scale": "US-EPA"
    },
    "pollutants": {
      "pm25": { "value": 192.4, "unit": "µg/m³", "subIndex": 242 },
      "pm10": { "value": 312.1, "unit": "µg/m³", "subIndex": 181 },
      "no2":  { "value": 48.2,  "unit": "µg/m³", "subIndex": 48 },
      "so2":  { "value": 14.0,  "unit": "µg/m³", "subIndex": 14 },
      "co":   { "value": 1.8,   "unit": "mg/m³", "subIndex": 22 },
      "o3":   { "value": null,  "unit": "µg/m³", "subIndex": null, "status": "unmonitored" }
    },
    "weather": {
      "temperature": 22.4,
      "temperatureUnit": "°C",
      "humidity": 68,
      "humidityUnit": "%",
      "windSpeed": 5.4,
      "windSpeedUnit": "km/h",
      "windDirection": 315,
      "windDirectionCardinal": "NW",
      "pressure": 1014,
      "condition": "Haze"
    },
    "meta": {
      "measuredAt": "2026-11-24T17:00:00.000Z",
      "retrievedAt": "2026-11-24T17:48:00.000Z",
      "source": "Open-Meteo & CPCB Ground Sensors",
      "isStale": false
    }
  }
}
```

---

## 4. Internal Backend REST API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/v1/health` | Service liveness & database ping | No |
| `GET` | `/api/v1/aqi/current` | Current AQI by city name or lat/lon | No |
| `GET` | `/api/v1/aqi/featured` | Benchmark cities for Landing Page | No |
| `GET` | `/api/v1/aqi/stations` | Spatial station list within bounding box | No |
| `GET` | `/api/v1/analytics/history` | Historical trends (24h, 7d, 30d) | No |
| `GET` | `/api/v1/weather/current` | Meteorological readings for coordinates | No |
| `POST`| `/api/v1/assistant/chat` | AI conversational query with context | No (Guest) / Yes (Persisted) |
| `GET` | `/api/v1/predictions` | Proxied future AQI predictions from ML | No |
| `GET` | `/api/v1/alerts` | Active and past user alerts | Yes / Optional |
| `POST`| `/api/v1/alerts/preferences` | Set personal alert thresholds | Yes / Optional |
| `GET` | `/api/v1/users/locations` | Retrieve user saved locations | Yes / Optional |
| `POST`| `/api/v1/users/locations` | Save a new location to favorites | Yes / Optional |
