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
