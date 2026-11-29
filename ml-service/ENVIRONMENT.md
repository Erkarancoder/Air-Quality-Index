# Environment & System Audit Report

**Date of Audit**: November 25, 2026  
**Auditor**: Senior Machine Learning & DevOps Engineer  
**Workspace**: `c:\Users\karan\react js\AirQualityAssistant\ml-service`

---

## 1. Operating System & Architecture
- **OS**: Microsoft Windows 11 (build 10.0.26200)
- **Architecture**: AMD64 (64-bit)
- **Shell**: PowerShell 5.1 / 7.x
- **Available Disk Space**: ~248.6 GB free on drive `C:\`

---

## 2. Python & Toolchain
- **Base Python Version**: 3.13.2 (64-bit AMD64)
- **Package Manager**: `pip` (Python standard)
- **Virtual Environment Directory**: `ml-service/.venv`
- **Jupyter Kernel**: `python -m ipykernel install --user --name=airquality-ml`

---

## 3. Foundation Dependencies
| Package | Role | Target Version |
| :--- | :--- | :--- |
| `pandas` | Tabular data manipulation & timeseries indexing | >= 2.2.0 |
| `numpy` | High-performance numerical computations | >= 2.0.0 |
| `matplotlib` | Low-level plotting and chart generation | >= 3.8.0 |
| `seaborn` | Statistical visualizations and distributions | >= 0.13.0 |
| `scikit-learn` | Classical ML algorithms, scalers, metrics | >= 1.5.0 |
| `jupyter` & `ipykernel` | Interactive experiment notebooks | >= 1.0.0 |
| `requests` | External API extraction & HTTP testing | >= 2.31.0 |
| `python-dotenv` | Environment variable management | >= 1.0.0 |
| `joblib` | Model artifact persistence & serialization | >= 1.3.0 |
| `pytest` | Automated unit testing & smoke tests | >= 8.0.0 |
