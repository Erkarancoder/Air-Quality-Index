"""
Chronological Partitioning & Pipeline Execution Module.
Phase 03 — Urban Air Quality Assistant ML Service.

Partitions time-series data chronologically with explicit date cutoffs,
ensuring zero future lookahead or test set contamination.
Executes end-to-end preprocessing, target generation, and saves processed data.
"""

import sys
from pathlib import Path
from typing import Dict, Tuple
import pandas as pd

# Add src/data to sys.path for direct module execution
sys.path.insert(0, str(Path(__file__).resolve().parent))

from target import align_future_target
from preprocessing import (
    clean_daily_timeseries,
    fit_and_save_pipeline,
)


BASE_DIR = Path(__file__).resolve().parent.parent.parent
RAW_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DIR = BASE_DIR / "data" / "processed"
ARTIFACTS_DIR = BASE_DIR / "artifacts"


def split_daily_data() -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Chronological partitioning for Daily Lucknow CPCB Air Quality data:
    - Train: 2015-01-01 to 2018-12-31 (4 full years, ~73%)
    - Validation: 2019-01-01 to 2019-12-31 (1 full year, ~18%)
    - Test: 2020-01-01 to 2020-06-30 (Untouched future test set, ~9%)
    """
    raw_path = RAW_DIR / "cpcb_india" / "city_day.csv"
    df_raw = pd.read_csv(raw_path)
    df_lko = df_raw[df_raw["City"] == "Lucknow"].copy()

    # 1. Clean and interpolate short missing gaps
    feature_cols = ["PM2.5", "NO2", "SO2", "CO", "O3", "AQI"]
    df_cleaned = clean_daily_timeseries(df_lko, date_col="Date", feature_cols=feature_cols)

    # 2. Align Next-Day Future Target: y_t = AQI_{t+1}
    df_aligned = align_future_target(
        df_cleaned,
        target_col="AQI",
        horizon_steps=1,
        new_target_col="target_aqi_next_day"
    )

    # 3. Explicit Chronological Split by Date Boundaries
    train_mask = (df_aligned["Date"] >= "2015-01-01") & (df_aligned["Date"] <= "2018-12-31")
    val_mask = (df_aligned["Date"] >= "2019-01-01") & (df_aligned["Date"] <= "2019-12-31")
    test_mask = (df_aligned["Date"] >= "2020-01-01") & (df_aligned["Date"] <= "2020-06-30")

    train_df = df_aligned[train_mask].copy().reset_index(drop=True)
    val_df = df_aligned[val_mask].copy().reset_index(drop=True)
    test_df = df_aligned[test_mask].copy().reset_index(drop=True)

    # 4. Fit Preprocessor Pipeline on Train ONLY
    features = ["PM2.5", "NO2", "SO2", "CO", "O3", "AQI"]
    pipeline, _ = fit_and_save_pipeline(
        train_df,
        features,
        artifact_path=ARTIFACTS_DIR / "daily_preprocessor.joblib"
    )

    # 5. Transform partitions without leakage
    for split_name, df_split in [("train", train_df), ("val", val_df), ("test", test_df)]:
        scaled_vals = pipeline.transform(df_split[features])
        scaled_cols = [f"{c}_scaled" for c in features]
        scaled_df = pd.DataFrame(scaled_vals, columns=scaled_cols)
        combined = pd.concat([df_split, scaled_df], axis=1)

        PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
        dest_csv = PROCESSED_DIR / f"daily_{split_name}.csv"
        combined.to_csv(dest_csv, index=False)
        print(f"[+] Saved Daily {split_name.capitalize()}: {len(combined):,} rows -> {dest_csv.name}")

    return train_df, val_df, test_df


def split_hourly_data() -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """
    Chronological partitioning for Open-Meteo Hourly Lucknow data:
    - Train: 2023-01-01 00:00 to 2024-06-30 23:00 (18 months, 75%)
    - Validation: 2024-07-01 00:00 to 2024-09-30 23:00 (3 months, 12.5%)
    - Test: 2024-10-01 00:00 to 2024-12-31 23:00 (3 months, 12.5% winter test)
    """
    raw_path = RAW_DIR / "openmeteo_lucknow" / "lucknow_hourly_2023_2024.csv"
    df_om = pd.read_csv(raw_path)
    df_om["time"] = pd.to_datetime(df_om["time"])
    df_om = df_om.sort_values("time").reset_index(drop=True)

    # Align 24-Hour Forward Target: y_t = pm2_5_{t+24} and us_aqi_{t+24}
    df_aligned = align_future_target(
        df_om,
        target_col="us_aqi",
        horizon_steps=24,
        new_target_col="target_aqi_next_24h"
    )
    df_aligned["target_pm25_next_24h"] = df_om["pm2_5"].shift(-24).iloc[:len(df_aligned)]

    train_mask = (df_aligned["time"] >= "2023-01-01") & (df_aligned["time"] <= "2024-06-30 23:00")
    val_mask = (df_aligned["time"] >= "2024-07-01") & (df_aligned["time"] <= "2024-09-30 23:00")
    test_mask = (df_aligned["time"] >= "2024-10-01") & (df_aligned["time"] <= "2024-12-31 23:00")

    train_df = df_aligned[train_mask].copy().reset_index(drop=True)
    val_df = df_aligned[val_mask].copy().reset_index(drop=True)
    test_df = df_aligned[test_mask].copy().reset_index(drop=True)

    features = ["pm2_5", "pm10", "nitrogen_dioxide", "sulphur_dioxide", "ozone", "carbon_monoxide", "us_aqi"]
    pipeline, _ = fit_and_save_pipeline(
        train_df,
        features,
        artifact_path=ARTIFACTS_DIR / "hourly_preprocessor.joblib"
    )

    for split_name, df_split in [("train", train_df), ("val", val_df), ("test", test_df)]:
        scaled_vals = pipeline.transform(df_split[features])
        scaled_cols = [f"{c}_scaled" for c in features]
        scaled_df = pd.DataFrame(scaled_vals, columns=scaled_cols)
        combined = pd.concat([df_split, scaled_df], axis=1)

        dest_csv = PROCESSED_DIR / f"hourly_{split_name}.csv"
        combined.to_csv(dest_csv, index=False)
        print(f"[+] Saved Hourly {split_name.capitalize()}: {len(combined):,} rows -> {dest_csv.name}")

    return train_df, val_df, test_df


def run_pipeline():
    print("=" * 80)
    print("PHASE 03: PREPROCESSING, TARGET DEFINITION & PARTITIONING")
    print("=" * 80)

    print("\n--- 1. Processing Daily CPCB Lucknow Dataset ---")
    d_train, d_val, d_test = split_daily_data()

    print("\n--- 2. Processing Hourly Open-Meteo Lucknow Dataset ---")
    h_train, h_val, h_test = split_hourly_data()

    print("\n[+] Preprocessing & split pipeline execution successfully completed.")


if __name__ == "__main__":
    run_pipeline()
