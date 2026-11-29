# Machine Learning Architecture & Phase Roadmap

> **Target Goal**: Build real-working, high-accuracy predictive models for urban air quality forecasting (PM2.5, PM10, AQI) with uncertainty quantification and anomaly detection.

---

## 🗓️ Phase Roadmap

### Phase 00 — Discovery, Workspace Audit and Setup (Current)
- Workspace structure audit, isolated `ml-service/` environment setup.
- Foundation dependencies installation, pytest smoke test verification.
- Zero model training (scaffolding and verification only).

### Phase 01 — Data Acquisition & Ingestion Pipeline
- Multi-city historical atmospheric telemetry acquisition (Delhi, Mumbai, Bengaluru, Nairobi).
- Automated dataset validation (timestamp monotonicity, missing value detection, criteria pollutant physical limits).

### Phase 02 — Exploratory Data Analysis & Anomaly Detection
- Seasonal, diurnal, and weekday vs weekend particulate patterns.
- Atmospheric stagnation index correlation (wind speed < 3 m/s, humidity > 65%).
- Outlier detection via Isolation Forests and rolling IQR.

### Phase 03 — Feature Engineering & Preprocessing
- Lagged features (t-1, t-2, t-3, t-6, t-12, t-24 hours).
- Rolling aggregate statistics (mean, std, min, max over 6h, 12h, 24h).
- Cyclical temporal embeddings (sin/cos of hour of day, day of week, month).
- Target serialization and stationarity transforms.

### Phase 04 — Model Training & Benchmark Comparison
- Baseline Persistence model (`AQI(t) = AQI(t-1)`).
- Linear / Ridge / Lasso regression benchmarks.
- Tree-based Ensemble models: **Random Forest** and **XGBoost / LightGBM**.
- Time-series Deep Learning model: **LSTM / GRU** for forward multi-step projections.
- Evaluation metrics: RMSE, MAE, R², Directional Accuracy (MDA).

### Phase 05 — Multi-Horizon Forecasting & Uncertainty Bounds
- 24-hour, 48-hour, and 72-hour forward horizons.
- Quantile regression / conformal prediction for upper and lower confidence intervals.

### Phase 06 — Model Explainability (SHAP / Feature Attribution)
- Global and local SHAP feature importances.
- Determining primary pollutant and meteorological drivers per forecast.

### Phase 07 — REST Inference Gateway & Contract Compliance
- FastAPI endpoint `POST /api/v1/predict` strictly compliant with `ML_INTEGRATION_CONTRACT.md`.
- Input validation, sub-second latency, health probe `GET /api/v1/health`.
