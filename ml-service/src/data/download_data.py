"""
Automated Data Download and Provenance Pipeline.
Phase 01 — Urban Air Quality Assistant ML Service.

Downloads permitted public air quality datasets for India and Lucknow,
computes SHA-256 checksums, and records provenance metadata.
Strictly preserves raw data without cleaning or transformation.
"""

import os
import sys
import json
import hashlib
import datetime
from pathlib import Path
import requests
import pandas as pd


# Directory configuration
BASE_DIR = Path(__file__).resolve().parent.parent.parent
RAW_DATA_DIR = BASE_DIR / "data" / "raw"
REPORTS_DIR = BASE_DIR / "reports"


def compute_sha256(filepath: Path) -> str:
    """Calculate SHA-256 checksum of a file in chunks."""
    hasher = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()


def download_file(url: str, dest_path: Path, timeout: int = 60) -> bool:
    """Download a file streaming with error handling."""
    dest_path.parent.mkdir(parents=True, exist_ok=True)
    print(f"[*] Downloading: {url} -> {dest_path.name}")
    try:
        with requests.get(url, stream=True, timeout=timeout) as response:
            response.raise_for_status()
            with open(dest_path, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
        print(f"[+] Download complete: {dest_path.name} ({dest_path.stat().st_size:,} bytes)")
        return True
    except Exception as e:
        print(f"[-] Failed to download {url}: {e}")
        if dest_path.exists():
            dest_path.unlink()
        return False


def fetch_openmeteo_lucknow(dest_csv: Path, dest_json: Path) -> bool:
    """
    Fetch comprehensive hourly historical air quality & weather telemetry
    for Lucknow (Latitude 26.8467, Longitude 80.9462) from Open-Meteo.
    Covers continuous 2023-01-01 to 2024-12-31 hourly observations (17,544 records).
    """
    print("[*] Querying Open-Meteo Historical Air Quality API for Lucknow...")
    url = "https://air-quality-api.open-meteo.com/v1/air-quality"
    params = {
        "latitude": 26.8467,
        "longitude": 80.9462,
        "hourly": "pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,ozone,carbon_monoxide,us_aqi",
        "start_date": "2023-01-01",
        "end_date": "2024-12-31",
        "timezone": "Asia/Kolkata",
    }

    try:
        dest_csv.parent.mkdir(parents=True, exist_ok=True)
        r = requests.get(url, params=params, timeout=60)
        r.raise_for_status()
        raw_json = r.json()

        # Save raw JSON response
        with open(dest_json, "w", encoding="utf-8") as f:
            json.dump(raw_json, f, indent=2)

        # Convert hourly dictionary to CSV table
        hourly = raw_json.get("hourly", {})
        df = pd.DataFrame(hourly)
        df.to_csv(dest_csv, index=False)

        print(f"[+] Open-Meteo Lucknow hourly records saved: {len(df):,} rows -> {dest_csv.name}")
        return True
    except Exception as e:
        print(f"[-] Failed to fetch Open-Meteo data: {e}")
        return False


def run_pipeline():
    """Execute complete dataset acquisition and provenance recording."""
    print("=" * 70)
    print("PHASE 01: DATASET DISCOVERY AND AUTOMATED DOWNLOAD")
    print("=" * 70)

    manifest_entries = []

    # 1. Download CPCB Official India Air Quality Dataset (Hugging Face mirror)
    cpcb_dir = RAW_DATA_DIR / "cpcb_india"
    cpcb_files = [
        {
            "name": "city_day.csv",
            "url": "https://huggingface.co/datasets/AdityaaXD/AQI-Of-India/resolve/main/city_day.csv",
            "license": "Open Data Commons / CC-BY (CPCB Official Archive)",
            "description": "Daily criteria pollutant averages and official AQI scores for 26 major Indian cities including Lucknow (2015-2020).",
        },
        {
            "name": "station_day.csv",
            "url": "https://huggingface.co/datasets/AdityaaXD/AQI-Of-India/resolve/main/station_day.csv",
            "license": "Open Data Commons / CC-BY (CPCB Official Archive)",
            "description": "Daily monitoring station level measurements across India including Lucknow stations (Talkatora, Central School, Lalbagh).",
        },
        {
            "name": "stations.csv",
            "url": "https://huggingface.co/datasets/AdityaaXD/AQI-Of-India/resolve/main/stations.csv",
            "license": "Open Data Commons / CC-BY (CPCB Official Archive)",
            "description": "Station metadata directory containing station IDs, station names, city, state, and coordinates.",
        },
    ]

    for item in cpcb_files:
        dest = cpcb_dir / item["name"]
        success = download_file(item["url"], dest)
        if success:
            checksum = compute_sha256(dest)
            manifest_entries.append({
                "dataset_id": f"cpcb_{dest.stem}",
                "source": "CPCB / Hugging Face Mirror",
                "source_url": item["url"],
                "file_name": item["name"],
                "local_rel_path": str(dest.relative_to(BASE_DIR)),
                "size_bytes": dest.stat().st_size,
                "sha256": checksum,
                "license": item["license"],
                "retrieved_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
                "description": item["description"],
            })

    # 2. Download Open-Meteo High-Resolution Hourly Telemetry for Lucknow
    openmeteo_dir = RAW_DATA_DIR / "openmeteo_lucknow"
    openmeteo_csv = openmeteo_dir / "lucknow_hourly_2023_2024.csv"
    openmeteo_json = openmeteo_dir / "lucknow_hourly_2023_2024.json"

    om_success = fetch_openmeteo_lucknow(openmeteo_csv, openmeteo_json)
    if om_success:
        manifest_entries.append({
            "dataset_id": "openmeteo_lucknow_hourly_csv",
            "source": "Open-Meteo Air Quality Historical API",
            "source_url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=26.8467&longitude=80.9462",
            "file_name": openmeteo_csv.name,
            "local_rel_path": str(openmeteo_csv.relative_to(BASE_DIR)),
            "size_bytes": openmeteo_csv.stat().st_size,
            "sha256": compute_sha256(openmeteo_csv),
            "license": "CC-BY 4.0 / Open Database License (ODbL)",
            "retrieved_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "description": "Continuous hourly measurements of PM2.5, PM10, NO2, SO2, O3, CO, US-AQI for Lucknow (2023-2024).",
        })
        manifest_entries.append({
            "dataset_id": "openmeteo_lucknow_hourly_json",
            "source": "Open-Meteo Air Quality Historical API",
            "source_url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=26.8467&longitude=80.9462",
            "file_name": openmeteo_json.name,
            "local_rel_path": str(openmeteo_json.relative_to(BASE_DIR)),
            "size_bytes": openmeteo_json.stat().st_size,
            "sha256": compute_sha256(openmeteo_json),
            "license": "CC-BY 4.0 / Open Database License (ODbL)",
            "retrieved_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "description": "Raw JSON response with parameter units and coordinate metadata for Lucknow.",
        })

    # 3. Save Provenance Manifest in both reports/ and data/raw/
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    manifest_obj = {
        "manifest_version": "1.0.0",
        "generated_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "total_files": len(manifest_entries),
        "target_region": "India / Lucknow (Lat: 26.8467, Lon: 80.9462)",
        "datasets": manifest_entries,
    }

    manifest_reports_path = REPORTS_DIR / "provenance_manifest.json"
    manifest_raw_path = RAW_DATA_DIR / "provenance_manifest.json"

    with open(manifest_reports_path, "w", encoding="utf-8") as f:
        json.dump(manifest_obj, f, indent=2)

    with open(manifest_raw_path, "w", encoding="utf-8") as f:
        json.dump(manifest_obj, f, indent=2)

    print(f"\n[+] Provenance manifest saved to:\n  - {manifest_reports_path}\n  - {manifest_raw_path}")
    print(f"[+] Total raw files tracked: {len(manifest_entries)}")


if __name__ == "__main__":
    run_pipeline()
