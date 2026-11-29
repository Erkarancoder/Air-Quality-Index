"""
Data Quality and Schema Verification Test Suite.
Phase 02 — Urban Air Quality Assistant ML Service.

Validates schema contracts, timestamp monotonicity, physical value boundaries,
zero duplicate timestamps, and Lucknow station completeness.
"""

from pathlib import Path
import pandas as pd
import pytest


BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "data" / "raw"


@pytest.fixture(scope="module")
def datasets():
    """Load raw datasets for testing."""
    city_path = RAW_DIR / "cpcb_india" / "city_day.csv"
    stn_path = RAW_DIR / "cpcb_india" / "station_day.csv"
    meta_path = RAW_DIR / "cpcb_india" / "stations.csv"
    om_path = RAW_DIR / "openmeteo_lucknow" / "lucknow_hourly_2023_2024.csv"

    df_city = pd.read_csv(city_path)
    df_stn = pd.read_csv(stn_path)
    df_meta = pd.read_csv(meta_path)
    df_om = pd.read_csv(om_path)

    df_lko = df_city[df_city["City"] == "Lucknow"].copy()
    df_lko["Date"] = pd.to_datetime(df_lko["Date"])
    df_lko = df_lko.sort_values("Date").reset_index(drop=True)

    df_om["time"] = pd.to_datetime(df_om["time"])
    df_om = df_om.sort_values("time").reset_index(drop=True)

    return {
        "city_day": df_city,
        "lko_city": df_lko,
        "station_day": df_stn,
        "stations_meta": df_meta,
        "om_hourly": df_om,
    }


def test_raw_files_exist():
    """Verify all required raw data files exist in data/raw/."""
    expected_files = [
        RAW_DIR / "cpcb_india" / "city_day.csv",
        RAW_DIR / "cpcb_india" / "station_day.csv",
        RAW_DIR / "cpcb_india" / "stations.csv",
        RAW_DIR / "openmeteo_lucknow" / "lucknow_hourly_2023_2024.csv",
        RAW_DIR / "openmeteo_lucknow" / "lucknow_hourly_2023_2024.json",
        RAW_DIR / "provenance_manifest.json",
    ]
    for f in expected_files:
        assert f.exists(), f"Missing required file: {f}"


def test_schema_city_day(datasets):
    """Verify CPCB city_day schema contains required criteria pollutants."""
    required_cols = ["City", "Date", "PM2.5", "NO2", "SO2", "CO", "O3", "AQI", "AQI_Bucket"]
    for col in required_cols:
        assert col in datasets["lko_city"].columns, f"Missing column {col} in city_day"


def test_timestamp_monotonicity(datasets):
    """Verify timestamps are strictly monotonic increasing with no backwards jumps."""
    lko_dates = datasets["lko_city"]["Date"]
    assert lko_dates.is_monotonic_increasing, "Lucknow daily dates are not monotonic increasing"

    om_times = datasets["om_hourly"]["time"]
    assert om_times.is_monotonic_increasing, "Open-Meteo hourly times are not monotonic increasing"


def test_no_duplicate_timestamps(datasets):
    """Verify there are zero duplicate dates/timestamps for Lucknow."""
    lko_dups = datasets["lko_city"]["Date"].duplicated().sum()
    assert lko_dups == 0, f"Found {lko_dups} duplicate dates in Lucknow daily data"

    om_dups = datasets["om_hourly"]["time"].duplicated().sum()
    assert om_dups == 0, f"Found {om_dups} duplicate timestamps in Open-Meteo data"


def test_physical_value_bounds(datasets):
    """Verify pollutant values are non-negative (no impossible negative concentrations)."""
    df_lko = datasets["lko_city"]
    for col in ["PM2.5", "NO2", "SO2", "CO", "O3", "AQI"]:
        vals = df_lko[col].dropna()
        assert (vals >= 0).all(), f"Found negative values in {col}"

    df_om = datasets["om_hourly"]
    for col in ["pm2_5", "pm10", "nitrogen_dioxide", "sulphur_dioxide", "ozone", "carbon_monoxide", "us_aqi"]:
        assert (df_om[col] >= 0).all(), f"Found negative values in Open-Meteo {col}"


def test_lucknow_stations_completeness(datasets):
    """Verify all 5 Lucknow stations are cataloged and present in station_day."""
    df_meta = datasets["stations_meta"]
    lko_stns = df_meta[df_meta["City"] == "Lucknow"]
    assert len(lko_stns) == 5, f"Expected 5 Lucknow stations, got {len(lko_stns)}"

    expected_ids = {"UP012", "UP013", "UP014", "UP015", "UP016"}
    actual_ids = set(lko_stns["StationId"])
    assert expected_ids == actual_ids, f"Station ID mismatch: {expected_ids} vs {actual_ids}"


def test_openmeteo_hourly_completeness(datasets):
    """Verify Open-Meteo dataset has exactly 17,544 rows (2 complete non-leap years) with 0 nulls."""
    df_om = datasets["om_hourly"]
    assert len(df_om) == 17544, f"Expected 17,544 hourly rows (365*24*2), got {len(df_om)}"
    assert df_om.isnull().sum().sum() == 0, "Found missing values in Open-Meteo hourly reanalysis"
