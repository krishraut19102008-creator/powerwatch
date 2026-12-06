import csv
import io
import os
import statistics
from collections import defaultdict
from flask import Flask, Response, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(BASE_DIR, "public")
SAMPLE_CSV_PATH = os.path.join(BASE_DIR, "data", "sample_usage.csv")

app = Flask(__name__, static_folder=PUBLIC_DIR, static_url_path="")

TIME_SLOTS = (
    (0, 5, "Night"),
    (6, 11, "Morning"),
    (12, 17, "Afternoon"),
    (18, 23, "Evening"),
)


def parse_hour(hour_value: str) -> int:
    """Parse an hour string like '02:00' or '2' into an integer 0..23."""
    cleaned = hour_value.strip()
    if ":" in cleaned:
        cleaned = cleaned.split(":", 1)[0]
    hour_int = int(cleaned)
    if not 0 <= hour_int <= 23:
        raise ValueError(f"Hour out of range: {hour_value}")
    return hour_int


def get_time_slot(hour_int: int) -> str:
    """Map an hour (0..23) to a human-readable time-of-day slot."""
    for start, end, label in TIME_SLOTS:
        if start <= hour_int <= end:
            return label
    return "Night"


def parse_csv_rows(csv_text: str) -> list[dict]:
    """Parse electricity consumption CSV text into normalized reading dicts."""
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    if not reader.fieldnames:
        raise ValueError("CSV file is empty or missing a header row.")

    normalized_fields = {f.strip().lower(): f for f in reader.fieldnames if f}
    required = {"date", "hour", "units"}
    missing = required - set(normalized_fields.keys())
    if missing:
        raise ValueError(
            f"Missing required CSV columns: {', '.join(sorted(missing))}. "
            "Expected: date, hour, units."
        )

    readings = []
    for line_num, raw_row in enumerate(reader, start=2):
        date_val = (raw_row.get(normalized_fields["date"]) or "").strip()
        hour_raw = (raw_row.get(normalized_fields["hour"]) or "").strip()
        units_raw = (raw_row.get(normalized_fields["units"]) or "").strip()
        note_col = normalized_fields.get("note")
        note_val = (raw_row.get(note_col) or "").strip() if note_col else ""

        if not date_val and not hour_raw and not units_raw:
            continue

        try:
            hour_int = parse_hour(hour_raw)
            units_val = float(units_raw)
        except ValueError as exc:
            raise ValueError(f"Invalid value on CSV line {line_num}: {exc}") from exc

        if units_val < 0:
            raise ValueError(f"Negative units on CSV line {line_num}: {units_val}")

        readings.append(
            {
                "date": date_val,
                "hour": f"{hour_int:02d}:00",
                "hour_int": hour_int,
                "slot": get_time_slot(hour_int),
                "units": round(units_val, 3),
                "note": note_val,
            }
        )

    if not readings:
        raise ValueError("No valid reading rows found in the CSV.")

    return readings


def forecast_next_day(daily_totals: list[tuple[str, float]]) -> float:
    """Estimate next-day consumption using simple linear regression over daily totals."""
    n = len(daily_totals)
    if n == 0:
        return 0.0
    if n == 1:
        return round(daily_totals[0][1], 2)

    xs = list(range(n))
    ys = [total for _, total in daily_totals]
    x_mean = statistics.mean(xs)
    y_mean = statistics.mean(ys)

    denom = sum((x - x_mean) ** 2 for x in xs)
    if denom == 0:
        return round(y_mean, 2)

    slope = sum((x - x_mean) * (y - y_mean) for x, y in zip(xs, ys)) / denom
    intercept = y_mean - slope * x_mean
    prediction = max(0.0, slope * n + intercept)
    return round(prediction, 2)


def build_recommendations(
    anomalies: list[dict],
    peak_hour: str,
    peak_hour_avg: float,
    monthly_waste_cost: float,
    tariff: float,
) -> list[str]:
    """Generate practical, data-backed energy saving recommendations."""
    tips = []
    if anomalies:
        top = anomalies[0]
        tips.append(
            f"Inspect appliances active around {top['hour']} on {top['date']} "
            f"({top['units']:.1f} units vs {top['baseline']:.1f} normal {top['slot'].lower()} baseline)."
        )
        tips.append(
            f"Eliminating the {len(anomalies)} unusual spike(s) detected could save roughly "
            f"Rs. {monthly_waste_cost:.0f}/month at Rs. {tariff:.2f}/unit."
        )
    else:
        tips.append("No abnormal consumption spikes were detected in this dataset.")

    tips.append(
        f"Highest average load occurs around {peak_hour} ({peak_hour_avg:.2f} units/hr). "
        "Shift heavy appliances like washing machines or water heaters outside peak hours if possible."
    )
    tips.append(
        "Turn off standby loads (set-top boxes, chargers, desktop monitors) before sleeping to keep night-time baseline steady."
    )
    return tips


def analyze_readings(readings: list[dict], tariff: float) -> dict:
    """Compute baselines, anomalies, bill projections, and daily trends."""
    slot_groups: dict[str, list[float]] = defaultdict(list)
    hour_groups: dict[str, list[float]] = defaultdict(list)
    daily_map: dict[str, float] = defaultdict(float)

    for r in readings:
        slot_groups[r["slot"]].append(r["units"])
        hour_groups[r["hour"]].append(r["units"])
        daily_map[r["date"]] += r["units"]

    # Use median per time-of-day slot so isolated spikes do not inflate their own baseline.
    slot_stats: dict[str, tuple[float, float]] = {}
    for slot, values in slot_groups.items():
        med = statistics.median(values)
        deviations = [abs(v - med) for v in values]
        mad = statistics.median(deviations) if deviations else 0.0
        # Scaled MAD approximates standard deviation (~1.4826 * MAD); keep a floor to avoid /0.
        robust_std = max(1.4826 * mad, 0.25)
        slot_stats[slot] = (med, robust_std)

    enriched = []
    anomalies = []
    excess_units_total = 0.0

    for r in readings:
        baseline, robust_std = slot_stats[r["slot"]]
        ratio = r["units"] / baseline if baseline > 0 else 1.0
        z_score = (r["units"] - baseline) / robust_std
        is_anomaly = (ratio >= 1.8 and (r["units"] - baseline) >= 1.0) or (
            z_score >= 3.0 and (r["units"] - baseline) >= 1.0
        )

        excess = max(0.0, r["units"] - baseline) if is_anomaly else 0.0
        excess_units_total += excess

        row = {
            "date": r["date"],
            "hour": r["hour"],
            "slot": r["slot"],
            "units": round(r["units"], 2),
            "baseline": round(baseline, 2),
            "ratio": round(ratio, 2),
            "z_score": round(z_score, 2),
            "status": "Anomaly" if is_anomaly else "Normal",
            "note": r["note"],
        }
        enriched.append(row)
        if is_anomaly:
            anomalies.append(row)

    # Sort anomalies by highest multiplier so the primary alert highlights the worst spike.
    anomalies.sort(key=lambda item: (item["ratio"], item["units"]), reverse=True)

    total_units = round(sum(r["units"] for r in readings), 2)
    daily_totals = sorted(
        ((day, round(val, 2)) for day, val in daily_map.items()),
        key=lambda item: item[0],
    )
    num_days = max(1, len(daily_totals))
    avg_daily_units = round(total_units / num_days, 2)
    projected_monthly_units = round(avg_daily_units * 30, 1)
    estimated_monthly_bill = round(projected_monthly_units * tariff, 2)

    avg_daily_waste = excess_units_total / num_days
    estimated_monthly_waste_cost = round(avg_daily_waste * 30 * tariff, 2)

    hourly_averages = sorted(
        ((hr, round(statistics.mean(vals), 2)) for hr, vals in hour_groups.items()),
        key=lambda item: item[0],
    )
    peak_hour, peak_hour_avg = max(hourly_averages, key=lambda item: item[1])
    next_day_forecast = forecast_next_day(daily_totals)

    primary_alert = None
    if anomalies:
        top = anomalies[0]
        primary_alert = {
            "date": top["date"],
            "hour": top["hour"],
            "slot": top["slot"],
            "units": top["units"],
            "baseline": top["baseline"],
            "ratio": top["ratio"],
            "message": (
                "Possible explanation: Unusual appliance usage or a potential electrical fault. "
                "Further inspection is required."
            ),
        }

    recommendations = build_recommendations(
        anomalies, peak_hour, peak_hour_avg, estimated_monthly_waste_cost, tariff
    )

    return {
        "summary": {
            "total_readings": len(enriched),
            "days_analyzed": num_days,
            "total_units": total_units,
            "avg_daily_units": avg_daily_units,
            "next_day_forecast": next_day_forecast,
            "projected_monthly_units": projected_monthly_units,
            "tariff_per_unit": round(tariff, 2),
            "estimated_monthly_bill": estimated_monthly_bill,
            "anomaly_count": len(anomalies),
            "estimated_monthly_waste_cost": estimated_monthly_waste_cost,
            "peak_hour": peak_hour,
            "peak_hour_avg": peak_hour_avg,
        },
        "primary_alert": primary_alert,
        "daily_totals": [{"date": d, "units": u} for d, u in daily_totals],
        "hourly_averages": [{"hour": h, "units": u} for h, u in hourly_averages],
        "recommendations": recommendations,
        "readings": enriched,
    }


def load_sample_csv() -> str:
    """Read the repository sample CSV file."""
    with open(SAMPLE_CSV_PATH, "r", encoding="utf-8") as f:
        return f.read()


@app.route("/")
def serve_index():
    """Serve the frontend HTML when running locally via Flask."""
    return send_from_directory(PUBLIC_DIR, "index.html")


@app.route("/api/health", methods=["GET"])
def health_check():
    """Simple health check endpoint."""
    return jsonify({"status": "ok", "service": "powerwatch-api"})


@app.route("/api/sample-csv", methods=["GET"])
def download_sample_csv():
    """Allow downloading the sample CSV directly."""
    csv_text = load_sample_csv()
    return Response(
        csv_text,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=powerwatch_sample_usage.csv"},
    )


@app.route("/api/analyze", methods=["GET", "POST"])
def analyze():
    """Analyze either uploaded CSV data or the default sample dataset."""
    try:
        tariff_raw = (
            request.form.get("tariff")
            or request.args.get("tariff")
            or "7.5"
        )
        tariff = float(tariff_raw)
        if tariff <= 0 or tariff > 100:
            return jsonify({"error": "Tariff rate must be between 0.01 and 100."}), 400
    except ValueError:
        return jsonify({"error": "Invalid tariff rate provided."}), 400

    csv_text = None
    if request.method == "POST":
        if "file" in request.files and request.files["file"].filename:
            uploaded = request.files["file"]
            try:
                csv_text = uploaded.read().decode("utf-8-sig")
            except UnicodeDecodeError:
                return jsonify({"error": "CSV file must be UTF-8 encoded text."}), 400
        elif request.is_json and request.json and "csv" in request.json:
            csv_text = str(request.json["csv"])

    if not csv_text:
        csv_text = load_sample_csv()

    try:
        readings = parse_csv_rows(csv_text)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    result = analyze_readings(readings, tariff)
    return jsonify(result)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=True)
