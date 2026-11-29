"""
Target Definition & CPCB National Air Quality Index (NAQI) Module.
Phase 03 — Urban Air Quality Assistant ML Service.

Implements official Central Pollution Control Board (CPCB) segmented linear
sub-index calculation, completeness validation, and future target alignment.
"""

from typing import Dict, Optional, Tuple
import numpy as np
import pandas as pd


# Official CPCB National Air Quality Index Breakpoints
# Format: (C_low, C_high, I_low, I_high)
CPCB_BREAKPOINTS = {
    "PM2.5": [
        (0.0, 30.0, 0, 50),
        (31.0, 60.0, 51, 100),
        (61.0, 90.0, 101, 200),
        (91.0, 120.0, 201, 300),
        (121.0, 250.0, 301, 400),
        (250.0, 500.0, 401, 500),
    ],
    "PM10": [
        (0.0, 50.0, 0, 50),
        (51.0, 100.0, 51, 100),
        (101.0, 250.0, 101, 200),
        (251.0, 350.0, 201, 300),
        (351.0, 430.0, 301, 400),
        (430.0, 600.0, 401, 500),
    ],
    "NO2": [
        (0.0, 40.0, 0, 50),
        (41.0, 80.0, 51, 100),
        (81.0, 180.0, 101, 200),
        (181.0, 280.0, 201, 300),
        (281.0, 400.0, 301, 400),
        (400.0, 600.0, 401, 500),
    ],
    "SO2": [
        (0.0, 40.0, 0, 50),
        (41.0, 80.0, 51, 100),
        (81.0, 380.0, 101, 200),
        (381.0, 800.0, 201, 300),
        (801.0, 1600.0, 301, 400),
        (1600.0, 2000.0, 401, 500),
    ],
    "CO": [
        (0.0, 1.0, 0, 50),
        (1.1, 2.0, 51, 100),
        (2.1, 10.0, 101, 200),
        (10.1, 17.0, 201, 300),
        (17.1, 34.0, 301, 400),
        (34.1, 50.0, 401, 500),
    ],
    "O3": [
        (0.0, 50.0, 0, 50),
        (51.0, 100.0, 51, 100),
        (101.0, 168.0, 101, 200),
        (169.0, 208.0, 201, 300),
        (209.0, 748.0, 301, 400),
        (748.0, 1000.0, 401, 500),
    ],
}


def calculate_sub_index(pollutant: str, concentration: float) -> Optional[float]:
    """
    Calculate sub-index for a single pollutant using CPCB piecewise linear interpolation.
    Formula: I_p = I_low + ((I_high - I_low) / (B_high - B_low)) * (C_p - B_low)
    """
    if pd.isna(concentration) or concentration < 0:
        return None

    breakpoints = CPCB_BREAKPOINTS.get(pollutant)
    if not breakpoints:
        return None

    for (c_low, c_high, i_low, i_high) in breakpoints:
        if c_low <= concentration <= c_high:
            sub_index = i_low + ((i_high - i_low) / (c_high - c_low)) * (concentration - c_low)
            return round(sub_index, 2)

    # If concentration exceeds highest bracket, extrapolate linearly from top bracket
    c_low, c_high, i_low, i_high = breakpoints[-1]
    if concentration > c_high:
        sub_index = i_high + ((i_high - i_low) / (c_high - c_low)) * (concentration - c_high)
        return round(min(sub_index, 500.0), 2)

    return None


def calculate_cpcb_aqi(row: Dict[str, float]) -> Tuple[Optional[float], Optional[str]]:
    """
    Derive Indian National AQI per official CPCB guidelines:
    1. Calculate sub-index for all available pollutants.
    2. Mandatory completeness check:
       - At least 3 pollutants must be monitored.
       - At least one particulate indicator (PM2.5 or PM10) must be present.
    3. Final AQI = max(sub_indices).
    """
    sub_indices = {}
    for p in ["PM2.5", "PM10", "NO2", "SO2", "CO", "O3"]:
        val = row.get(p)
        if val is not None and not pd.isna(val):
            si = calculate_sub_index(p, float(val))
            if si is not None:
                sub_indices[p] = si

    # Completeness requirement check
    has_particulate = "PM2.5" in sub_indices or "PM10" in sub_indices
    if len(sub_indices) < 3 or not has_particulate:
        return None, None

    max_pollutant = max(sub_indices, key=sub_indices.get)
    overall_aqi = round(sub_indices[max_pollutant], 1)
    return overall_aqi, max_pollutant


def align_future_target(
    df: pd.DataFrame,
    target_col: str = "AQI",
    horizon_steps: int = 1,
    new_target_col: str = "target_aqi_next_day"
) -> pd.DataFrame:
    """
    Constructs strictly future target aligned to timestamp t:
    y_t = Value_{t + horizon_steps}
    Never uses backward shifts or future features in X.
    Drops trailing rows where future target is outside dataset boundary.
    """
    df = df.copy()
    if not df.index.is_monotonic_increasing:
        df = df.sort_index()

    # Shift backwards by horizon_steps so that row t has value from t + horizon_steps
    df[new_target_col] = df[target_col].shift(-horizon_steps)

    # Drop rows at end where target cannot be observed
    valid_df = df.dropna(subset=[new_target_col]).copy()
    return valid_df
