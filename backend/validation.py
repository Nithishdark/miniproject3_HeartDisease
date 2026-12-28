import math
NUMERIC = {"age":(18,100),"cigsPerDay":(0,100),"totChol":(80,700),"sysBP":(70,300),
           "diaBP":(40,160),"BMI":(10,70),"heartRate":(30,220),"glucose":(30,500)}
BINARY = ["currentSmoker","BPMeds","prevalentHyp","diabetes"]
# Exact spellings the fitted encoder was trained on
CHOICES = {"Gender":["Male","Female"],
           "education":["graduate","postgraduate","primaryschool","uneducated"],
           "prevalentStroke":["no","yes"]}

def validate(data):
    if not isinstance(data, dict):
        return None, {"body": "Send a JSON object."}
    data, clean, errors = dict(data), {}, {}
    if data.get("currentSmoker") == 0:
        data["cigsPerDay"] = 0
    for k in [*NUMERIC, *BINARY, *CHOICES]:
        v = data.get(k)
        if v is None or v == "":
            errors[k] = "Required."
        elif k in CHOICES:
            if v not in CHOICES[k]: errors[k] = f"Use one of {CHOICES[k]}."
        elif isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
            errors[k] = "Must be a number."
        elif k in BINARY:
            if v not in (0, 1): errors[k] = "Use 0 or 1."
        elif not NUMERIC[k][0] <= v <= NUMERIC[k][1]:
            errors[k] = "Must be between %s and %s." % NUMERIC[k]
        clean[k] = v
    return clean, errors
