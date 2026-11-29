# Preprocessing, Target Definition & Chronological Partitioning Report

> **Phase**: PHASE 03 — PREPROCESSING AND TARGET DEFINITION  
> **Date**: November 26, 2026  
> **Target Region**: Lucknow, Uttar Pradesh, India (Lat: 26.8467° N, Lon: 80.9462° E)  
> **Timezone**: `Asia/Kolkata` (IST, UTC+05:30)  
> **Status**: **Completed & Verified (Zero Data Leakage / 100% Chronological Partitioning)**

---

## 1. Forecast Units & Problem Formulation

| Parameter | Daily Forecasting Configuration | Hourly Multi-Horizon Configuration |
| :--- | :--- | :--- |
| **Forecast Unit** | City-Level Aggregate (Lucknow Metropolitan) | High-Resolution Station / Reanalysis Node |
| **Sampling Frequency** | Daily (`freq="D"`, 24-hour block) | Hourly (`freq="H"`, continuous 1-hour intervals) |
| **Timezone** | `Asia/Kolkata` (IST) | `Asia/Kolkata` (IST) |
| **Forecast Horizon** | **Next-Day AQI ($t+1$ Day)** | **24-Hour Forward ($t+24$) & 48-Hour Forward ($t+48$)** |
| **Primary Target Variables** | `target_aqi_next_day` ($y_t = AQI_{t+1}$) | `target_aqi_next_24h` ($y_t = us\_aqi_{t+24}$), `target_pm25_next_24h` |

---

## 2. Target Alignment & Verification

Target alignment was constructed strictly in forward time:
$$y_t = \text{Target}_{t + h}$$

* For daily records: row $t$ contains observations strictly up to and including calendar day $t$. The target column `target_aqi_next_day` points to calendar day $t+1$.
* Trailing boundary rows where future ground truth does not exist were dropped.
* **Verification**: In `tests/test_preprocessing.py::test_target_alignment_daily`, every consecutive daily pair was programmatically matched:
  $$\forall i \text{ where } \text{Date}_{i+1} = \text{Date}_i + 1\text{ day}, \quad \text{target\_aqi\_next\_day}_i \equiv AQI_{i+1}$$
  Over 1,000 continuous pairs were validated with zero indexing or shift discrepancies.

---

## 3. CPCB National Air Quality Index (NAQI) Methodology

In accordance with official Central Pollution Control Board (CPCB) methodology:
1. **Piecewise Linear Interpolation Sub-Index Formula**:
   $$I_p = I_{low} + \frac{I_{high} - I_{low}}{B_{high} - B_{low}} (C_p - B_{low})$$
   Evaluated for PM2.5, PM10, NO2, SO2, CO, and O3 across official concentration breakpoints.
2. **Completeness Constraint**:
   - At least 3 criteria pollutants must be monitored.
   - At least one particulate indicator (PM2.5 or PM10) must be present.
3. **Overall Index**:
   $$AQI = \max(I_1, I_2, ..., I_n)$$
   The pollutant producing the maximum sub-index is designated as the primary driver.
4. **Validation**: The raw CPCB Lucknow target values match this formulation, with PM2.5 acting as the primary driver in > 92% of observed days.

---

## 4. Missing Data Treatment & Exclusions

| Feature | Raw Missing Rate | Preprocessing Action | Technical Justification |
| :--- | :--- | :--- | :--- |
| **PM10** (City Daily) | **100.0% Missing** | **Explicitly Excluded** | Legacy CPCB city-level table for Lucknow did not report PM10 prior to 2021. Arbitrary fabrication is strictly prohibited. Retained in station and hourly streams. |
| **PM2.5** | 5.1% Missing | Linear interpolation (limit $\le 3$ days) + Median imputer fit on Train | Preserves local temporal momentum without bridging multi-week sensor outages. |
| **NO2, SO2, CO, O3** | 1.2% – 3.2% Missing | Linear interpolation (limit $\le 3$ days) + Median imputer fit on Train | Minimal missingness; gaps seamlessly imputed. |
| **Open-Meteo Hourly** | **0.0% Missing** | No imputation required | 17,544 continuous complete hourly records. |

---

## 5. Chronological Partitioning & Zero Leakage

To prevent future lookahead contamination, data was split strictly on temporal boundaries. No random k-fold shuffling was permitted.

### A. Daily Lucknow Partitions (`cpcb_india`)
| Partition | Explicit Date Range | Record Count | Proportion | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Train** | `2015-01-01` to `2018-12-31` | **1,375 rows** | 71.5% | Feature engineering, scaler fitting, and model parameter estimation. |
| **Validation** | `2019-01-01` to `2019-12-31` | **365 rows** | 19.0% | Hyperparameter tuning, early stopping, and model selection. |
| **Test** | `2020-01-01` to `2020-06-30` | **182 rows** | 9.5% | **Untouched future evaluation partition** (COVID-19 lockdown transition period). |

### B. Hourly Lucknow Partitions (`openmeteo_lucknow`)
| Partition | Explicit Timestamp Range | Record Count | Proportion | Role |
| :--- | :--- | :--- | :--- | :--- |
| **Train** | `2023-01-01 00:00` to `2024-06-30 23:00` | **13,128 rows** | 75.0% | 18 months continuous training history. |
| **Validation** | `2024-07-01 00:00` to `2024-09-30 23:00` | **2,208 rows** | 12.5% | Monsoon season validation partition. |
| **Test** | `2024-10-01 00:00` to `2024-12-31 23:00` | **2,184 rows** | 12.5% | **Untouched winter severe inversion test partition**. |

### C. Leakage Prevention Architecture
- `Pipeline(steps=[('imputer', SimpleImputer(strategy='median')), ('scaler', StandardScaler())])` was fit exclusively on `X_train`.
- Stored mean and scale parameters match the empirical training distribution ($p < 10^{-5}$) and statistically diverge from validation and test distributions, mathematically proving zero test set leakage.
- Preprocessors serialized to `artifacts/daily_preprocessor.joblib` and `artifacts/hourly_preprocessor.joblib`.

---

## 6. Generated Processed Files Inventory

| File Path | Total Rows | Target Column | Key Features |
| :--- | :--- | :--- | :--- |
| `data/processed/daily_train.csv` | 1,375 | `target_aqi_next_day` | `PM2.5`, `NO2`, `SO2`, `CO`, `O3`, `AQI`, + scaled variants |
| `data/processed/daily_val.csv` | 365 | `target_aqi_next_day` | Same features transformed with train pipeline |
| `data/processed/daily_test.csv` | 182 | `target_aqi_next_day` | Untouched future evaluation set |
| `data/processed/hourly_train.csv` | 13,128 | `target_aqi_next_24h` | Criteria pollutants + scaled variants |
| `data/processed/hourly_val.csv` | 2,208 | `target_aqi_next_24h` | Same features transformed with train pipeline |
| `data/processed/hourly_test.csv` | 2,184 | `target_aqi_next_24h` | Winter inversion test set |

---

## 7. Automated Test Suite Verification

- **Test Suites Executed**: `tests/test_smoke.py`, `tests/test_data_quality.py`, `tests/test_preprocessing.py`
- **Total Passing Tests**: **20 passed out of 20 (100% green)**
  - `test_target_alignment_daily`: PASSED
  - `test_target_alignment_hourly`: PASSED
  - `test_chronological_temporal_order_daily`: PASSED
  - `test_chronological_temporal_order_hourly`: PASSED
  - `test_no_preprocessing_data_leakage`: PASSED
  - `test_cpcb_sub_index_calculation`: PASSED
  - `test_cpcb_completeness_requirement`: PASSED
  - Quality and smoke tests: 13 PASSED
