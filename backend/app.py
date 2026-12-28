import os
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS
from model_loader import load_model
from validation import validate

app = Flask(__name__)
CORS(app, origins=os.getenv("FRONTEND_URL", "http://localhost:5173,http://127.0.0.1:5173").split(","))
model = load_model()

def fail(msg, code, errors=None):
    return jsonify(success=False, message=msg, errors=errors or {}), code

@app.get("/api/health")
def health():
    return jsonify(status="ok", model_loaded=model is not None)

@app.post("/api/predict")
def predict():
    if model is None:
        return fail("The model is not loaded.", 503)
    data, errors = validate(request.get_json(silent=True))
    if errors:
        return fail("Check the highlighted values.", 400, errors)
    try:
        X = pd.DataFrame([data])[list(model.feature_names_in_)]
        positive = [str(c).lower() for c in model.classes_].index("yes")
        yes = str(model.predict(X)[0]).lower() == "yes"
        score = float(model.predict_proba(X)[0][positive])
    except Exception:
        app.logger.error("Prediction failed")
        return fail("Prediction failed on the server.", 500)
    return jsonify(success=True, prediction="Yes" if yes else "No", predicted_class=int(yes),
                   model_score=round(score, 4),
                   message=f"The model classified this input as {'positive' if yes else 'negative'}.")

if __name__ == "__main__":
    app.run(port=5000)
