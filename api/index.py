import os
from pathlib import Path
from flask import Flask, Response, jsonify, request, send_from_directory

try:
    from api._engine import evaluate_iot_packet, handle_analyze_request, load_sample_csv
except ImportError:
    from _engine import evaluate_iot_packet, handle_analyze_request, load_sample_csv

PUBLIC_DIR = str(Path(__file__).resolve().parent.parent / "public")
app = Flask(__name__, static_folder=PUBLIC_DIR, static_url_path="")


@app.route("/")
def serve_index():
    """Serve the frontend dashboard when running locally via Flask."""
    return send_from_directory(PUBLIC_DIR, "index.html")


@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "service": "powerwatch-api"})


@app.route("/api/sample_csv", methods=["GET"])
@app.route("/api/sample-csv", methods=["GET"])
def download_sample_csv():
    scenario = request.args.get("scenario", "night_spike")
    return Response(
        load_sample_csv(scenario),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=powerwatch_sample_usage.csv"},
    )


@app.route("/api/index", methods=["GET", "POST"])
@app.route("/api/analyze", methods=["GET", "POST"])
def analyze():
    payload, status = handle_analyze_request(request)
    return jsonify(payload), status


@app.route("/api/ingest", methods=["GET", "POST"])
def ingest():
    if request.method == "GET":
        raw = request.args.to_dict()
    else:
        raw = request.get_json(silent=True) or request.form.to_dict() or {}
    payload, status = evaluate_iot_packet(raw)
    return jsonify(payload), status


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=True)
