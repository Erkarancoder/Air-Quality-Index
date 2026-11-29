# System Requirements Specification: Urban Air Quality Assistant

## 1. Functional Requirements (FR)

### FR-01: Real-Time AQI & Pollutant Tracking
- **FR-01.1**: The system shall retrieve, validate, and display current Air Quality Index (AQI) values for user-specified cities or geolocations.
- **FR-01.2**: The system shall categorize AQI into standardized tiers (Good [0-50], Moderate [51-100], Unhealthy for Sensitive Groups [101-150], Unhealthy [151-200], Very Unhealthy [201-300], Hazardous [301+]).
- **FR-01.3**: The system shall present discrete pollutant concentrations: Particulate Matter ($PM_{2.5}$, $PM_{10}$), Nitrogen Dioxide ($NO_2$), Sulfur Dioxide ($SO_2$), Carbon Monoxide ($CO$), and Ozone ($O_3$), including units ($\mu g/m^3$ or $ppm$).
- **FR-01.4**: If a pollutant is not reported by the external monitoring station, the system shall display an explicit "Data Unavailable" state rather than zero or an estimated figure.

### FR-02: Weather Context
- **FR-02.1**: The system shall fetch and display co-located atmospheric metrics: ambient temperature, relative humidity, wind speed, wind direction, and atmospheric pressure.
- **FR-02.2**: The system shall explain the relationship between wind vectors and particulate dispersion where applicable.

### FR-03: Spatial Visualization & Interactive Mapping
- **FR-03.1**: The system shall render an interactive map displaying monitoring stations, color-coded by AQI category.
- **FR-03.2**: Selecting a station shall display a detailed inspection overlay with station name, coordinates, reporting agency, last updated timestamp, and individual pollutant levels.
- **FR-03.3**: The map shall support panning, zooming, geolocation bounding, and categorical filtering (e.g., showing only stations categorized as Unhealthy).

### FR-04: Historical Analytics & Comparative Trends
- **FR-04.1**: The system shall provide time-series charts across daily (24 hours), weekly (7 days), and monthly (30 days) intervals.
- **FR-04.2**: The system shall allow comparative analysis between two or more selected cities over identical time windows.
- **FR-04.3**: The system shall provide exportable analytical summaries (CSV/JSON) for data auditability.

### FR-05: Context-Aware Conversational AI Assistant
- **FR-05.1**: The system shall provide a dedicated chat interface enabling natural language queries regarding environmental conditions.
- **FR-05.2**: The assistant shall ingest the active city context (AQI, dominant pollutant, temperature, weather conditions) to provide grounded answers.
- **FR-05.3**: The assistant shall decline medical diagnoses and adhere strictly to general health guidelines (e.g., advising masks, indoor filtration, or limiting strenuous outdoor exercise).
- **FR-05.4**: The system shall store conversation sessions in MongoDB for authenticated users and retain session continuity.

### FR-06: ML Future Prediction Integration
- **FR-06.1**: The Express backend shall query the external teammate-hosted ML inference service for 24-hour and 48-hour future AQI forecasts.
- **FR-06.2**: The system shall store returned prediction payloads (forecast timestamp, predicted value, confidence interval, model version) into MongoDB.
- **FR-06.3**: The frontend shall plot actual vs. predicted curves as soon as historical verification data becomes available.
- **FR-06.4**: If the ML service is down or times out, core dashboard and live monitoring features shall continue to operate without degradation.

### FR-07: Alerts & Saved Locations
- **FR-07.1**: Users shall be able to save favorite monitoring cities/stations and nominate a default location.
- **FR-07.2**: The system shall generate threshold alerts when a saved location crosses predefined AQI boundaries (e.g., AQI > 150).
- **FR-07.3**: Alerts shall support read/unread status, dismissal, and severity classification.

### FR-08: Authentication & Profiles (Conditional)
- **FR-08.1**: If authentication is enabled, the system shall provide JWT-based registration, login, profile management, and token refresh.
- **FR-08.2**: If public-first access is selected, users can access all environmental metrics anonymously, with saved settings stored in localStorage or linked upon optional sign-in.

---

## 2. Non-Functional Requirements (NFR)

### NFR-01: Performance & Latency
- Dashboard initial page load (First Contentful Paint) under 1.5 seconds on standard broadband.
- Backend API response latency under 250ms for cached environmental data; external provider proxies capped with a 4.0-second timeout.
- Client-side chart rendering must handle up to 720 time-series points without frame drops.

### NFR-02: Security & Privacy
- Zero credential leaks: API keys for environmental providers and AI services stored strictly in server-side environment variables (`.env`).
- Implementation of HTTP security headers via `helmet`.
- Strict CORS configuration whitelisting client origin.
- Input validation and sanitization on all endpoints using `express-validator`.
- Rate limiting implemented on authentication, search, and AI chat routes via `express-rate-limit`.

### NFR-03: Reliability & Fault Tolerance
- High availability: 99.9% uptime target for the Express backend.
- Circuit-breaker/fallback pattern for external APIs: cached last-known readings served with a distinct `stale: true` indicator and timestamp when upstream providers fail.
- Database auto-reconnection and connection pool management via Mongoose.

### NFR-04: Usability, Accessibility & Design Integrity
- WCAG 2.1 Level AA compliance: minimum contrast ratio of 4.5:1 for standard text.
- Full keyboard navigability (Tab, Enter, Escape, Arrow keys) across all menus, forms, and dialogs.
- Clear visual states for every interactive component: Default, Hover, Active, Focus-visible, Disabled, Loading, Empty, and Error.
- Strict rejection of generic AI templates, excessive gradients, and illegible card overlays.

### NFR-05: Maintainability & Code Quality
- Modular directory separation across frontend and backend.
- Pure JavaScript (ES6+) with clear naming conventions and zero circular dependencies.
- Unit and integration test coverage for critical controller pathways and utility calculations.
