from flask import Flask, jsonify, request

try:
    from api._engine import evaluate_iot_packet
except ImportError:
    from _engine import evaluate_iot_packet

app = Flask(__name__)


@app.route("/", defaults={"subpath": ""}, methods=["GET", "POST"])
@app.route("/<path:subpath>", methods=["GET", "POST"])
def ingest_endpoint(subpath):
    """Vercel serverless entrypoint for /api/ingest (ESP32 / smart-meter packet evaluation)."""
    if request.method == "GET":
        payload = {
            "device_id": request.args.get("device_id", "ESP32-MTR-01"),
            "voltage_v": request.args.get("voltage_v", 230.0),
            "current_a": request.args.get("current_a", 8.7),
            "power_factor": request.args.get("power_factor", 0.95),
            "hour_int": request.args.get("hour_int", 2),
            "tariff": request.args.get("tariff", 7.5),
        }
    else:
        payload = request.get_json(silent=True) or request.form.to_dict() or {}
    result, status = evaluate_iot_packet(payload)
    return jsonify(result), status
