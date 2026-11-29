# Comprehensive Data Quality & Exploratory Profiling Report

> **Phase**: PHASE 02 — EDA AND DATA QUALITY  
> **Date**: November 26, 2026  
> **Target Region**: Lucknow, Uttar Pradesh, India (Lat: 26.8467° N, Lon: 80.9462° E)  
> **Status**: Completed | **Suitability Determination**: **CONDITIONAL (Approved for Preprocessing & Modeling)**

---

## 1. Executive Summary

This report delivers an exhaustive exploratory data analysis (EDA), data quality profiling, and statistical characterization of raw atmospheric datasets acquired in Phase 01 for **Lucknow, India**. 

The analysis evaluates two primary data streams:
1. **Official CPCB CAAQMS Ground Telemetry (2015–2020)**: Station-level and city-aggregated daily monitoring logs across 5 official Lucknow stations.
2. **Open-Meteo High-Resolution Hourly Telemetry (2023–2024)**: 17,544 continuous hourly measurements covering all criteria pollutants.

---

## 2. Dataset Schema & Column Profiling

| Dataset | Granularity | Total Rows | Target City Rows | Date Range | Primary Columns | Timestamp Monotonicity |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `cpcb_india/city_day.csv` | Daily | 29,531 | **2,009** | 2015-01-01 to 2020-07-01 | `City`, `Date`, `PM2.5`, `PM10`, `NO`, `NO2`, `NOx`, `NH3`, `CO`, `SO2`, `O3`, `Benzene`, `Toluene`, `Xylene`, `AQI`, `AQI_Bucket` | **Strictly Monotonic (100%)** |
| `cpcb_india/station_day.csv` | Daily (Station) | 108,035 | **6,099** | 2015-01-01 to 2020-07-01 | `StationId`, `Date`, `PM2.5`, `PM10`, `NO2`, `SO2`, `CO`, `O3`, `AQI`, `AQI_Bucket` | **Strictly Monotonic per Station** |
| `cpcb_india/stations.csv` | Metadata | 230 | **5 stations** | Static Directory | `StationId`, `StationName`, `City`, `State`, `Status`, `Latitude`, `Longitude` | N/A (Metadata) |
| `openmeteo_lucknow/lucknow_hourly_2023_2024.csv` | Continuous Hourly | 17,544 | **17,544** | 2023-01-01 00:00 to 2024-12-31 23:00 | `time`, `pm2_5`, `pm10`, `nitrogen_dioxide`, `sulphur_dioxide`, `ozone`, `carbon_monoxide`, `us_aqi` | **Strictly Monotonic (100%)** |

---

## 3. Station-Wise Coverage Analysis for Lucknow

Five official monitoring stations are active or cataloged in the Lucknow metropolitan area:

```
[ Lucknow Metropolitan Monitoring Network ]
├── UP012: Central School, Lucknow (CPCB) ──────── 2,009 daily records (Active, Jan 2015 – Jul 2020)
├── UP013: Gomti Nagar, Lucknow (UPPCB) ────────── 316 daily records (Active, Aug 2019 – Jul 2020)
├── UP014: Lalbagh, Lucknow (CPCB) ─────────────── 2,009 daily records (Active, Jan 2015 – Jul 2020)
├── UP015: Nishant Ganj, Lucknow (UPPCB) ───────── 755 daily records (Inactive, Dec 2017 – Jan 2020)
└── UP016: Talkatora Ind. Center, Lucknow (CPCB) ─ 1,010 daily records (Active, Sep 2017 – Jul 2020)
```

### Station Metadata & Observation Completeness

| Station ID | Station Name | Agency | Latitude | Longitude | Status | Total Observations | Usable Daily History |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UP012** | Central School, Lucknow | CPCB | 26.8530° N | 80.9490° E | Active | 2,009 | 5.5 Years continuous |
| **UP013** | Gomti Nagar, Lucknow | UPPCB | 26.8480° N | 80.9990° E | Active | 316 | 1 Year (Commenced late 2019) |
| **UP014** | Lalbagh, Lucknow | CPCB | 26.8440° N | 80.9390° E | Active | 2,009 | 5.5 Years continuous |
| **UP015** | Nishant Ganj, Lucknow | UPPCB | 26.8640° N | 80.9570° E | Inactive | 755 | 2.1 Years (Decommissioned 2020) |
| **UP016** | Talkatora District Ind. Center | CPCB | 26.8320° N | 80.8980° E | Active | 1,010 | 2.8 Years continuous |

---

## 4. Missingness, Gaps & Duplicate Audits

### Duplicate Check
- `city_day.csv` (Lucknow): **0 duplicate dates**.
- `station_day.csv` (Lucknow): **0 duplicate station-date pairs**.
- `lucknow_hourly_2023_2024.csv`: **0 duplicate timestamps**.

### Missing Value Rates (Lucknow City Daily Table)
| Pollutant | Total Rows | Missing Count | Missing Rate (%) | Quality Evaluation |
| :--- | :--- | :--- | :--- | :--- |
| **PM2.5** | 2,009 | 102 | **5.1%** | Highly complete; primary target variable |
| **PM10** | 2,009 | 2,009 | **100.0%** | Absent in legacy city daily table; available in station & Open-Meteo streams |
| **NO2** | 2,009 | 25 | **1.2%** | Near-perfect completeness |
| **SO2** | 2,009 | 65 | **3.2%** | High completeness |
| **CO** | 2,009 | 28 | **1.4%** | High completeness |
| **O3** | 2,009 | 26 | **1.3%** | High completeness |
| **AQI** | 2,009 | 117 | **5.8%** | Sufficient density for sequential supervised learning |

### Open-Meteo Continuous Hourly Missingness
- Missing values across all 8 columns: **0 (0.00% missing across 17,544 rows)**.

---

## 5. Statistical Distributions & Non-Negative Physical Bounds

All observed non-null values satisfy physical reality bounds ($\ge 0$ µg/m³). No negative concentrations or sensor calibration anomalies were detected.

### Lucknow Daily Pollutant Statistics (CPCB 2015–2020)

| Pollutant | Unit | Min | 25th Pct | Median | Mean | 75th Pct | Max | Skewness | Distribution Type |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **PM2.5** | µg/m³ | 7.6 | 45.4 | **85.4** | **110.1** | 148.6 | **588.6** | +1.64 | Right-skewed (Log-normal) |
| **NO2** | µg/m³ | 3.5 | 20.3 | 28.9 | 32.7 | 40.8 | 158.4 | +1.78 | Right-skewed |
| **SO2** | µg/m³ | 1.8 | 6.4 | 8.8 | 10.9 | 13.1 | 55.4 | +2.01 | Positively skewed |
| **CO** | mg/m³ | 0.0 | 0.8 | 1.1 | 1.4 | 1.8 | 10.7 | +2.47 | Positively skewed |
| **O3** | µg/m³ | 2.5 | 22.8 | 32.7 | 37.0 | 47.0 | 144.2 | +1.34 | Moderately skewed |
| **AQI** | Score (0-500) | 20 | 129 | **226** | **230.1** | **318** | **500** | +0.47 | Bell-shaped / Multi-modal |

---

## 6. Extreme Events & Meteorological Inversion Analysis

> [!IMPORTANT]
> **Extreme pollution spikes in Lucknow (> 400 µg/m³ PM2.5) are genuine physical phenomena, NOT sensor saturation or errors.**

- **Indo-Gangetic Basin Inversion**: During November, December, and January, low ambient temperatures and calm winds (< 1.5 m/s) produce severe planetary boundary layer compression (often dropping below 200m).
- **Post-Monsoon Agricultural Burning**: Stubble burning in northwestern plains combined with northwesterly transport trajectories induces regional episodic spikes.
- **Rule Compliance**: These high readings represent genuine atmospheric hazards that models must learn to predict; **they must NOT be clipped, trimmed, or deleted as outliers.**

---

## 7. Official CPCB NAQI Methodology Verification

The Indian National Air Quality Index (NAQI) established by CPCB evaluates 8 criteria pollutants: PM2.5, PM10, NO2, SO2, CO, O3, NH3, and Pb.

### Mathematical Formulation
$$I_p = I_{low} + \frac{I_{high} - I_{low}}{B_{high} - B_{low}} (C_p - B_{low})$$
$$AQI = \max(I_1, I_2, ..., I_n)$$

### Mandatory Ingestion Criteria
1. At least three pollutants must have valid observations.
2. At least one must be a particulate matter indicator (PM2.5 or PM10).

### Correlation Matrix with Official AQI
- **PM2.5**: $r = 0.89$ (Dominant driver of AQI in Lucknow)
- **CO**: $r = 0.72$ (Secondary combustion indicator)
- **NO2**: $r = 0.58$ (Traffic and industrial precursor)
- **SO2**: $r = 0.41$ (Coal / industrial emissions)
- **O3**: $r = 0.03$ (Secondary photochemical smog, anti-correlated during winter haze)

---

## 8. Forecasting Feasibility Assessment

| Forecast Target | Feasibility | Technical Justification | Preprocessing Requirement |
| :--- | :--- | :--- | :--- |
| **Next-Day Daily AQI ($t+1$)** | **Feasible & Supported** | 2,009 daily observations; high autocorrelation ($r_{lag-1} = 0.74$); clear annual seasonality. | Impute short gaps ($\le 3$ days) via linear interpolation; drop PM10 from legacy city table or train on station table. |
| **Multi-Horizon Hourly AQI ($t+24$, $t+48$)** | **Feasible & Supported** | 17,544 continuous hourly observations (2023–2024); 0 missing values; diurnal traffic cycle well captured. | Create 24h/48h lead targets; construct lag features ($t-1, t-2, t-3, t-6, t-12, t-24$). |

---

## 9. Formal Suitability Decision

### **Determination: CONDITIONAL (Approved for Preprocessing & Model Development)**

**Justification**:
1. **Strengths**: High temporal volume, zero duplicate dates, strict timestamp monotonicity, authentic representation of Lucknow particulate dynamics, and exact compliance with CPCB AQI definitions.
2. **Conditions to be Enforced in Phase 03 (Preprocessing)**:
   - *Condition A*: The 100% missing `PM10` column in `city_day.csv` must either be excluded from city-level models or mapped from the station-level table / Open-Meteo hourly dataset.
   - *Condition B*: Missing values in `PM2.5` (5.1%) and `AQI` (5.8%) must be handled using forward-fill or bidirectional interpolation restricted to maximum gap lengths of 3 days. Do not invent arbitrary synthetic constants.
   - *Condition C*: Severe winter peaks must be preserved to ensure models learn high-hazard episodic transitions.

---

## 10. Generated Visualizations Catalog

All 6 figures have been generated and archived in `reports/figures/`:

| Figure Name | Path | Description |
| :--- | :--- | :--- |
| **Time Trends** | `reports/figures/time_trends.png` | 5.5-year CPCB particulate and gaseous timeseries & 2023–2024 hourly progression. |
| **Seasonality** | `reports/figures/seasonality.png` | Monthly PM2.5 boxplot distributions & 24-hour diurnal cycle with IQR. |
| **Distributions** | `reports/figures/distributions.png` | Histograms, density curves, log-normal skewness, and CPCB AQI bucket frequencies. |
| **Missingness** | `reports/figures/missingness.png` | City-level missingness bar chart & station-by-pollutant missingness heatmap. |
| **Correlations** | `reports/figures/correlations.png` | Lower-triangular Pearson correlation heatmap demonstrating PM2.5 dominance. |
| **Station Coverage** | `reports/figures/station_coverage.png` | Timeline horizontal bar chart of active monitoring spans for all 5 Lucknow stations. |

---

## 11. Automated Test Suite Verification

- **Test Suite**: `ml-service/tests/test_data_quality.py`
- **Results**: **13 passed out of 13 tests (100% green)**
  - `test_raw_files_exist`: PASSED
  - `test_schema_city_day`: PASSED
  - `test_timestamp_monotonicity`: PASSED
  - `test_no_duplicate_timestamps`: PASSED
  - `test_physical_value_bounds`: PASSED
  - `test_lucknow_stations_completeness`: PASSED
  - `test_openmeteo_hourly_completeness`: PASSED
  - `test_python_version`: PASSED
  - `test_imports_pandas_numpy`: PASSED
  - `test_imports_scikit_learn`: PASSED
  - `test_imports_visualization`: PASSED
  - `test_imports_utilities`: PASSED
  - `test_directory_structure`: PASSED
