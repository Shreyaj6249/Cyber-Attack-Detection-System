from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import logging
import os

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# =========================
# LOAD MODEL
# =========================
try:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(BASE_DIR, "model.pkl")

    model = joblib.load(model_path)

    logger.info("✅ Model loaded successfully.")

except FileNotFoundError:
    model = None
    logger.error("❌ model.pkl not found.")

# =========================
# EXPECTED FEATURES
# =========================
EXPECTED_FIELDS = [
    "network_packet_size",
    "protocol_type",
    "login_attempts",
    "session_duration",
    "encryption_used",
    "ip_reputation_score",
    "failed_logins",
    "browser_type",
    "unusual_time_access"
]

# =========================
# HOME ROUTE
# =========================
@app.route("/")
def home():
    return jsonify({
        "status": "CyberShield Backend Running"
    })

# =========================
# PREDICTION ROUTE
# =========================
@app.route("/predict", methods=["POST"])
def predict():

    if model is None:
        return jsonify({
            "error": "Model not loaded"
        }), 500

    try:

        data = request.get_json()

        print("Received Data:", data)

        # =========================
        # CHECK MISSING FIELDS
        # =========================
        missing = [field for field in EXPECTED_FIELDS if field not in data]

        if missing:
            return jsonify({
                "error": f"Missing fields: {missing}"
            }), 400

        # =========================
        # CONVERT NUMERIC VALUES
        # =========================
        data["network_packet_size"] = float(data["network_packet_size"])

        data["login_attempts"] = float(data["login_attempts"])

        data["session_duration"] = float(data["session_duration"])

        data["ip_reputation_score"] = float(data["ip_reputation_score"])

        data["failed_logins"] = float(data["failed_logins"])

        data["unusual_time_access"] = float(data["unusual_time_access"])

        # =========================
        # CREATE DATAFRAME
        # =========================
        df = pd.DataFrame([data])

        # KEEP COLUMN ORDER SAME
        df = df[EXPECTED_FIELDS]

        print(df)

        # =========================
        # MODEL PREDICTION
        # =========================
        prediction = model.predict(df)[0]

        probability = model.predict_proba(df)[0][1]

        print("Prediction:", prediction)

        result = "Attack" if prediction == 1 else "No Attack"

        return jsonify({
            "prediction": result,
            "probability": round(float(probability) * 100, 2)
        })

    except Exception as e:

        print("ERROR:", e)

        return jsonify({
            "error": str(e)
        }), 500

# =========================
# RUN APP
# =========================
if __name__ == "__main__":
    app.run(debug=True)