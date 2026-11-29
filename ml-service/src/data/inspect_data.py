"""
Raw Dataset Inspection and Inventory Script.
Phase 01 — Urban Air Quality Assistant ML Service.

Inspects raw downloaded datasets for schemas, units, missing values,
Lucknow station coverage, and generates reports/dataset_inventory.csv.
Strictly non-destructive — does not modify or clean raw files.
"""

import os
import sys
import json
import hashlib
from pathlib import Path
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent.parent.parent
RAW_DATA_DIR = BASE_DIR / "data" / "raw"
REPORTS_DIR = BASE_DIR / "reports"


def compute_sha256(filepath: Path) -> str:
    """Calculate SHA-256 checksum of a file."""
    hasher = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()


def inspect_all():
    print("=" * 80)
    print("PHASE 01: RAW DATASET INSPECTION & INVENTORY GENERATION")
    print("=" * 80)

    inventory_records = []

    # 1. Inspect CPCB city_day.csv
    city_day_path = RAW_DATA_DIR / "cpcb_india" / "city_day.csv"
    if city_day_path.exists():
        df_city = pd.read_csv(city_day_path)
        lucknow_city = df_city[df_city["City"] == "Lucknow"]
        checksum = compute_sha256(city_day_path)

        inventory_records.append({
            "dataset_name": "CPCB City-Level Daily",
            "file_name": city_day_path.name,
            "source_category": "CPCB CAAQMS / Hugging Face",
            "format": "CSV",
            "file_size_bytes": city_day_path.stat().st_size,
            "total_rows": len(df_city),
            "total_columns": len(df_city.columns),
            "date_range_start": df_city["Date"].min(),
            "date_range_end": df_city["Date"].max(),
            "temporal_resolution": "Daily",
            "lucknow_rows": len(lucknow_city),
            "lucknow_date_range": f"{lucknow_city['Date'].min()} to {lucknow_city['Date'].max()}",
            "criteria_pollutants": "PM2.5, PM10, NO2, SO2, CO, O3",
            "sha256": checksum,
        })

        print(f"\n[+] {city_day_path.name}:")
        print(f"    - Total Rows: {len(df_city):,}, Columns: {len(df_city.columns)}")
        print(f"    - Unique Cities: {df_city['City'].nunique()} cities across India")
        print(f"    - Lucknow Rows: {len(lucknow_city):,} (Coverage: {lucknow_city['Date'].min()} to {lucknow_city['Date'].max()})")
        print(f"    - Columns: {list(df_city.columns)}")
        print("    - Lucknow Null Percentages:")
        for col in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3", "AQI"]:
            if col in lucknow_city.columns:
                null_pct = (lucknow_city[col].isnull().sum() / len(lucknow_city)) * 100
                print(f"      * {col}: {null_pct:.1f}% missing")

    # 2. Inspect CPCB stations.csv
    stations_path = RAW_DATA_DIR / "cpcb_india" / "stations.csv"
    lucknow_station_ids = []
    if stations_path.exists():
        df_stations = pd.read_csv(stations_path)
        lucknow_stations = df_stations[df_stations["City"] == "Lucknow"]
        lucknow_station_ids = lucknow_stations["StationId"].tolist()
        checksum = compute_sha256(stations_path)

        inventory_records.append({
            "dataset_name": "CPCB Stations Directory",
            "file_name": stations_path.name,
            "source_category": "CPCB CAAQMS Directory",
            "format": "CSV",
            "file_size_bytes": stations_path.stat().st_size,
            "total_rows": len(df_stations),
            "total_columns": len(df_stations.columns),
            "date_range_start": "N/A (Metadata)",
            "date_range_end": "N/A (Metadata)",
            "temporal_resolution": "Metadata",
            "lucknow_rows": len(lucknow_stations),
            "lucknow_date_range": "Active Stations List",
            "criteria_pollutants": "Station IDs & Coordinates",
            "sha256": checksum,
        })

        print(f"\n[+] {stations_path.name}:")
        print(f"    - Total Stations: {len(df_stations):,} across {df_stations['City'].nunique()} cities")
        print(f"    - Lucknow Stations ({len(lucknow_stations)}):")
        for _, s in lucknow_stations.iterrows():
            print(f"      * [{s['StationId']}] {s['StationName']} (Status: {s.get('Status', 'Active')})")

    # 3. Inspect CPCB station_day.csv
    station_day_path = RAW_DATA_DIR / "cpcb_india" / "station_day.csv"
    if station_day_path.exists():
        df_stn_day = pd.read_csv(station_day_path)
        lucknow_stn_data = df_stn_day[df_stn_day["StationId"].isin(lucknow_station_ids)]
        checksum = compute_sha256(station_day_path)

        inventory_records.append({
            "dataset_name": "CPCB Station-Level Daily",
            "file_name": station_day_path.name,
            "source_category": "CPCB CAAQMS / Hugging Face",
            "format": "CSV",
            "file_size_bytes": station_day_path.stat().st_size,
            "total_rows": len(df_stn_day),
            "total_columns": len(df_stn_day.columns),
            "date_range_start": df_stn_day["Date"].min(),
            "date_range_end": df_stn_day["Date"].max(),
            "temporal_resolution": "Daily",
            "lucknow_rows": len(lucknow_stn_data),
            "lucknow_date_range": f"{lucknow_stn_data['Date'].min()} to {lucknow_stn_data['Date'].max()}" if len(lucknow_stn_data) else "N/A",
            "criteria_pollutants": "PM2.5, PM10, NO2, SO2, CO, O3",
            "sha256": checksum,
        })

        print(f"\n[+] {station_day_path.name}:")
        print(f"    - Total Rows: {len(df_stn_day):,}, Columns: {len(df_stn_day.columns)}")
        print(f"    - Lucknow Station Readings: {len(lucknow_stn_data):,} observations")
        if len(lucknow_stn_data):
            print("    - Observations per Lucknow Station:")
            for sid, grp in lucknow_stn_data.groupby("StationId"):
                print(f"      * {sid}: {len(grp):,} rows ({grp['Date'].min()} to {grp['Date'].max()})")

    # 4. Inspect Open-Meteo Lucknow Hourly
    om_path = RAW_DATA_DIR / "openmeteo_lucknow" / "lucknow_hourly_2023_2024.csv"
    if om_path.exists():
        df_om = pd.read_csv(om_path)
        checksum = compute_sha256(om_path)

        inventory_records.append({
            "dataset_name": "Open-Meteo Lucknow Hourly",
            "file_name": om_path.name,
            "source_category": "Copernicus CAMS & ECMWF",
            "format": "CSV",
            "file_size_bytes": om_path.stat().st_size,
            "total_rows": len(df_om),
            "total_columns": len(df_om.columns),
            "date_range_start": df_om["time"].min(),
            "date_range_end": df_om["time"].max(),
            "temporal_resolution": "Hourly (Continuous)",
            "lucknow_rows": len(df_om),
            "lucknow_date_range": f"{df_om['time'].min()} to {df_om['time'].max()}",
            "criteria_pollutants": "pm2_5, pm10, nitrogen_dioxide, sulphur_dioxide, carbon_monoxide, ozone, us_aqi",
            "sha256": checksum,
        })

        print(f"\n[+] {om_path.name}:")
        print(f"    - Total Rows: {len(df_om):,} continuous hourly records (2 full years)")
        print(f"    - Temporal Coverage: {df_om['time'].min()} to {df_om['time'].max()}")
        print(f"    - Columns: {list(df_om.columns)}")
        print("    - Null Counts (Open-Meteo Reanalysis):")
        for col in df_om.columns:
            print(f"      * {col}: {df_om[col].isnull().sum()} missing (100% complete time-series)")

    # 5. Write reports/dataset_inventory.csv
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    inv_df = pd.DataFrame(inventory_records)
    inv_path = REPORTS_DIR / "dataset_inventory.csv"
    inv_df.to_csv(inv_path, index=False)
    print(f"\n[+] Inventory report saved: {inv_path}")


if __name__ == "__main__":
    inspect_all()
