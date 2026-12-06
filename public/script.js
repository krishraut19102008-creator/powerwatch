const form = document.getElementById("analyze-form");
const fileInput = document.getElementById("csv-file");
const tariffInput = document.getElementById("tariff-input");
const submitBtn = document.getElementById("submit-btn");
const sampleBtn = document.getElementById("sample-btn");
const statusMsg = document.getElementById("status-msg");
const filterAnomaliesCheckbox = document.getElementById("filter-anomalies");

const alertSection = document.getElementById("alert-section");
const alertTimestamp = document.getElementById("alert-timestamp");
const alertUnits = document.getElementById("alert-units");
const alertSlotDesc = document.getElementById("alert-slot-desc");
const alertBaseline = document.getElementById("alert-baseline");
const alertRatio = document.getElementById("alert-ratio");
const alertExplanation = document.getElementById("alert-explanation");

const kpiTotalUnits = document.getElementById("kpi-total-units");
const kpiDays = document.getElementById("kpi-days");
const kpiAvgDaily = document.getElementById("kpi-avg-daily");
const kpiForecast = document.getElementById("kpi-forecast");
const kpiMonthlyBill = document.getElementById("kpi-monthly-bill");
const kpiMonthlyUnits = document.getElementById("kpi-monthly-units");
const kpiAnomalies = document.getElementById("kpi-anomalies");
const kpiWasteCost = document.getElementById("kpi-waste-cost");

const recommendationsList = document.getElementById("recommendations-list");
const readingsTbody = document.getElementById("readings-tbody");

let timelineChart = null;
let dailyChart = null;
let lastReadings = [];

function setStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.classList.toggle("error", isError);
}

function renderAlert(alert) {
  if (!alert) {
    alertSection.hidden = true;
    return;
  }
  alertSection.hidden = false;
  alertTimestamp.textContent = `${alert.date} at ${alert.hour}`;
  alertUnits.textContent = `${alert.units.toFixed(1)} units`;
  alertSlotDesc.textContent = `${alert.slot}-time consumption`;
  alertBaseline.textContent = `Normal baseline: ${alert.baseline.toFixed(1)} units`;
  alertRatio.textContent = `${alert.ratio.toFixed(1)}x the normal baseline`;
  alertExplanation.textContent = alert.message;
}

function renderSummary(summary) {
  kpiTotalUnits.textContent = `${summary.total_units.toFixed(1)} kWh`;
  kpiDays.textContent = `${summary.total_readings} readings across ${summary.days_analyzed} day(s)`;

  kpiAvgDaily.textContent = `${summary.avg_daily_units.toFixed(2)} kWh/day`;
  kpiForecast.textContent = `Next-day forecast: ${summary.next_day_forecast.toFixed(2)} kWh`;

  kpiMonthlyBill.textContent = `Rs. ${summary.estimated_monthly_bill.toFixed(0)}`;
  kpiMonthlyUnits.textContent = `~${summary.projected_monthly_units.toFixed(0)} units/mo @ Rs. ${summary.tariff_per_unit.toFixed(2)}`;

  kpiAnomalies.textContent = String(summary.anomaly_count);
  kpiWasteCost.textContent =
    summary.anomaly_count > 0
      ? `Est. avoidable waste: Rs. ${summary.estimated_monthly_waste_cost.toFixed(0)}/mo`
      : "No abnormal wastage flagged";
}

function renderRecommendations(items) {
  recommendationsList.innerHTML = "";
  for (const text of items) {
    const li = document.createElement("li");
    li.textContent = text;
    recommendationsList.appendChild(li);
  }
}

function renderTable(readings) {
  readingsTbody.innerHTML = "";
  const showOnlyAnomalies = filterAnomaliesCheckbox.checked;
  const rows = showOnlyAnomalies
    ? readings.filter((r) => r.status === "Anomaly")
    : readings;

  if (rows.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.textContent = showOnlyAnomalies
      ? "No anomalies detected in this dataset."
      : "No readings available.";
    tr.appendChild(td);
    readingsTbody.appendChild(tr);
    return;
  }

  for (const r of rows) {
    const tr = document.createElement("tr");
    if (r.status === "Anomaly") {
      tr.classList.add("is-anomaly");
    }

    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = r.date;
    tr.appendChild(th);

    const cells = [
      r.hour,
      r.slot,
      r.units.toFixed(2),
      r.baseline.toFixed(2),
      `${r.ratio.toFixed(2)}x`,
    ];

    for (const val of cells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.appendChild(td);
    }

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `badge ${r.status === "Anomaly" ? "badge-anomaly" : "badge-normal"}`;
    badge.textContent = r.status;
    statusTd.appendChild(badge);
    tr.appendChild(statusTd);

    const noteTd = document.createElement("td");
    noteTd.textContent = r.note || "-";
    tr.appendChild(noteTd);

    readingsTbody.appendChild(tr);
  }
}

function renderCharts(data) {
  if (typeof Chart === "undefined") {
    return;
  }

  const labels = data.readings.map((r) => `${r.date.slice(5)} ${r.hour}`);
  const actuals = data.readings.map((r) => r.units);
  const baselines = data.readings.map((r) => r.baseline);
  const pointColors = data.readings.map((r) =>
    r.status === "Anomaly" ? "#cf222e" : "#0969da"
  );
  const pointRadii = data.readings.map((r) =>
    r.status === "Anomaly" ? 5 : 2
  );

  const timelineCtx = document.getElementById("timeline-chart").getContext("2d");
  if (timelineChart) {
    timelineChart.destroy();
  }
  timelineChart = new Chart(timelineCtx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Actual Usage (kWh)",
          data: actuals,
          borderColor: "#0969da",
          backgroundColor: "rgba(9, 105, 218, 0.08)",
          borderWidth: 2,
          pointBackgroundColor: pointColors,
          pointBorderColor: pointColors,
          pointRadius: pointRadii,
          tension: 0.15,
        },
        {
          label: "Slot Baseline (kWh)",
          data: baselines,
          borderColor: "#6e7781",
          borderWidth: 1.5,
          borderDash: [5, 4],
          pointRadius: 0,
          tension: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ticks: { maxTicksLimit: 10 },
        },
        y: {
          beginAtZero: true,
          title: { display: true, text: "Units (kWh)" },
        },
      },
    },
  });

  const dailyLabels = data.daily_totals.map((d) => d.date);
  const dailyValues = data.daily_totals.map((d) => d.units);

  const dailyCtx = document.getElementById("daily-chart").getContext("2d");
  if (dailyChart) {
    dailyChart.destroy();
  }
  dailyChart = new Chart(dailyCtx, {
    type: "bar",
    data: {
      labels: dailyLabels,
      datasets: [
        {
          label: "Daily Total (kWh)",
          data: dailyValues,
          backgroundColor: "#0969da",
          borderRadius: 3,
          maxBarThickness: 54,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: "Total Units (kWh)" },
        },
      },
    },
  });
}

async function runAnalysis(useSampleOnly = false) {
  submitBtn.disabled = true;
  setStatus("Analyzing consumption data...");

  try {
    let response;
    if (useSampleOnly || !fileInput.files.length) {
      const tariff = encodeURIComponent(tariffInput.value || "7.5");
      response = await fetch(`/api/analyze?tariff=${tariff}`);
    } else {
      const formData = new FormData();
      formData.append("file", fileInput.files[0]);
      formData.append("tariff", tariffInput.value || "7.5");
      response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });
    }

    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error || "Failed to analyze dataset.", true);
      return;
    }

    lastReadings = payload.readings;
    renderAlert(payload.primary_alert);
    renderSummary(payload.summary);
    renderRecommendations(payload.recommendations);
    renderTable(lastReadings);
    renderCharts(payload);

    const sourceLabel =
      !useSampleOnly && fileInput.files.length
        ? fileInput.files[0].name
        : "sample_usage.csv";
    setStatus(`Loaded ${payload.summary.total_readings} readings from ${sourceLabel}.`);
  } catch (err) {
    setStatus("Could not reach the Python analysis API.", true);
  } finally {
    submitBtn.disabled = false;
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  runAnalysis(false);
});

sampleBtn.addEventListener("click", () => {
  fileInput.value = "";
  runAnalysis(true);
});

filterAnomaliesCheckbox.addEventListener("change", () => {
  renderTable(lastReadings);
});

window.addEventListener("DOMContentLoaded", () => {
  runAnalysis(true);
});
