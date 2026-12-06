from flask import Flask, Response, request

try:
    from api._engine import load_sample_csv
except ImportError:
    from _engine import load_sample_csv

app = Flask(__name__)


@app.route("/", defaults={"subpath": ""}, methods=["GET"])
@app.route("/<path:subpath>", methods=["GET"])
def sample_csv_endpoint(subpath):
    """Vercel serverless entrypoint for /api/sample_csv."""
    scenario = request.args.get("scenario", "night_spike")
    return Response(
        load_sample_csv(scenario),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=powerwatch_sample_usage.csv"},
    )
