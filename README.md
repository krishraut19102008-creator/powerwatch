# PowerWatch — Electricity Consumption & Waste Detector

PowerWatch is a Python web application that tracks hourly electricity consumption, establishes normal usage baselines across different times of day, detects abnormal consumption spikes, estimates monthly electricity bills, and provides practical energy-saving suggestions.

## Features

- **Time-of-Day Baseline & Anomaly Detection:** Computes median baselines for Night, Morning, Afternoon, and Evening periods and flags unusual consumption spikes (for example, `6.0 units` at night vs a `2.0 units` normal baseline = `3.0x` baseline).
- **Monthly Bill & Waste Estimation:** Calculates projected 30-day consumption and estimated monthly cost at an editable electricity rate (Rs./unit).
- **Next-Day Usage Forecast:** Uses linear trend estimation over daily totals to project next-day consumption.
- **Interactive Dashboard & CSV Upload:** Displays hourly and daily charts, filterable reading logs, and supports uploading custom CSV files (`date, hour, units`).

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
