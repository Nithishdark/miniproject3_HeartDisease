import os, joblib
PATH = os.getenv("MODEL_PATH", os.path.join(os.path.dirname(__file__), "model", "heart_stroke_pipeline.pkl"))
def load_model():
    try:
        return joblib.load(PATH)
    except Exception as e:
        print("Model load failed:", type(e).__name__, e)
        return None
