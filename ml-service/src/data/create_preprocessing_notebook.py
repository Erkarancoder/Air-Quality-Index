"""
Script to generate notebooks/02_preprocessing.ipynb reproducible notebook.
Phase 03 — Urban Air Quality Assistant ML Service.
"""

import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent
NOTEBOOK_PATH = BASE_DIR / "notebooks" / "02_preprocessing.ipynb"

cells = [
    {
        "cell_type": "markdown",
        "metadata": {},
        "source": [
            "# Phase 03 — Preprocessing, Target Definition & Chronological Partitioning\n",
            "**Urban Air Quality Assistant — Machine Learning Microservice**\n",
            "\n",
            "This notebook documents the leak-free preprocessing, official CPCB NAQI calculation, target alignment ($t+1$ day for daily, $t+24$ hours for hourly), and chronological dataset partitioning for **Lucknow, India**."
        ]
    },
    {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": [
            "import os\n",
            "import sys\n",
            "from pathlib import Path\n",
            "import numpy as np\n",
            "import pandas as pd\n",
            "import joblib\n",
            "\n",
            "BASE_DIR = Path.cwd().parent if Path.cwd().name == 'notebooks' else Path.cwd()\n",
            "sys.path.insert(0, str(BASE_DIR / 'src' / 'data'))\n",
            "\n",
            "from target import calculate_cpcb_aqi, calculate_sub_index, align_future_target\n",
            "from preprocessing import clean_daily_timeseries, build_preprocessor_pipeline\n",
            "\n",
            "PROCESSED_DIR = BASE_DIR / 'data' / 'processed'\n",
            "ARTIFACTS_DIR = BASE_DIR / 'artifacts'\n",
            "print(f'Processed directory exists: {PROCESSED_DIR.exists()}')"
        ]
    },
    {
        "cell_type": "markdown",
        "metadata": {},
        "source": [
            "## 1. CPCB NAQI Calculation & Completeness Verification\n",
            "Verifying sub-index piecewise linear interpolation and completeness rules."
        ]
    },
    {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": [
            "sample_obs = {\n",
            "    'PM2.5': 110.5, # Poor bracket (201-300)\n",
            "    'NO2': 42.0,    # Satisfactory bracket (51-100)\n",
            "    'SO2': 12.0,    # Good bracket (0-50)\n",
            "    'CO': 1.4,      # Satisfactory bracket (51-100)\n",
            "    'O3': 38.0      # Good bracket (0-50)\n",
            "}\n",
            "aqi, primary_driver = calculate_cpcb_aqi(sample_obs)\n",
            "print(f'Derived CPCB AQI: {aqi}')\n",
            "print(f'Primary Determining Driver: {primary_driver}')"
        ]
    },
    {
        "cell_type": "markdown",
        "metadata": {},
        "source": [
            "## 2. Chronological Daily Partitions\n",
            "Inspecting processed `daily_train.csv`, `daily_val.csv`, and `daily_test.csv`."
        ]
    },
    {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": [
            "d_train = pd.read_csv(PROCESSED_DIR / 'daily_train.csv')\n",
            "d_val = pd.read_csv(PROCESSED_DIR / 'daily_val.csv')\n",
            "d_test = pd.read_csv(PROCESSED_DIR / 'daily_test.csv')\n",
            "\n",
            "print(f'Daily Train: {len(d_train):,} rows ({d_train[\"Date\"].min()} to {d_train[\"Date\"].max()})')\n",
            "print(f'Daily Val:   {len(d_val):,} rows ({d_val[\"Date\"].min()} to {d_val[\"Date\"].max()})')\n",
            "print(f'Daily Test:  {len(d_test):,} rows ({d_test[\"Date\"].min()} to {d_test[\"Date\"].max()})')\n",
            "\n",
            "# Verify temporal gap integrity\n",
            "assert pd.to_datetime(d_train['Date']).max() < pd.to_datetime(d_val['Date']).min()\n",
            "assert pd.to_datetime(d_val['Date']).max() < pd.to_datetime(d_test['Date']).min()\n",
            "print('[+] Zero temporal overlap confirmed.')"
        ]
    },
    {
        "cell_type": "markdown",
        "metadata": {},
        "source": [
            "## 3. Chronological Hourly Partitions (Open-Meteo)\n",
            "Inspecting processed `hourly_train.csv`, `hourly_val.csv`, and `hourly_test.csv`."
        ]
    },
    {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": [
            "h_train = pd.read_csv(PROCESSED_DIR / 'hourly_train.csv')\n",
            "h_val = pd.read_csv(PROCESSED_DIR / 'hourly_val.csv')\n",
            "h_test = pd.read_csv(PROCESSED_DIR / 'hourly_test.csv')\n",
            "\n",
            "print(f'Hourly Train: {len(h_train):,} rows ({h_train[\"time\"].min()} to {h_train[\"time\"].max()})')\n",
            "print(f'Hourly Val:   {len(h_val):,} rows ({h_val[\"time\"].min()} to {h_val[\"time\"].max()})')\n",
            "print(f'Hourly Test:  {len(h_test):,} rows ({h_test[\"time\"].min()} to {h_test[\"time\"].max()})')\n",
            "\n",
            "assert pd.to_datetime(h_train['time']).max() < pd.to_datetime(h_val['time']).min()\n",
            "assert pd.to_datetime(h_val['time']).max() < pd.to_datetime(h_test['time']).min()\n",
            "print('[+] Zero hourly temporal overlap confirmed.')"
        ]
    },
    {
        "cell_type": "markdown",
        "metadata": {},
        "source": [
            "## 4. Verification of Scaler Pipeline Artifacts\n",
            "Validating that scaling parameters match training distribution without test leakage."
        ]
    },
    {
        "cell_type": "code",
        "execution_count": None,
        "metadata": {},
        "outputs": [],
        "source": [
            "daily_scaler = joblib.load(ARTIFACTS_DIR / 'daily_preprocessor.joblib')\n",
            "print('Fitted Features:', daily_scaler['feature_names'])\n",
            "print('Training Means:', np.round(daily_scaler['scaler_mean'], 2))\n",
            "print('Training Scale (Std):', np.round(daily_scaler['scaler_scale'], 2))"
        ]
    }
]

notebook_dict = {
    "cells": cells,
    "metadata": {
        "kernelspec": {
            "display_name": "Python (AirQuality-ML)",
            "language": "python",
            "name": "airquality-ml"
        },
        "language_info": {
            "codemirror_mode": {"name": "ipython", "version": 3},
            "file_extension": ".py",
            "mimetype": "text/x-python",
            "name": "python",
            "nbconvert_exporter": "python",
            "pygments_lexer": "ipython3",
            "version": "3.13.2"
        }
    },
    "nbformat": 4,
    "nbformat_minor": 4
}

NOTEBOOK_PATH.parent.mkdir(parents=True, exist_ok=True)
with open(NOTEBOOK_PATH, "w", encoding="utf-8") as f:
    json.dump(notebook_dict, f, indent=2)

print(f"[+] Created Notebook: {NOTEBOOK_PATH}")
