# CardioLens: Cardiovascular Outcome Prediction

An educational full-stack machine learning app. A React frontend sends health measurements to a Flask API, which runs a trained scikit-learn Logistic Regression pipeline.

**Live demo:** https://miniproject3-heartdisease-1.onrender.com

**API health check:** https://miniproject3-heartdisease.onrender.com/api/health

> This is not a medical diagnosis tool. The model score is not a calibrated real-world risk.

The demo runs on Render's free tier, so the first request after a period of inactivity can be slow.

## Features

- Four-step form with input validation
- Random fill with fictional sample values
- Predicted class, model score and input summary
- Model performance charts and a workflow explanation
- Dark and light themes, mobile-friendly layout

## How it works

```mermaid
flowchart LR
    A[React form] -->|POST /api/predict| B[Flask validation]
    B --> C[Preprocessing pipeline]
    C --> D[Logistic Regression]
    D -->|class and score| A
```

## Tech stack

- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, React Hook Form, Zod, Recharts, Lucide
- **Backend:** Python, Flask, Flask-CORS, pandas, scikit-learn 1.9.1, Gunicorn
- **Hosting:** Render

## Project structure

```
├── backend/
│   ├── app.py              # API routes
│   ├── model_loader.py     # Loads the saved pipeline
│   ├── validation.py       # Input checks
│   ├── requirements.txt
│   └── model/heart_stroke_pipeline.pkl
├── frontend/
│   ├── src/                # App, Predict, API client, styles
│   └── package.json
├── dataset/heart_disease.csv
└── model.py                # Model script
```

## Run locally

Requires Python 3.11+ and Node.js 18+.

**Backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Environment variables

| Service | Variable | Value |
| --- | --- | --- |
| Frontend | `VITE_API_URL` | Backend URL (default `http://127.0.0.1:5000`) |
| Backend | `FRONTEND_URL` | Allowed frontend URL(s), comma-separated |
| Backend | `PYTHON_VERSION` | Set on Render to match your local version |

Do not add a trailing slash to the URLs.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server status and whether the model loaded |
| POST | `/api/predict` | Returns the predicted class and model score |

Example request body (fictional values):

```json
{
  "Gender": "Male", "age": 50, "education": "graduate",
  "currentSmoker": 0, "cigsPerDay": 0,
  "BPMeds": 0, "prevalentStroke": "no", "prevalentHyp": 0, "diabetes": 0,
  "totChol": 220, "sysBP": 125, "diaBP": 80,
  "BMI": 25, "heartRate": 72, "glucose": 85
}
```

## Model

Logistic Regression with balanced class weights.

**Preprocessing:** median imputation and standard scaling for numeric features, most-frequent imputation for binary features, and missing-value filling with one-hot encoding for categorical features.

### Evaluation (848 records)

| Metric | Value |
| --- | --- |
| Accuracy | 66.63% |
| Precision (positive class) | 0.25 |
| Recall (positive class) | 0.58 |
| F1-score (positive class) | 0.35 |

| | Predicted No | Predicted Yes |
| --- | --- | --- |
| **Actual No** | 490 | 229 |
| **Actual Yes** | 54 | 75 |

Always predicting "No" would score 84.8% accuracy on this data but find no positive cases. Low precision means many positive predictions are false alarms. These results are not clinical validation.

## Privacy

The app does not save or log submitted values. Please use fictional data in the public demo.
