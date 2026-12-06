from flask import Flask, jsonify

app = Flask(__name__)


@app.route("/", defaults={"subpath": ""}, methods=["GET"])
@app.route("/<path:subpath>", methods=["GET"])
def health_endpoint(subpath):
    """Vercel serverless entrypoint for /api/health."""
    return jsonify({"status": "ok", "service": "powerwatch-api"})
