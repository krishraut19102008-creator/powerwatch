# PowerWatch — Electricity Consumption & Waste Detector

PowerWatch is a Python web application that tracks hourly electricity consumption, establishes normal usage baselines across different times of day, detects abnormal consumption spikes, estimates monthly electricity bills, and provides practical energy-saving suggestions.

## Features

- **Isolation Forest + Robust Z-Score Anomaly Detection:** Runs a pure-Python 64-tree Isolation Forest alongside Median/MAD Robust Z-Scores across Night, Morning, Afternoon, and Evening periods to flag spikes (e.g., `6.0 units` at night vs `2.0 units` normal baseline = `3.0x` baseline) with confidence percentages.
- **Historical Backtest & Consumption Predictor:** Fits an OLS trend line over daily totals with historical Actual vs. Predicted backtest accuracy (`MAE` and `R²`) and a 7-day forecast.
- **Global Date-Range Filter & Interactive Heatmap:** Filter the entire dashboard by date range and click any cell in the 24-hour heatmap to inspect exact kWh, baseline ratio, and Isolation Forest score.
- **Live Telemetry Q&A & Appliance Simulator:** Query the analyzed dataset directly or simulate custom appliance runtime schedules in Python.
- **Monthly Bill, Carbon & Audit Reports:** Estimates projected 30-day bills, CO₂ impact, and exports downloadable `.html`, `.txt`, `.csv`, and print-ready PDF audit reports.

## Project Structure

```text
Powerwatch/
├── api/
│   └── index.py           # Flask backend API (/api/analyze, /api/sample-csv, /api/health)
├── data/
│   └── sample_usage.csv   # 72-hour sample electricity dataset
├── public/
│   ├── index.html         # Dashboard UI
│   ├── style.css          # Light-theme responsive styles
│   └── script.js          # Frontend data fetching and Chart.js visualizations
├── requirements.txt       # Python dependencies (Flask)
└── vercel.json            # Vercel routing and serverless file configuration
```

## Run Locally

1. Create and activate a virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate   # Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Start the Flask server:
   ```bash
   python3 api/index.py
   ```
4. Open `http://127.0.0.1:5000` in your browser.

## Deploy on Vercel

1. Push this repository to GitHub.
2. Sign in to [vercel.com](https://vercel.com) with GitHub and click **Add New Project**.
3. Import the `powerwatch` repository and click **Deploy**.
4. Vercel automatically serves `public/` as static assets and routes `/api/*` requests to `api/index.py`.
