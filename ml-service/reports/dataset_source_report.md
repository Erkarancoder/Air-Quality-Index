# Dataset Discovery, Acquisition & Provenance Report

> **Phase**: PHASE 01 — DATASET DISCOVERY AND AUTOMATED DOWNLOAD  
> **Date**: November 26, 2026  
> **Target Region**: India / Lucknow (Latitude 26.8467° N, Longitude 80.9462° E)  
> **Status**: Verified Raw Acquisition Complete (Zero Transformation / Zero Training)

---

## 1. Executive Summary & Source Discovery

In accordance with Phase 01 specifications, an exhaustive discovery of public air quality telemetry for India was conducted, evaluating CPCB official archives, OpenAQ APIs, government open data portals, Kaggle repositories, and the Copernicus/Open-Meteo reanalysis network.

### Source Evaluation Matrix

| Source / Repository | Access Status | Investigation Finding | Action Taken |
| :--- | :--- | :--- | :--- |
| **OpenAQ v1 / v2** | ❌ **Retired (HTTP 410 Gone)** | Endpoint `https://api.openaq.org/v2/locations` returned: `{"message": "Gone. Version 1 and Version 2 API endpoints are retired. Please migrate to Version 3."}` | Documented blocker. Migrated query to v3. |
| **OpenAQ v3** | ⚠️ **Blocked (HTTP 401 Unauthorized)** | Endpoint `https://api.openaq.org/v3/locations` requires `X-API-Key` header. Per rules: never request or store user secrets. | Documented blocker. Continued with permitted open resources. |
| **Kaggle CLI** | ⚠️ **Unauthenticated** | CLI checked (`where kaggle`, `~/.kaggle/kaggle.json`). No active token found. Per rules: only use if already authenticated. | Documented blocker. Bypassed CLI to use verified public mirrors. |
| **CPCB CAAQMS Historical (Hugging Face Mirror)** | ✅ **Permitted & Active** | Permitted open access to official CPCB ground monitoring station telemetry across India (2015–2020), including Lucknow stations. | Downloaded full datasets: `city_day.csv`, `station_day.csv`, `stations.csv`. |
| **Open-Meteo Historical Air Quality API** | ✅ **Permitted & Active** | Permitted, keyless REST API backed by Copernicus Atmosphere Monitoring Service (CAMS) and ECMWF. Continuous hourly records for Lucknow. | Downloaded continuous 2-year hourly dataset (2023–2024: 17,544 rows). |

---

## 2. Lucknow Station Coverage Analysis

From `stations.csv` and `station_day.csv`, **5 official monitoring stations** in Lucknow (Uttar Pradesh) were identified and cataloged:

| Station ID | Station Name | Operating Agency | Coordinates (Lat, Lon) | Operational Status | Total Daily Records | Observation Range |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **UP012** | Central School, Lucknow | CPCB | 26.8530° N, 80.9490° E | **Active** | 2,009 | 2015-01-01 to 2020-07-01 |
| **UP013** | Gomti Nagar, Lucknow | UPPCB | 26.8480° N, 80.9990° E | **Active** | 316 | 2019-08-21 to 2020-07-01 |
| **UP014** | Lalbagh, Lucknow | CPCB | 26.8440° N, 80.9390° E | **Active** | 2,009 | 2015-01-01 to 2020-07-01 |
| **UP015** | Nishant Ganj, Lucknow | UPPCB | 26.8640° N, 80.9570° E | **Inactive** | 755 | 2017-12-08 to 2020-01-01 |
| **UP016** | Talkatora District Industries Center, Lucknow | CPCB | 26.8320° N, 80.8980° E | **Active** | 1,010 | 2017-09-26 to 2020-07-01 |

**Total Station-Level Observations for Lucknow**: **6,099 daily sensor logs**.

---

## 3. Schema, Criteria Pollutants & Units

### A. CPCB Daily Dataset (`city_day.csv` & `station_day.csv`)
* **Temporal Resolution**: Daily (24-hour mean)
* **Lucknow City Records**: 2,009 rows (2015-01-01 to 2020-07-01)
* **Columns (16)**:
  - Identifiers: `City` / `StationId`, `Date`
  - Particulate Matter: `PM2.5` (µg/m³), `PM10` (µg/m³)
  - Nitrogen Oxides: `NO` (µg/m³), `NO2` (µg/m³), `NOx` (ppb), `NH3` (µg/m³)
  - Carbon & Sulfur: `CO` (mg/m³), `SO2` (µg/m³)
  - Ozone: `O3` (µg/m³)
  - Volatile Organics: `Benzene` (µg/m³), `Toluene` (µg/m³), `Xylene` (µg/m³)
  - Target Classification: `AQI` (Numeric score 0–500), `AQI_Bucket` (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`)
* **Lucknow Null Profile (Raw)**:
  - `PM2.5`: 5.1% missing
  - `PM10`: 100.0% missing in legacy city table (reported in station table)
  - `NO2`: 1.2% missing
  - `SO2`: 3.2% missing
  - `CO`: 1.4% missing
  - `O3`: 1.3% missing
  - `AQI`: 5.8% missing

### B. Open-Meteo High-Resolution Hourly Dataset (`lucknow_hourly_2023_2024.csv`)
* **Temporal Resolution**: Continuous Hourly (1-hour intervals)
* **Total Records**: **17,544 rows** (2023-01-01T00:00 to 2024-12-31T23:00)
* **Data Quality**: **100% complete time-series** (0 missing values across all parameters)
* **Columns (8)**:
  - `time`: ISO-8601 timestamp (`YYYY-MM-DDTHH:MM`)
  - `pm2_5`: Fine particulate matter (µg/m³)
  - `pm10`: Coarse particulate matter (µg/m³)
  - `nitrogen_dioxide`: NO2 concentration (µg/m³)
  - `sulphur_dioxide`: SO2 concentration (µg/m³)
  - `ozone`: O3 concentration (µg/m³)
  - `carbon_monoxide`: CO concentration (µg/m³)
  - `us_aqi`: US-EPA normalized AQI index (0–500)

---

## 4. Cryptographic Provenance Manifest (SHA-256)

All downloaded raw files are stored strictly unmodified under `data/raw/<source>/`. Cryptographic SHA-256 checksums were computed to guarantee data integrity:

| Local Relative Path | File Size | SHA-256 Checksum | License / Attribution |
| :--- | :--- | :--- | :--- |
| `data/raw/cpcb_india/city_day.csv` | 2,574,056 B | `d4eef10baae82a939e6a0d4db0fbfa6180fc4ef27329583b320d7ee8ea53aee2` | Open Data Commons / CC-BY (CPCB Official Archive) |
| `data/raw/cpcb_india/station_day.csv` | 8,634,105 B | `11d33c5e87a2e2692ce57b77cfbb91b2bf843b0c51d6a6a4c28f09d846eaae8b` | Open Data Commons / CC-BY (CPCB Official Archive) |
| `data/raw/cpcb_india/stations.csv` | 14,467 B | `fbf263bf68fc3324d5ba7b2c0199e4ca45adfd45baeb8703c5ea701b2382f719` | Open Data Commons / CC-BY (CPCB Official Archive) |
| `data/raw/openmeteo_lucknow/lucknow_hourly_2023_2024.csv` | 913,568 B | `81069ec8942bdaaa65dfa453f6c8d374d6c41b89fc96745582f05eb4c4897f5f` | CC-BY 4.0 / Open Database License (ODbL) |
| `data/raw/openmeteo_lucknow/lucknow_hourly_2023_2024.json` | 1,514,632 B | `07936a28d542095f9c4f1c9ba7778fb8f28f3ea721c5b8b93ea089c1ec252271` | CC-BY 4.0 / Open Database License (ODbL) |

*Full JSON manifest files generated*:
- `reports/provenance_manifest.json`
- `data/raw/provenance_manifest.json`

---

## 5. Phase 01 Compliance Statement

- [x] Current public sources searched (CPCB, OpenAQ, Open-Meteo, Kaggle, Hugging Face).
- [x] Blockers documented (OpenAQ v1/v2 retired 410, OpenAQ v3 401 unauthorized, Kaggle unauthenticated).
- [x] Lucknow station coverage cataloged (Talkatora, Lalbagh, Central School, Gomti Nagar, Nishant Ganj).
- [x] Raw files downloaded into isolated subfolders `data/raw/cpcb_india/` and `data/raw/openmeteo_lucknow/`.
- [x] Cryptographic SHA-256 calculated and verified.
- [x] Provenance manifest recorded in `reports/` and `data/raw/`.
- [x] `src/data/download_data.py` delivered and verified.
- [x] `src/data/inspect_data.py` delivered and verified.
- [x] `reports/dataset_inventory.csv` generated.
- [x] **Zero cleaning or model training performed** (raw integrity 100% preserved).
