from flask import Flask, jsonify, request

try:
    from api._engine import handle_analyze_request
except ImportError:
    from _engine import handle_analyze_request

app = Flask(__name__)


@app.route("/", defaults={"subpath": ""}, methods=["GET", "POST"])
@app.route("/<path:subpath>", methods=["GET", "POST"])
def analyze_endpoint(subpath):
    """Vercel serverless entrypoint for /api/analyze."""
    payload, status = handle_analyze_request(request)
    return jsonify(payload), status
