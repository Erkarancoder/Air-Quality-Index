"""
Smoke test suite for ml-service foundation environment.
Verifies that all required foundational libraries are importable and functional.
"""

import sys
import pytest


def test_python_version():
    """Verify Python version is 3.10+"""
    assert sys.version_info >= (3, 10), f"Python version too old: {sys.version}"


def test_imports_pandas_numpy():
    """Verify pandas and numpy imports and basic tensor creation"""
    import numpy as np
    import pandas as pd

    arr = np.array([1.0, 2.0, 3.0, 4.0, 5.0])
    assert arr.mean() == 3.0

    df = pd.DataFrame({"aqi": arr, "city": "Delhi"})
    assert len(df) == 5
    assert "aqi" in df.columns


def test_imports_scikit_learn():
    """Verify scikit-learn imports and basic scaler transform"""
    import numpy as np
    from sklearn.preprocessing import StandardScaler

    scaler = StandardScaler()
    data = np.array([[10.0], [20.0], [30.0], [40.0], [50.0]])
    scaled = scaler.fit_transform(data)
    assert scaled.shape == (5, 1)
    assert abs(scaled.mean()) < 1e-6


def test_imports_visualization():
    """Verify matplotlib and seaborn imports without display window error"""
    import matplotlib
    matplotlib.use("Agg")  # Non-interactive backend
    import matplotlib.pyplot as plt
    import seaborn as sns

    fig, ax = plt.subplots()
    ax.plot([1, 2, 3], [4, 5, 6])
    plt.close(fig)
    assert fig is not None


def test_imports_utilities():
    """Verify requests, dotenv, and joblib imports"""
    import requests
    import dotenv
    import joblib

    assert requests.__version__ is not None
    assert dotenv.__file__ is not None
    assert joblib.__version__ is not None


def test_directory_structure():
    """Verify that all required ml-service directories exist"""
    import os

    required_dirs = [
        "data/raw",
        "data/interim",
        "data/processed",
        "notebooks",
        "src/data",
        "src/features",
        "src/models",
        "src/forecasting",
        "src/anomaly",
        "src/explainability",
        "src/api",
        "artifacts",
        "reports",
        "tests",
    ]

    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for d in required_dirs:
        full_path = os.path.join(base_dir, d)
        assert os.path.isdir(full_path), f"Missing required directory: {d}"
