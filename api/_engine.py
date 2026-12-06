import csv
import io
import math
import random
import statistics
from collections import defaultdict
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
BASE_DIR = API_DIR.parent

CO2_KG_PER_KWH = 0.82

TIME_SLOTS = (
    (0, 5, "Night", "00:00 - 05:59"),
    (6, 11, "Morning", "06:00 - 11:59"),
    (12, 17, "Afternoon", "12:00 - 17:59"),
    (18, 23, "Evening", "18:00 - 23:59"),
)

SCENARIO_HEAVY_WEEK = """date,hour,units,note
2026-12-01,00:00,2.2,Night baseline
2026-12-01,02:00,2.1,Night baseline
2026-12-01,06:00,3.6,Morning geyser
2026-12-01,08:00,4.1,Morning kitchen
2026-12-01,12:00,4.5,Afternoon AC
2026-12-01,15:00,4.8,Afternoon AC
2026-12-01,19:00,5.6,Evening peak
2026-12-01,21:00,5.2,Evening load
2026-12-02,00:00,2.3,Night baseline
2026-12-02,02:00,6.4,Night AC fault / left on
2026-12-02,06:00,3.8,Morning geyser
2026-12-02,08:00,4.2,Morning kitchen
2026-12-02,12:00,4.7,Afternoon AC
2026-12-02,15:00,8.2,Extreme afternoon spike
2026-12-02,19:00,5.8,Evening peak
2026-12-02,21:00,5.4,Evening load
2026-12-03,00:00,2.2,Night baseline
2026-12-03,02:00,2.1,Night baseline
2026-12-03,06:00,3.9,Morning geyser
2026-12-03,08:00,4.3,Morning kitchen
2026-12-03,12:00,4.9,Afternoon AC
2026-12-03,15:00,5.0,Afternoon AC
2026-12-03,19:00,6.0,Evening peak
2026-12-03,21:00,5.5,Evening load
2026-12-04,00:00,2.4,Night baseline
2026-12-04,02:00,5.9,Night heater spike
2026-12-04,06:00,4.0,Morning geyser
2026-12-04,08:00,4.4,Morning kitchen
2026-12-04,12:00,5.1,Afternoon AC
2026-12-04,15:00,5.2,Afternoon AC
2026-12-04,19:00,6.1,Evening peak
2026-12-04,21:00,5.6,Evening load
2026-12-05,00:00,2.3,Night baseline
2026-12-05,02:00,2.2,Night baseline
2026-12-05,06:00,4.1,Morning geyser
2026-12-05,08:00,4.5,Morning kitchen
2026-12-05,12:00,5.2,Afternoon AC
2026-12-05,15:00,5.3,Afternoon AC
2026-12-05,19:00,6.2,Evening peak
2026-12-05,21:00,5.8,Evening load
"""

SCENARIO_EFFICIENT_HOME = """date,hour,units,note
2026-12-01,00:00,1.1,Standby only
2026-12-01,02:00,1.0,Standby only
2026-12-01,04:00,1.0,Standby only
2026-12-01,07:00,2.4,Morning routine
2026-12-01,10:00,1.8,Daytime load
2026-12-01,14:00,2.1,Afternoon fans
2026-12-01,18:00,2.8,Evening lighting
2026-12-01,20:00,3.1,Evening TV & kitchen
2026-12-01,22:00,1.6,Night wind-down
2026-12-02,00:00,1.0,Standby only
2026-12-02,02:00,1.1,Standby only
2026-12-02,04:00,1.0,Standby only
2026-12-02,07:00,2.3,Morning routine
2026-12-02,10:00,1.7,Daytime load
2026-12-02,14:00,2.0,Afternoon fans
2026-12-02,18:00,2.7,Evening lighting
2026-12-02,20:00,2.9,Evening TV & kitchen
2026-12-02,22:00,1.5,Night wind-down
2026-12-03,00:00,1.0,Standby only
2026-12-03,02:00,1.0,Standby only
2026-12-03,04:00,1.0,Standby only
2026-12-03,07:00,2.2,Morning routine
2026-12-03,10:00,1.6,Daytime load
2026-12-03,14:00,1.9,Afternoon fans
2026-12-03,18:00,2.6,Evening lighting
2026-12-03,20:00,2.8,Evening TV & kitchen
2026-12-03,22:00,1.4,Night wind-down
"""

FALLBACK_SAMPLE_CSV = """date,hour,units,note
2026-12-01,00:00,2.1,Night baseline
2026-12-01,02:00,2.0,Night baseline
2026-12-01,08:00,3.5,Morning appliances
2026-12-01,14:00,2.8,Afternoon load
2026-12-01,20:00,5.1,Evening peak
2026-12-02,00:00,2.0,Night baseline
2026-12-02,02:00,1.9,Night baseline
2026-12-02,14:00,5.6,Possible iron/AC left running
2026-12-02,20:00,5.0,Evening peak
2026-12-03,00:00,2.0,Night baseline
2026-12-03,02:00,6.0,Night-time anomaly spike
2026-12-03,03:00,2.1,Night baseline
2026-12-03,20:00,5.2,Evening peak
"""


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
    for start, end, label, _ in TIME_SLOTS:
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


def _avg_path_length(n: int) -> float:
    """Average path length of unsuccessful search in a BST (Isolation Forest c(n))."""
    if n <= 1:
        return 0.0
    if n == 2:
        return 1.0
    return 2.0 * (math.log(n - 1) + 0.5772156649) - (2.0 * (n - 1) / n)


def _build_isolation_tree(
    rows: list[tuple[float, ...]],
    rng: random.Random,
    depth: int,
    max_depth: int,
) -> dict:
    """Recursively build one random isolation tree."""
    n = len(rows)
    if depth >= max_depth or n <= 1:
        return {"leaf": True, "size": n}

    num_dims = len(rows[0])
    dims = list(range(num_dims))
    rng.shuffle(dims)

    for dim in dims:
        col = [r[dim] for r in rows]
        lo, hi = min(col), max(col)
        if hi > lo:
            split = rng.uniform(lo, hi)
            left = [r for r in rows if r[dim] < split]
            right = [r for r in rows if r[dim] >= split]
            if left and right:
                return {
                    "leaf": False,
                    "dim": dim,
                    "split": split,
                    "left": _build_isolation_tree(left, rng, depth + 1, max_depth),
                    "right": _build_isolation_tree(right, rng, depth + 1, max_depth),
                }

    return {"leaf": True, "size": n}


def _tree_path_length(point: tuple[float, ...], node: dict, depth: int = 0) -> float:
    """Compute path length h(x) of a single point inside an isolation tree."""
    if node["leaf"]:
        return depth + _avg_path_length(node["size"])
    if point[node["dim"]] < node["split"]:
        return _tree_path_length(point, node["left"], depth + 1)
    return _tree_path_length(point, node["right"], depth + 1)


def score_isolation_forest(
    features: list[tuple[float, ...]],
    n_trees: int = 64,
    seed: int = 42,
) -> list[float]:
    """Pure-Python Isolation Forest anomaly score s(x, n) in [0, 1]."""
    n = len(features)
    if n < 4:
        return [0.5 for _ in features]

    rng = random.Random(seed)
    sample_size = min(n, 256)
    max_depth = max(1, math.ceil(math.log2(sample_size)))
    c_n = _avg_path_length(sample_size)
    if c_n <= 0:
        return [0.5 for _ in features]

    trees = []
    for _ in range(n_trees):
        sample = rng.sample(features, sample_size) if n > sample_size else list(features)
        trees.append(_build_isolation_tree(sample, rng, 0, max_depth))

    scores = []
    for pt in features:
        avg_h = sum(_tree_path_length(pt, tree) for tree in trees) / n_trees
        score = 2.0 ** (-avg_h / c_n)
        scores.append(round(score, 3))
    return scores


def build_predictor(daily_totals: list[tuple[str, float]], avg_daily: float) -> dict:
    """Predict next-day, 7-day, and 30-day usage using OLS linear regression with backtest metrics."""
    n = len(daily_totals)
    if n == 0:
        return {
            "next_day_kwh": 0.0,
            "next_7_days_kwh": 0.0,
            "next_30_days_kwh": 0.0,
            "daily_slope_kwh": 0.0,
            "mae_kwh": 0.0,
            "r2_score": 0.0,
            "trend_label": "Insufficient data",
            "historical_fit": [],
            "forecast_series": [],
        }

    if n == 1:
        day_lbl, raw_val = daily_totals[0]
        val = round(raw_val, 2)
        return {
            "next_day_kwh": val,
            "next_7_days_kwh": round(val * 7, 1),
            "next_30_days_kwh": round(val * 30, 1),
            "daily_slope_kwh": 0.0,
            "mae_kwh": 0.0,
            "r2_score": 1.0,
            "trend_label": "Baseline (single day)",
            "historical_fit": [{"date": day_lbl, "actual": val, "predicted": val}],
            "forecast_series": [{"day": f"Day +{i}", "units": val} for i in range(1, 8)],
        }

    xs = list(range(n))
    ys = [total for _, total in daily_totals]
    x_mean = statistics.mean(xs)
    y_mean = statistics.mean(ys)

    denom = sum((x - x_mean) ** 2 for x in xs)
    slope = sum((x - x_mean) * (y - y_mean) for x, y in zip(xs, ys)) / denom if denom else 0.0
    intercept = y_mean - slope * x_mean

    historical_fit = []
    abs_errors = []
    ss_res = 0.0
    ss_tot = sum((y - y_mean) ** 2 for y in ys)
    for idx, (day_lbl, actual) in enumerate(daily_totals):
        fitted = max(0.0, slope * idx + intercept)
        abs_errors.append(abs(actual - fitted))
        ss_res += (actual - fitted) ** 2
        historical_fit.append(
            {
                "date": day_lbl,
                "actual": round(actual, 2),
                "predicted": round(fitted, 2),
            }
        )

    mae_kwh = round(statistics.mean(abs_errors), 2) if abs_errors else 0.0
    r2_score = round(max(0.0, 1.0 - (ss_res / ss_tot)), 2) if ss_tot > 0 else 1.0

    forecast_series = []
    for step in range(7):
        idx = n + step
        pred = max(avg_daily * 0.5, slope * idx + intercept)
        forecast_series.append({"day": f"Day +{step + 1}", "units": round(pred, 2)})

    next_day = forecast_series[0]["units"]
    next_7 = round(sum(item["units"] for item in forecast_series), 1)
    next_30 = max(round(avg_daily * 20, 1), round(avg_daily * 30 + slope * 15, 1))

    if slope > 1.0:
        trend_label = f"Rising (+{slope:.2f} kWh/day)"
    elif slope < -1.0:
        trend_label = f"Improving ({slope:.2f} kWh/day)"
    else:
        trend_label = "Stable trend"

    return {
        "next_day_kwh": next_day,
        "next_7_days_kwh": next_7,
        "next_30_days_kwh": next_30,
        "daily_slope_kwh": round(slope, 2),
        "mae_kwh": mae_kwh,
        "r2_score": r2_score,
        "trend_label": trend_label,
        "historical_fit": historical_fit,
        "forecast_series": forecast_series,
    }


def diagnose_anomaly(row: dict) -> dict:
    """Energy Detective: classify suspect root cause and severity for a flagged spike."""
    slot = row["slot"]
    ratio = row["ratio"]
    excess = row["excess_units"]

    if ratio >= 2.5 or row.get("isolation_score", 0.0) >= 0.72:
        severity = "Critical"
    elif ratio >= 2.0:
        severity = "High"
    else:
        severity = "Moderate"

    if slot == "Night":
        suspect = "Unattended Night Heavy Load / Potential Circuit Fault"
        action = "Check geyser, AC, pump, or faulty appliance wiring left active overnight."
    elif slot == "Morning":
        suspect = "Simultaneous Morning Heating Peak"
        action = "Stagger electric geyser, kettle, and iron usage across separate hours."
    elif slot == "Afternoon":
        suspect = "High-Draw Daytime Appliance Left Running"
        action = "Verify air conditioner thermostat, clothes iron, or motor load."
    else:
        suspect = "Evening Peak Load Overlap"
        action = "Defer washing machine or heavy loads past 22:00 to flatten peak demand."

    return {
        **row,
        "severity": severity,
        "suspect": suspect,
        "detective_action": action,
        "excess_units": round(excess, 2),
    }


def fingerprint_appliances(detective_items: list[dict]) -> list[dict]:
    """Infer likely household appliance signatures behind unusual consumption spikes."""
    fingerprints = []
    for item in detective_items:
        slot = item["slot"]
        units = item["units"]
        if slot == "Night":
            if units >= 5.0:
                signature = "Water Geyser (2.0 kW) + AC (1.5 kW) or Circuit Fault"
            else:
                signature = "Overnight AC / Submersible Pump Left Running"
        elif slot == "Morning":
            signature = "Water Geyser (2.0 kW) + Kitchen Kettle / Induction"
        elif slot == "Afternoon":
            signature = "Air Conditioner (1.5 kW) + Clothes Iron (1.2 kW)"
        else:
            signature = "Evening Peak Overlap (AC + Washing Machine + Lighting)"

        fingerprints.append(
            {
                "timestamp": f"{item['date']} {item['hour']}",
                "slot": slot,
                "signature": signature,
                "observed_kwh": item["units"],
                "baseline_kwh": item["baseline"],
                "excess_kwh": item["excess_units"],
                "ratio": item["ratio"],
                "confidence_pct": item["confidence_pct"],
            }
        )
    return fingerprints


def build_challenges(
    daily_totals: list[tuple[str, float]],
    enriched: list[dict],
    detective_items: list[dict],
    avg_daily_units: float,
    safe_daily_kwh: float,
    excess_units_total: float,
    tariff: float,
) -> dict:
    """Compute weekly/period comparison and measurable energy-saving challenge targets."""
    if len(daily_totals) >= 2:
        mid = len(daily_totals) // 2
        early_avg = statistics.mean(v for _, v in daily_totals[:mid])
        recent_avg = statistics.mean(v for _, v in daily_totals[mid:])
        period_delta_pct = round(((recent_avg - early_avg) / early_avg) * 100, 1) if early_avg > 0 else 0.0
    else:
        early_avg = avg_daily_units
        recent_avg = avg_daily_units
        period_delta_pct = 0.0

    night_vals = [r["units"] for r in enriched if r["slot"] == "Night"]
    night_avg = round(statistics.mean(night_vals), 2) if night_vals else 0.0
    critical_spikes = sum(1 for d in detective_items if d["severity"] == "Critical")

    targets = [
        {
            "id": "night-control",
            "title": "Night Baseline Discipline (<= 2.5 kWh avg)",
            "current": f"{night_avg:.2f} kWh/hr",
            "target": "<= 2.50 kWh/hr",
            "progress_pct": int(round(max(10.0, min(100.0, (2.5 / max(0.5, night_avg)) * 100)))),
            "passed": night_avg <= 2.5,
        },
        {
            "id": "zero-critical",
            "title": "Zero Critical Fault Spikes (>= 2.5x)",
            "current": f"{critical_spikes} critical",
            "target": "0 spikes",
            "progress_pct": 100 if critical_spikes == 0 else max(15, 100 - critical_spikes * 40),
            "passed": critical_spikes == 0,
        },
        {
            "id": "daily-budget-cap",
            "title": "Stay Within Safe Daily Budget Target",
            "current": f"{avg_daily_units:.1f} kWh/day",
            "target": f"<= {safe_daily_kwh:.1f} kWh/day",
            "progress_pct": int(round(max(10.0, min(100.0, (safe_daily_kwh / max(0.5, avg_daily_units)) * 100)))) if safe_daily_kwh > 0 else 0,
            "passed": safe_daily_kwh > 0 and avg_daily_units <= safe_daily_kwh,
        },
    ]

    targets_met = sum(1 for t in targets if t["passed"])
    return {
        "early_period_avg": round(early_avg, 2),
        "recent_period_avg": round(recent_avg, 2),
        "period_delta_pct": period_delta_pct,
        "potential_kwh_saved": round(excess_units_total, 2),
        "potential_rs_saved": round(excess_units_total * tariff, 2),
        "targets_met": targets_met,
        "targets_total": len(targets),
        "targets": targets,
    }


def estimate_appliance_usage(enriched: list[dict], total_units: float) -> list[dict]:
    """Appliance Usage Intelligence: decompose total energy into load categories."""
    if total_units <= 0:
        return []

    night_normals = [r["units"] for r in enriched if r["slot"] == "Night" and r["status"] == "Normal"]
    standby_rate = min(night_normals) if night_normals else 1.5

    standby_kwh = 0.0
    heating_kwh = 0.0
    cooling_kwh = 0.0
    lighting_kwh = 0.0
    waste_kwh = 0.0

    for r in enriched:
        excess = r["excess_units"]
        waste_kwh += excess
        normal_part = max(0.0, r["units"] - excess)
        base = min(normal_part, standby_rate)
        active = max(0.0, normal_part - base)
        standby_kwh += base

        if r["slot"] == "Morning":
            heating_kwh += active * 0.75
            lighting_kwh += active * 0.25
        elif r["slot"] == "Afternoon":
            cooling_kwh += active * 0.80
            lighting_kwh += active * 0.20
        elif r["slot"] == "Evening":
            lighting_kwh += active * 0.50
            cooling_kwh += active * 0.30
            heating_kwh += active * 0.20
        else:
            cooling_kwh += active * 0.50
            lighting_kwh += active * 0.50

    categories = [
        ("Base & Standby Load", standby_kwh, "Fridge, router, idle electronics"),
        ("Cooling & Daytime Appliances", cooling_kwh, "AC, fans, daytime motor loads"),
        ("Water Heating & Kitchen", heating_kwh, "Geyser, induction, kettle, iron"),
        ("Lighting & Evening Media", lighting_kwh, "Lights, TV, computers, chargers"),
        ("Anomalous Excess / Waste", waste_kwh, "Spikes above normal time-slot baseline"),
    ]

    return [
        {
            "category": name,
            "units": round(kwh, 2),
            "share_pct": round((kwh / total_units) * 100, 1),
            "examples": desc,
        }
        for name, kwh, desc in categories
    ]


def compute_efficiency_score(
    enriched: list[dict],
    anomalies: list[dict],
    total_units: float,
    excess_units_total: float,
) -> dict:
    """Calculate a transparent 0-100 Energy Efficiency Score with factor penalties."""
    n = max(1, len(enriched))
    anomaly_rate = len(anomalies) / n
    waste_share = (excess_units_total / total_units) if total_units > 0 else 0.0

    night_total = sum(r["units"] for r in enriched if r["slot"] == "Night")
    night_share = (night_total / total_units) if total_units > 0 else 0.0

    avg_hourly = total_units / n
    peak_hourly = max((r["units"] for r in enriched), default=0.0)
    peak_ratio = (peak_hourly / avg_hourly) if avg_hourly > 0 else 1.0

    anomaly_penalty = min(35.0, anomaly_rate * 280.0 + waste_share * 140.0)
    night_penalty = max(0.0, (night_share - 0.18) * 65.0)
    peak_penalty = max(0.0, (peak_ratio - 1.5) * 12.0)

    score = int(round(max(15.0, min(100.0, 100.0 - anomaly_penalty - night_penalty - peak_penalty))))

    if score >= 90:
        grade, status = "A+", "Excellent"
    elif score >= 80:
        grade, status = "A", "Good"
    elif score >= 68:
        grade, status = "B", "Moderate"
    elif score >= 55:
        grade, status = "C", "Needs Attention"
    else:
        grade, status = "D", "High Wastage"

    return {
        "score": score,
        "grade": grade,
        "status": status,
        "factors": [
            {
                "label": "Spike & Waste Control",
                "penalty": round(anomaly_penalty, 1),
                "detail": f"{len(anomalies)} spike(s) accounting for {waste_share * 100:.1f}% of logged energy",
            },
            {
                "label": "Night Baseline Discipline",
                "penalty": round(night_penalty, 1),
                "detail": f"Night hours represent {night_share * 100:.1f}% of total usage",
            },
            {
                "label": "Peak Load Balance",
                "penalty": round(peak_penalty, 1),
                "detail": f"Peak-to-average ratio is {peak_ratio:.2f}x",
            },
        ],
    }


def build_advisor_actions(
    detective_items: list[dict],
    peak_hour: str,
    peak_hour_avg: float,
    monthly_waste_cost: float,
    monthly_bill: float,
    tariff: float,
    standby_share_pct: float,
) -> list[dict]:
    """AI Energy Advisor: ranked action cards with Rs. savings impact."""
    actions = []
    if detective_items:
        top = detective_items[0]
        actions.append(
            {
                "priority": "High",
                "category": "Anomaly Mitigation",
                "title": f"Resolve {top['slot']} Spike ({top['date']} {top['hour']})",
                "description": (
                    f"Usage hit {top['units']:.1f} kWh vs {top['baseline']:.1f} kWh baseline "
                    f"({top['ratio']:.1f}x). {top['detective_action']}"
                ),
                "estimated_monthly_savings": round(monthly_waste_cost, 0),
            }
        )

    actions.append(
        {
            "priority": "Medium",
            "category": "Peak Shifting",
            "title": f"Flatten Peak Demand Around {peak_hour}",
            "description": (
                f"Average draw peaks at {peak_hour_avg:.2f} kWh/hr. Staggering geysers, irons, "
                "or washing cycles away from this window improves load efficiency."
            ),
            "estimated_monthly_savings": round(monthly_bill * 0.07, 0),
        }
    )

    actions.append(
        {
            "priority": "Medium",
            "category": "Standby Power",
            "title": "Eliminate Overnight Phantom Draw",
            "description": (
                f"Base/standby load accounts for ~{standby_share_pct:.1f}% of consumption. "
                "Use smart power strips for entertainment units and chargers at night."
            ),
            "estimated_monthly_savings": round(monthly_bill * min(0.10, (standby_share_pct / 100.0) * 0.25), 0),
        }
    )

    actions.append(
        {
            "priority": "Low",
            "category": "Tariff Awareness",
            "title": f"Track Slab Thresholds at Rs. {tariff:.2f}/kWh",
            "description": (
                "Keep monthly units below higher utility tariff slabs by reviewing the "
                "SmartBill budget tracker weekly."
            ),
            "estimated_monthly_savings": round(monthly_bill * 0.03, 0),
        }
    )
    return actions


def analyze_readings(
    readings: list[dict],
    tariff: float,
    budget: float,
    alert_ratio: float = 1.8,
    night_limit: float = 3.5,
    emission_factor: float = CO2_KG_PER_KWH,
    date_bounds: dict | None = None,
) -> dict:
    """Compute baselines, Isolation Forest + Z-score anomalies, predictions, carbon, budget, and score."""
    slot_groups: dict[str, list[float]] = defaultdict(list)
    hour_groups: dict[str, list[float]] = defaultdict(list)
    daily_map: dict[str, float] = defaultdict(float)

    for r in readings:
        slot_groups[r["slot"]].append(r["units"])
        hour_groups[r["hour"]].append(r["units"])
        daily_map[r["date"]] += r["units"]

    slot_stats: dict[str, tuple[float, float]] = {}
    for slot, values in slot_groups.items():
        med = statistics.median(values)
        deviations = [abs(v - med) for v in values]
        mad = statistics.median(deviations) if deviations else 0.0
        robust_std = max(1.4826 * mad, 0.25)
        slot_stats[slot] = (med, robust_std)

    pre_features = []
    pre_meta = []
    for r in readings:
        baseline, robust_std = slot_stats[r["slot"]]
        ratio = r["units"] / baseline if baseline > 0 else 1.0
        z_score = (r["units"] - baseline) / robust_std
        diff = r["units"] - baseline
        pre_features.append((r["units"], ratio, z_score, diff))
        pre_meta.append((baseline, ratio, z_score, diff))

    iso_scores = score_isolation_forest(pre_features, n_trees=64, seed=42)

    enriched = []
    anomalies = []
    slot_anomalies: dict[str, int] = defaultdict(int)
    excess_units_total = 0.0

    for r, (baseline, ratio, z_score, diff), iso_score in zip(readings, pre_meta, iso_scores):
        night_breach = r["slot"] == "Night" and r["units"] >= night_limit
        ratio_breach = ratio >= alert_ratio and diff >= 0.8
        z_breach = z_score >= 3.0 and diff >= 1.0
        iso_breach = iso_score >= 0.62 and ratio >= 1.5 and diff >= 0.8
        is_anomaly = ratio_breach or z_breach or night_breach or iso_breach

        triggers = []
        if iso_breach or iso_score >= 0.58:
            triggers.append("Isolation Forest")
        if ratio_breach or z_breach:
            triggers.append("Robust Z-Score")
        if night_breach:
            triggers.append("Night Limit")
        detection_method = " + ".join(triggers) if triggers else "Normal Baseline"

        # Transparent 0-99% confidence derived from Isolation score + Z-score + ratio
        conf_raw = (iso_score * 55.0) + min(25.0, max(0.0, z_score) * 4.0) + min(20.0, max(0.0, ratio - 1.0) * 10.0)
        confidence_pct = int(round(max(5.0, min(99.0, conf_raw))))

        excess = max(0.0, diff) if is_anomaly else 0.0
        excess_units_total += excess

        row = {
            "date": r["date"],
            "hour": r["hour"],
            "hour_int": r["hour_int"],
            "slot": r["slot"],
            "units": round(r["units"], 2),
            "baseline": round(baseline, 2),
            "ratio": round(ratio, 2),
            "z_score": round(z_score, 2),
            "isolation_score": iso_score,
            "confidence_pct": confidence_pct,
            "detection_method": detection_method,
            "excess_units": round(excess, 2),
            "status": "Anomaly" if is_anomaly else "Normal",
            "note": r["note"],
        }
        enriched.append(row)
        if is_anomaly:
            anomalies.append(row)
            slot_anomalies[r["slot"]] += 1

    anomalies.sort(key=lambda item: (item["ratio"], item["isolation_score"], item["units"]), reverse=True)
    detective_items = [diagnose_anomaly(a) for a in anomalies]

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
    max_reading = max(enriched, key=lambda item: item["units"])
    last_reading = enriched[-1]
    peak_day_entry = max(daily_totals, key=lambda item: item[1])

    predictor = build_predictor(daily_totals, avg_daily_units)
    appliances = estimate_appliance_usage(enriched, total_units)
    efficiency = compute_efficiency_score(enriched, anomalies, total_units, excess_units_total)
    fingerprints = fingerprint_appliances(detective_items)

    logged_co2_kg = round(total_units * emission_factor, 2)
    monthly_co2_kg = round(projected_monthly_units * emission_factor, 1)
    avoidable_monthly_co2_kg = round(avg_daily_waste * 30 * emission_factor, 1)
    trees_needed_monthly = round(monthly_co2_kg / 1.75, 1)

    budget_used_pct = round((estimated_monthly_bill / budget) * 100, 1) if budget > 0 else 0.0
    budget_variance = round(budget - estimated_monthly_bill, 2)
    safe_daily_kwh = round((budget / 30.0) / tariff, 2) if tariff > 0 else 0.0
    challenges = build_challenges(
        daily_totals,
        enriched,
        detective_items,
        avg_daily_units,
        safe_daily_kwh,
        excess_units_total,
        tariff,
    )

    heatmap_dates = [d for d, _ in daily_totals]
    heatmap_lookup = {(r["date"], r["hour_int"]): r for r in enriched}
    heatmap_rows = []
    for d in heatmap_dates:
        cells = []
        for hr in range(24):
            item = heatmap_lookup.get((d, hr))
            cells.append(
                {
                    "hour": f"{hr:02d}:00",
                    "slot": item["slot"] if item else get_time_slot(hr),
                    "units": item["units"] if item else None,
                    "baseline": item["baseline"] if item else None,
                    "z_score": item["z_score"] if item else None,
                    "isolation_score": item["isolation_score"] if item else None,
                    "confidence_pct": item["confidence_pct"] if item else None,
                    "status": item["status"] if item else "Missing",
                    "ratio": item["ratio"] if item else 0,
                    "note": item["note"] if item else "",
                }
            )
        heatmap_rows.append({"date": d, "cells": cells})

    slot_summary = []
    for _, _, slot_name, window in TIME_SLOTS:
        vals = slot_groups.get(slot_name, [])
        if vals:
            baseline_val = slot_stats[slot_name][0]
            slot_summary.append(
                {
                    "slot": slot_name,
                    "window": window,
                    "count": len(vals),
                    "total_units": round(sum(vals), 2),
                    "avg_units": round(statistics.mean(vals), 2),
                    "baseline": round(baseline_val, 2),
                    "max_units": round(max(vals), 2),
                    "anomaly_count": slot_anomalies.get(slot_name, 0),
                }
            )

    primary_alert = None
    if detective_items:
        top = detective_items[0]
        primary_alert = {
            "date": top["date"],
            "hour": top["hour"],
            "slot": top["slot"],
            "units": top["units"],
            "baseline": top["baseline"],
            "ratio": top["ratio"],
            "isolation_score": top["isolation_score"],
            "confidence_pct": top["confidence_pct"],
            "detection_method": top["detection_method"],
            "suspect": top["suspect"],
            "message": (
                "Possible explanation: Unusual appliance usage or a potential electrical fault. "
                "Further inspection is required."
            ),
        }

    standby_share = appliances[0]["share_pct"] if appliances else 25.0
    advisor_actions = build_advisor_actions(
        detective_items,
        peak_hour,
        peak_hour_avg,
        estimated_monthly_waste_cost,
        estimated_monthly_bill,
        tariff,
        standby_share,
    )

    # Structured Smart Alert Center feed (spike alerts + budget overrun alert)
    smart_alerts = []
    for item in detective_items:
        smart_alerts.append(
            {
                "id": f"spike-{item['date']}-{item['hour']}",
                "category": "Usage Spike",
                "severity": item["severity"],
                "title": f"Unusual {item['slot']} Usage ({item['units']:.1f} units)",
                "timestamp": f"{item['date']} {item['hour']}",
                "metric_summary": f"{item['units']:.2f} kWh vs {item['baseline']:.2f} kWh baseline ({item['ratio']:.1f}x | {item['confidence_pct']}% conf.)",
            "isolation_score": item["isolation_score"],
            "confidence_pct": item["confidence_pct"],
            "detection_method": item["detection_method"],
                "suspect": item["suspect"],
                "action": item["detective_action"],
                "cost_impact": round(item["excess_units"] * tariff, 2),
            }
        )

    if estimated_monthly_bill > budget:
        overrun = round(estimated_monthly_bill - budget, 2)
        smart_alerts.append(
            {
                "id": f"budget-{round(budget)}-{round(tariff, 2)}",
                "category": "Budget Overrun",
                "severity": "High",
                "title": f"Projected Bill Exceeds Budget by Rs. {overrun:,.0f}",
                "timestamp": "30-Day Projection",
                "metric_summary": f"Projected Rs. {estimated_monthly_bill:,.0f} vs Rs. {budget:,.0f} budget ({budget_used_pct:.1f}%)",
                "suspect": "Sustained daily load above safe budget target",
                "action": f"Reduce daily average below {safe_daily_kwh:.1f} kWh/day or resolve active anomalies.",
                "cost_impact": overrun,
            }
        )

    return {
        "summary": {
            "total_readings": len(enriched),
            "days_analyzed": num_days,
            "total_units": total_units,
            "avg_daily_units": avg_daily_units,
            "next_day_forecast": predictor["next_day_kwh"],
            "projected_monthly_units": projected_monthly_units,
            "tariff_per_unit": round(tariff, 2),
            "estimated_monthly_bill": estimated_monthly_bill,
            "anomaly_count": len(anomalies),
            "excess_units_total": round(excess_units_total, 2),
            "estimated_monthly_waste_cost": estimated_monthly_waste_cost,
            "peak_hour": peak_hour,
            "peak_hour_avg": peak_hour_avg,
            "peak_reading_units": max_reading["units"],
            "peak_reading_at": f"{max_reading['date']} {max_reading['hour']}",
            "latest_reading_at": f"{last_reading['date']} {last_reading['hour']}",
            "peak_day": peak_day_entry[0],
            "peak_day_units": peak_day_entry[1],
            "daily_spend_rs": round(avg_daily_units * tariff, 2),
            "current_load_kw": last_reading["units"],
            "model_name": "Isolation Forest (64 trees) + Median/MAD Robust Z-Score",
        },
        "date_bounds": date_bounds or {
            "min_date": daily_totals[0][0],
            "max_date": daily_totals[-1][0],
            "available_dates": [d for d, _ in daily_totals],
            "applied_start": daily_totals[0][0],
            "applied_end": daily_totals[-1][0],
        },
        "primary_alert": primary_alert,
        "smart_alerts": smart_alerts,
        "alert_rules": {
            "alert_ratio": round(alert_ratio, 2),
            "night_limit": round(night_limit, 2),
        },
        "detective": detective_items,
        "fingerprints": fingerprints,
        "challenges": challenges,
        "predictor": predictor,
        "advisor": advisor_actions,
        "appliances": appliances,
        "efficiency": efficiency,
        "carbon": {
            "emission_factor": round(emission_factor, 2),
            "logged_co2_kg": logged_co2_kg,
            "monthly_co2_kg": monthly_co2_kg,
            "avoidable_monthly_co2_kg": avoidable_monthly_co2_kg,
            "trees_needed_monthly": trees_needed_monthly,
        },
        "budget": {
            "monthly_budget": round(budget, 2),
            "estimated_bill": estimated_monthly_bill,
            "used_pct": budget_used_pct,
            "variance": budget_variance,
            "on_track": estimated_monthly_bill <= budget,
            "safe_daily_kwh": safe_daily_kwh,
        },
        "heatmap": {
            "max_units": max((r["units"] for r in enriched), default=1.0),
            "rows": heatmap_rows,
        },
        "slot_summary": slot_summary,
        "daily_totals": [{"date": d, "units": u} for d, u in daily_totals],
        "hourly_averages": [{"hour": h, "units": u} for h, u in hourly_averages],
        "recommendations": [a["title"] + ": " + a["description"] for a in advisor_actions],
        "readings": enriched,
    }


def load_sample_csv(scenario: str = "night_spike", seed: int = 0) -> str:
    """Return CSV data for the selected demo scenario, optionally applying live meter variation."""
    if scenario == "heavy_week":
        base_csv = SCENARIO_HEAVY_WEEK
    elif scenario == "efficient_home":
        base_csv = SCENARIO_EFFICIENT_HOME
    else:
        base_csv = FALLBACK_SAMPLE_CSV
        for path in (API_DIR / "sample_usage.csv", BASE_DIR / "data" / "sample_usage.csv"):
            if path.is_file():
                base_csv = path.read_text(encoding="utf-8")
                break

    if seed <= 0:
        return base_csv

    rng = random.Random(seed)
    rows = parse_csv_rows(base_csv)
    scale = rng.uniform(0.82, 1.25)

    # Pick 1 to 3 hours to inject fresh realistic spikes (unless efficient_home has 0..1)
    max_spikes = 1 if scenario == "efficient_home" else rng.randint(1, 3)
    spike_indices = set(rng.sample(range(len(rows)), k=min(max_spikes, len(rows))))

    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["date", "hour", "units", "note"])

    for idx, r in enumerate(rows):
        jitter = rng.uniform(0.85, 1.18)
        new_units = round(max(0.4, r["units"] * scale * jitter), 2)
        note = r["note"]
        if idx in spike_indices and scenario != "efficient_home":
            mult = rng.uniform(2.3, 3.4)
            new_units = round(max(5.2, r["units"] * mult), 2)
            note = f"Simulated {r['slot'].lower()} surge"
        writer.writerow([r["date"], r["hour"], new_units, note])

    return out.getvalue()


def handle_analyze_request(req):
    """Shared request handler for Flask analyze endpoints."""
    try:
        tariff_raw = req.form.get("tariff") or req.args.get("tariff") or "7.5"
        tariff = float(tariff_raw)
        if tariff <= 0 or tariff > 100:
            return {"error": "Tariff rate must be between 0.01 and 100."}, 400
    except ValueError:
        return {"error": "Invalid tariff rate provided."}, 400

    try:
        budget_raw = req.form.get("budget") or req.args.get("budget") or "15000"
        budget = float(budget_raw)
        if budget <= 0:
            return {"error": "Monthly budget must be greater than 0."}, 400
    except ValueError:
        return {"error": "Invalid monthly budget provided."}, 400

    try:
        seed = int(req.form.get("seed") or req.args.get("seed") or "0")
    except ValueError:
        seed = 0

    try:
        alert_ratio = float(req.form.get("alert_ratio") or req.args.get("alert_ratio") or "1.8")
        alert_ratio = max(1.2, min(4.0, alert_ratio))
    except ValueError:
        alert_ratio = 1.8

    try:
        night_limit = float(req.form.get("night_limit") or req.args.get("night_limit") or "3.5")
        night_limit = max(1.0, min(20.0, night_limit))
    except ValueError:
        night_limit = 3.5

    try:
        emission_factor = float(req.form.get("emission_factor") or req.args.get("emission_factor") or str(CO2_KG_PER_KWH))
        emission_factor = max(0.05, min(2.0, emission_factor))
    except ValueError:
        emission_factor = CO2_KG_PER_KWH

    scenario = (req.form.get("scenario") or req.args.get("scenario") or "night_spike").strip()

    csv_text = None
    if req.method == "POST":
        if "file" in req.files and req.files["file"].filename:
            uploaded = req.files["file"]
            try:
                csv_text = uploaded.read().decode("utf-8-sig")
            except UnicodeDecodeError:
                return {"error": "CSV file must be UTF-8 encoded text."}, 400
        elif req.is_json and req.json and "csv" in req.json:
            csv_text = str(req.json["csv"])

    if not csv_text:
        csv_text = load_sample_csv(scenario, seed=seed)

    start_date = (req.form.get("start_date") or req.args.get("start_date") or "").strip()
    end_date = (req.form.get("end_date") or req.args.get("end_date") or "").strip()

    if req.is_json and req.json:
        if not start_date and "start_date" in req.json:
            start_date = str(req.json.get("start_date") or "").strip()
        if not end_date and "end_date" in req.json:
            end_date = str(req.json.get("end_date") or "").strip()

    try:
        all_readings = parse_csv_rows(csv_text)
    except ValueError as exc:
        return {"error": str(exc)}, 400

    available_dates = sorted({r["date"] for r in all_readings})
    readings = [
        r for r in all_readings
        if (not start_date or r["date"] >= start_date) and (not end_date or r["date"] <= end_date)
    ]
    if not readings:
        return {"error": f"No readings found between {start_date or '...'} and {end_date or '...'}."}, 400

    date_bounds = {
        "min_date": available_dates[0],
        "max_date": available_dates[-1],
        "available_dates": available_dates,
        "applied_start": start_date or available_dates[0],
        "applied_end": end_date or available_dates[-1],
    }

    return analyze_readings(
        readings,
        tariff,
        budget,
        alert_ratio=alert_ratio,
        night_limit=night_limit,
        emission_factor=emission_factor,
        date_bounds=date_bounds,
    ), 200


def evaluate_iot_packet(payload: dict) -> tuple[dict, int]:
    """Evaluate a live ESP32/MQTT smart-meter telemetry packet against baseline thresholds."""
    try:
        device_id = str(payload.get("device_id") or "ESP32-MTR-01").strip()[:40]
        voltage_v = float(payload.get("voltage_v", 230.0))
        current_a = float(payload.get("current_a", 8.7))
        power_factor = float(payload.get("power_factor", 0.95))
        hour_int = int(payload.get("hour_int", 2))
        tariff = float(payload.get("tariff", 7.5))
    except (TypeError, ValueError):
        return {"error": "Invalid numeric telemetry fields in IoT packet."}, 400

    if not (0 <= hour_int <= 23) or voltage_v <= 0 or current_a < 0 or not (0.1 <= power_factor <= 1.0):
        return {"error": "IoT packet values out of physical operating range."}, 400

    if "units_kwh" in payload and payload["units_kwh"] is not None:
        power_kw = round(float(payload["units_kwh"]), 3)
    else:
        power_kw = round((voltage_v * current_a * power_factor) / 1000.0, 3)

    slot = get_time_slot(hour_int)
    default_baseline = 2.0 if slot == "Night" else 3.2
    baseline_kwh = float(payload.get("baseline_kwh") or default_baseline)
    ratio = round(power_kw / baseline_kwh, 2) if baseline_kwh > 0 else 1.0
    is_anomaly = ratio >= 1.8 or (slot == "Night" and power_kw >= 3.5)

    if is_anomaly and slot == "Night":
        suspect = "Unusual overnight heavy load or circuit fault (e.g. geyser/AC left on)"
    elif is_anomaly:
        suspect = f"High {slot.lower()} draw above normal baseline"
    else:
        suspect = "Normal operating load"

    return {
        "device_id": device_id,
        "slot": slot,
        "hour": f"{hour_int:02d}:00",
        "voltage_v": round(voltage_v, 1),
        "current_a": round(current_a, 2),
        "power_factor": round(power_factor, 2),
        "power_kw": power_kw,
        "baseline_kwh": round(baseline_kwh, 2),
        "ratio": ratio,
        "status": "Anomaly" if is_anomaly else "Normal",
        "hourly_cost_rs": round(power_kw * tariff, 2),
        "suspect": suspect,
    }, 200
