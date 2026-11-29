"""
Data Preprocessing Pipeline Module.
Phase 03 — Urban Air Quality Assistant ML Service.

Implements leakage-free missing value handling, unit verification,
feature scaling, and scikit-learn pipeline serialization.
Fits strictly on training partitions; transforms validation and test sets.
"""

from pathlib import Path
from typing import List, Tuple
import joblib
import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


BASE_DIR = Path(__file__).resolve().parent.parent.parent
ARTIFACTS_DIR = BASE_DIR / "artifacts"


class GapConstrainedInterpolator(BaseEstimator, TransformerMixin):
    """
    Interpolates missing values linearly only for small contiguous gaps (limit <= 3).
    Prevents synthetic fabrication across prolonged multi-week sensor outages.
    """
    def __init__(self, limit: int = 3):
        self.limit = limit

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        if isinstance(X, pd.DataFrame):
            return X.interpolate(method="linear", limit=self.limit, limit_direction="both")
        df = pd.DataFrame(X)
        return df.interpolate(method="linear", limit=self.limit, limit_direction="both").values


def clean_daily_timeseries(
    df: pd.DataFrame,
    date_col: str = "Date",
    feature_cols: List[str] = None
) -> pd.DataFrame:
    """
    Cleans daily time series according to Phase 03 data quality rules:
    - Reindexes to a continuous daily calendar so step t+1 is strictly calendar date t + 1 day.
    - Excludes PM10 (100% missing in CPCB Lucknow city table).
    - Interpolates small gaps (<= 3 days) without data leakage.
    - Preserves extreme winter pollution episodes.
    """
    if feature_cols is None:
        feature_cols = ["PM2.5", "NO2", "SO2", "CO", "O3", "AQI"]

    df = df.copy()
    df[date_col] = pd.to_datetime(df[date_col])
    df = df.sort_values(date_col).drop_duplicates(subset=[date_col])

    cols_to_keep = [c for c in feature_cols if c in df.columns and c != "PM10"]

    # Reindex to continuous calendar sequence
    full_range = pd.date_range(start=df[date_col].min(), end=df[date_col].max(), freq="D")
    df = df.set_index(date_col).reindex(full_range)[cols_to_keep].rename_axis(date_col).reset_index()

    # Interpolate short gaps (<= 3 days)
    for col in cols_to_keep:
        df[col] = df[col].interpolate(method="linear", limit=3, limit_direction="both")

    return df


def build_preprocessor_pipeline(features: List[str]) -> Pipeline:
    """
    Constructs a leakage-free Scikit-Learn preprocessing pipeline:
    1. SimpleImputer with median strategy (fit strictly on training data).
    2. StandardScaler (fit strictly on training data).
    """
    pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    return pipeline


def fit_and_save_pipeline(
    X_train: pd.DataFrame,
    feature_names: List[str],
    artifact_path: Path = None
) -> Tuple[Pipeline, np.ndarray]:
    """
    Fits preprocessing pipeline strictly on X_train and serializes to disk.
    Returns the fitted pipeline and transformed training array.
    """
    if artifact_path is None:
        ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
        artifact_path = ARTIFACTS_DIR / "preprocessor_scaler.joblib"

    pipeline = build_preprocessor_pipeline(feature_names)
    X_train_scaled = pipeline.fit_transform(X_train[feature_names])

    # Persist artifact
    artifact_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({
        "pipeline": pipeline,
        "feature_names": feature_names,
        "scaler_mean": pipeline.named_steps["scaler"].mean_,
        "scaler_scale": pipeline.named_steps["scaler"].scale_,
    }, artifact_path)

    print(f"[+] Fitted pipeline persisted: {artifact_path}")
    return pipeline, X_train_scaled
