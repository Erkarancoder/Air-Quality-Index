"""
Tests for Target Alignment, Temporal Order & Preprocessing Data Leakage.
Phase 03 — Urban Air Quality Assistant ML Service.

Verifies:
1. Target alignment: y_t exactly matches target at t + horizon.
2. Temporal order: Train strictly precedes Validation; Validation strictly precedes Test.
3. Zero data leakage: Preprocessors fit exclusively on training data.
4. CPCB sub-index derivation and completeness validation.
"""

import sys
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
import pytest

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR / "src" / "data"))
sys.path.insert(0, str(BASE_DIR))

from target import calculate_cpcb_aqi, calculate_sub_index


BASE_DIR = Path(__file__).resolve().parent.parent
PROCESSED_DIR = BASE_DIR / "data" / "processed"
ARTIFACTS_DIR = BASE_DIR / "artifacts"


@pytest.fixture(scope="module")
def processed_daily():
    train = pd.read_csv(PROCESSED_DIR / "daily_train.csv")
    val = pd.read_csv(PROCESSED_DIR / "daily_val.csv")
    test = pd.read_csv(PROCESSED_DIR / "daily_test.csv")
    train["Date"] = pd.to_datetime(train["Date"])
    val["Date"] = pd.to_datetime(val["Date"])
    test["Date"] = pd.to_datetime(test["Date"])
    return {"train": train, "val": val, "test": test}


@pytest.fixture(scope="module")
def processed_hourly():
    train = pd.read_csv(PROCESSED_DIR / "hourly_train.csv")
    val = pd.read_csv(PROCESSED_DIR / "hourly_val.csv")
    test = pd.read_csv(PROCESSED_DIR / "hourly_test.csv")
    train["time"] = pd.to_datetime(train["time"])
    val["time"] = pd.to_datetime(val["time"])
    test["time"] = pd.to_datetime(test["time"])
    return {"train": train, "val": val, "test": test}


def test_target_alignment_daily(processed_daily):
    """Verify target_aqi_next_day at index t exactly matches AQI at calendar date t+1."""
    df = processed_daily["train"]
    verified_pairs = 0
    for i in range(len(df) - 1):
        current_date = df.iloc[i]["Date"]
        next_date = df.iloc[i + 1]["Date"]
        # Verify alignment whenever consecutive calendar days exist
        if next_date == current_date + pd.Timedelta(days=1):
            expected_next = df.iloc[i + 1]["AQI"]
            actual_target = df.iloc[i]["target_aqi_next_day"]
            assert abs(expected_next - actual_target) < 1e-4, f"Target alignment failed at row {i} ({current_date})"
            verified_pairs += 1
    assert verified_pairs > 1000, f"Expected > 1000 verified daily pairs, got {verified_pairs}"


def test_target_alignment_hourly(processed_hourly):
    """Verify target_aqi_next_24h at index t exactly matches us_aqi at t+24."""
    df = processed_hourly["train"]
    for i in range(0, min(100, len(df) - 24)):
        expected_24h = df.iloc[i + 24]["us_aqi"]
        actual_target = df.iloc[i]["target_aqi_next_24h"]
        assert abs(expected_24h - actual_target) < 1e-4, f"Hourly target alignment failed at row {i}"


def test_chronological_temporal_order_daily(processed_daily):
    """Verify strict chronological sequence: Train < Validation < Test with zero overlap."""
    train = processed_daily["train"]
    val = processed_daily["val"]
    test = processed_daily["test"]

    assert train["Date"].max() < val["Date"].min(), "Train overlaps with or follows Validation"
    assert val["Date"].max() < test["Date"].min(), "Validation overlaps with or follows Test"

    assert train["Date"].is_monotonic_increasing, "Train partition is not monotonic"
    assert val["Date"].is_monotonic_increasing, "Validation partition is not monotonic"
    assert test["Date"].is_monotonic_increasing, "Test partition is not monotonic"


def test_chronological_temporal_order_hourly(processed_hourly):
    """Verify strict chronological sequence for hourly data."""
    train = processed_hourly["train"]
    val = processed_hourly["val"]
    test = processed_hourly["test"]

    assert train["time"].max() < val["time"].min(), "Hourly Train overlaps with Validation"
    assert val["time"].max() < test["time"].min(), "Hourly Validation overlaps with Test"

    assert train["time"].is_monotonic_increasing, "Hourly Train is not monotonic"
    assert val["time"].is_monotonic_increasing, "Hourly Validation is not monotonic"
    assert test["time"].is_monotonic_increasing, "Hourly Test is not monotonic"


def test_no_preprocessing_data_leakage(processed_daily):
    """
    Verify preprocessor was fit strictly on train partition.
    Stored scaler mean must match train mean, but NOT val or test mean.
    """
    artifact_path = ARTIFACTS_DIR / "daily_preprocessor.joblib"
    assert artifact_path.exists(), "Scaler artifact missing"

    saved_obj = joblib.load(artifact_path)
    stored_mean = saved_obj["scaler_mean"]
    feature_names = saved_obj["feature_names"]

    # Compute empirical mean on training partition (after imputer)
    train_imputed = saved_obj["pipeline"].named_steps["imputer"].transform(processed_daily["train"][feature_names])
    train_mean = np.mean(train_imputed, axis=0)

    # Stored scaler mean must match training empirical mean exactly
    np.testing.assert_allclose(stored_mean, train_mean, rtol=1e-5, atol=1e-5)

    # Compute validation mean
    val_imputed = saved_obj["pipeline"].named_steps["imputer"].transform(processed_daily["val"][feature_names])
    val_mean = np.mean(val_imputed, axis=0)

    # Stored scaler mean must NOT match validation mean (proves no test/val contamination)
    assert not np.allclose(stored_mean, val_mean, rtol=1e-2), "Data leakage detected: Scaler mean matches Validation"


def test_cpcb_sub_index_calculation():
    """Verify CPCB piecewise linear breakpoints and interpolation accuracy."""
    # PM2.5 Good bracket: 0-30 -> 0-50
    assert calculate_sub_index("PM2.5", 15.0) == 25.0
    # PM2.5 Moderate bracket: 61-90 -> 101-200
    assert abs(calculate_sub_index("PM2.5", 75.5) - 150.43) < 0.5
    # Non-negative check
    assert calculate_sub_index("PM2.5", -5.0) is None


def test_cpcb_completeness_requirement():
    """Verify that fewer than 3 pollutants or missing particulate returns None."""
    # Valid: 3 pollutants with PM2.5
    aqi, driver = calculate_cpcb_aqi({"PM2.5": 85.0, "NO2": 35.0, "CO": 1.2})
    assert aqi is not None
    assert driver == "PM2.5"

    # Invalid: 3 gaseous pollutants but no particulate (PM2.5 or PM10)
    aqi_invalid, _ = calculate_cpcb_aqi({"NO2": 35.0, "SO2": 15.0, "CO": 1.2})
    assert aqi_invalid is None, "CPCB requires at least one particulate indicator"

    # Invalid: Only 2 pollutants
    aqi_short, _ = calculate_cpcb_aqi({"PM2.5": 85.0, "NO2": 35.0})
    assert aqi_short is None, "CPCB requires minimum 3 pollutants"
