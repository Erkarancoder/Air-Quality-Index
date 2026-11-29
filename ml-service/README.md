# Urban Air Quality Assistant — Machine Learning Microservice (`ml-service`)

Dedicated machine learning microservice for the **Urban Air Quality Assistant** platform. Conforms strictly to the `ML_INTEGRATION_CONTRACT.md` and decoupled architecture requirements.

---

## 📁 Directory Structure
```
ml-service/
├── artifacts/              # Serialized trained model weights, scalers, encoders
├── data/
│   ├── raw/                # Unmodified original telemetry & sensor datasets
│   ├── interim/            # Cleaned, merged, and transformed intermediate data
│   └── processed/          # Final engineered feature matrices ready for model training
├── notebooks/              # Jupyter exploratory data analysis and experiment notebooks
├── reports/                # Performance evaluation metrics, residual plots, figures
├── src/
│   ├── data/               # Data ingestion, validation, and historical extraction
│   ├── features/           # Feature engineering, lag features, rolling windows
│   ├── models/             # Model definitions, hyperparameter search, training pipelines
│   ├── forecasting/        # Multi-horizon forecast generators (24h, 48h, 72h)
│   ├── anomaly/            # Atmospheric spike & sensor anomaly detection
│   ├── explainability/     # Feature attribution and SHAP value extractors
│   └── api/                # FastAPI / REST endpoints conforming to contract
├── tests/                  # Unit tests, integration tests, contract compliance tests
├── .env.example            # Environment configuration template
├── .gitignore              # Git ignore rules for virtual environments, caches, models
├── requirements.txt        # Foundation and machine learning dependencies
├── ML_PROJECT_PLAN.md      # Comprehensive roadmap for subsequent ML phases
└── ENVIRONMENT.md          # Environment audit and setup documentation
```

---

## 🚀 Quick Setup

### 1. Create & Activate Virtual Environment
```bash
cd ml-service
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Verify Smoke Tests
```bash
pytest tests/test_smoke.py -v
```
