const VIEW_TITLES = {
  overview: ["Executive Overview", "Executive Energy Overview"],
  anomalies: ["Smart Alert Center", "Smart Alert Center & AI Energy Detective"],
  analytics: ["Predictor & Heatmap", "Smart Predictor, Heatmap & Appliances"],
  advisor: ["AI Advisor & Carbon", "AI Energy Advisor, Score & Carbon"],
  simulator: ["Energy Simulator", "SmartBill, Budget & Appliance Simulator"],
  reports: ["Automated Reports", "Automated Energy Reports & Exports"],
  logs: ["Readings Log", "Meter Readings Audit Log"],
  settings: ["Profile & Settings", "User Profile & Custom Settings"],
};

const APPLIANCE_COLORS = ["#2563eb", "#0d9488", "#4f46e5", "#059669", "#dc2626"];

const sidebar = document.getElementById("sidebar");
const mobileNavBtn = document.getElementById("mobile-nav-btn");
const mobileCloseBtn = document.getElementById("mobile-close-btn");
const navItems = Array.from(document.querySelectorAll(".nav-item"));
const mobNavBtns = Array.from(document.querySelectorAll(".mob-nav-btn"));
const viewSections = Array.from(document.querySelectorAll(".view-section"));
const crumbView = document.getElementById("crumb-view");
const pageHeading = document.getElementById("page-heading");
const navAnomalyBadge = document.getElementById("nav-anomaly-badge");
const mobAnomalyBadge = document.getElementById("mob-anomaly-badge");

const apiDot = document.getElementById("api-dot");
const apiStatusLabel = document.getElementById("api-status-label");
const engineMeta = document.getElementById("engine-meta");
const datasetPill = document.getElementById("dataset-pill");

const form = document.getElementById("analyze-form");
const scenarioSelect = document.getElementById("scenario-select");
const fileInput = document.getElementById("csv-file");
const tariffInput = document.getElementById("tariff-input");
const budgetInput = document.getElementById("budget-input");
const submitBtn = document.getElementById("submit-btn");
const sampleBtn = document.getElementById("sample-btn");
const statusMsg = document.getElementById("status-msg");
const downloadCsvLink = document.getElementById("download-csv-link");

const alertSection = document.getElementById("alert-section");
const alertTimestamp = document.getElementById("alert-timestamp");
const alertUnits = document.getElementById("alert-units");
const alertSlotDesc = document.getElementById("alert-slot-desc");
const alertBaseline = document.getElementById("alert-baseline");
const alertRatio = document.getElementById("alert-ratio");
const alertSuspect = document.getElementById("alert-suspect");
const alertExplanation = document.getElementById("alert-explanation");
const viewAllAnomaliesBtn = document.getElementById("view-all-anomalies-btn");

const kpiScore = document.getElementById("kpi-score");
const kpiScoreMeta = document.getElementById("kpi-score-meta");
const kpiForecastMain = document.getElementById("kpi-forecast-main");
const kpiForecastMeta = document.getElementById("kpi-forecast-meta");
const kpiMonthlyBill = document.getElementById("kpi-monthly-bill");
const kpiBudgetMeta = document.getElementById("kpi-budget-meta");
const kpiAnomaliesCount = document.getElementById("kpi-anomalies-count");
const kpiAnomaliesMeta = document.getElementById("kpi-anomalies-meta");
const eiActualVal = document.getElementById("ei-actual-val");
const eiExpectedVal = document.getElementById("ei-expected-val");
const eiCarbonVal = document.getElementById("ei-carbon-val");
const themeToggleBtn = document.getElementById("theme-toggle-btn");
const themeIconSun = document.getElementById("theme-icon-sun");
const themeIconMoon = document.getElementById("theme-icon-moon");
const themeToggleLabel = document.getElementById("theme-toggle-label");

const applianceBarsOverview = document.getElementById("appliance-bars-overview");
const ovBudgetUsedLabel = document.getElementById("ov-budget-used-label");
const ovBudgetStatusPill = document.getElementById("ov-budget-status-pill");
const ovBudgetBar = document.getElementById("ov-budget-bar");
const ovBudgetDetail = document.getElementById("ov-budget-detail");
const recommendationsList = document.getElementById("recommendations-list");

const anomalyCardsContainer = document.getElementById("anomaly-cards-container");
const alertRulesForm = document.getElementById("alert-rules-form");
const ruleRatioSelect = document.getElementById("rule-ratio");
const ruleNightLimitInput = document.getElementById("rule-night-limit");
const triggerTestAlertBtn = document.getElementById("trigger-test-alert-btn");
const exportAlertsBtn = document.getElementById("export-alerts-btn");
const resetAlertStatesBtn = document.getElementById("reset-alert-states-btn");
const alertFilterButtons = Array.from(document.querySelectorAll("[data-alert-filter]"));
const countAllEl = document.getElementById("count-all");
const countOpenEl = document.getElementById("count-open");
const countAckEl = document.getElementById("count-ack");
const countResEl = document.getElementById("count-res");
const heatmapContainer = document.getElementById("heatmap-container");
const heatmapHoverReadout = document.getElementById("heatmap-hover-readout");
const predictorTrendSub = document.getElementById("predictor-trend-sub");
const predNextDay = document.getElementById("pred-next-day");
const pred7Day = document.getElementById("pred-7-day");
const pred30Day = document.getElementById("pred-30-day");
const slotTbody = document.getElementById("slot-tbody");

const effGradePill = document.getElementById("eff-grade-pill");
const effScoreNum = document.getElementById("eff-score-num");
const effStatusText = document.getElementById("eff-status-text");
const effFactorsList = document.getElementById("eff-factors-list");

const carbonLogged = document.getElementById("carbon-logged");
const carbonMonthly = document.getElementById("carbon-monthly");
const carbonAvoidable = document.getElementById("carbon-avoidable");
const carbonTrees = document.getElementById("carbon-trees");
const advisorCardsContainer = document.getElementById("advisor-cards-container");

const sbBudget = document.getElementById("sb-budget");
const sbBill = document.getElementById("sb-bill");
const sbVariance = document.getElementById("sb-variance");
const sbSafeDaily = document.getElementById("sb-safe-daily");
const sbBudgetBar = document.getElementById("sb-budget-bar");
const sbBudgetNote = document.getElementById("sb-budget-note");

const simTariff = document.getElementById("sim-tariff");
const simTariffVal = document.getElementById("sim-tariff-val");
const simReduction = document.getElementById("sim-reduction");
const simReductionVal = document.getElementById("sim-reduction-val");
const simFixWaste = document.getElementById("sim-fix-waste");
const simCurrentBill = document.getElementById("sim-current-bill");
const simNewBill = document.getElementById("sim-new-bill");
const simMonthlySave = document.getElementById("sim-monthly-save");
const simAnnualSave = document.getElementById("sim-annual-save");

const appAcHours = document.getElementById("app-ac-hours");
const appAcVal = document.getElementById("app-ac-val");
const appGeyserHours = document.getElementById("app-geyser-hours");
const appGeyserVal = document.getElementById("app-geyser-val");
const appWashHours = document.getElementById("app-wash-hours");
const appWashVal = document.getElementById("app-wash-val");
const appLightHours = document.getElementById("app-light-hours");
const appLightVal = document.getElementById("app-light-val");
const appFaultSpike = document.getElementById("app-fault-spike");
const runApplianceSimBtn = document.getElementById("run-appliance-sim-btn");
const appSimDailyPill = document.getElementById("app-sim-daily-pill");
const appSimDailyKwh = document.getElementById("app-sim-daily-kwh");
const appSimMonthlyBill = document.getElementById("app-sim-monthly-bill");
const appSimCo2 = document.getElementById("app-sim-co2");
const appSimDriver = document.getElementById("app-sim-driver");

const reportConfigForm = document.getElementById("report-config-form");
const repFrequency = document.getElementById("rep-frequency");
const repStyle = document.getElementById("rep-style");
const reportLastGen = document.getElementById("report-last-gen");
const reportPreviewBox = document.getElementById("report-preview-box");
const downloadTxtReportBtn = document.getElementById("download-txt-report-btn");
const downloadCsvReportBtn = document.getElementById("download-csv-report-btn");
const printReportBtn = document.getElementById("print-report-btn");

const sidebarAvatar = document.getElementById("sidebar-avatar");
const sidebarUserName = document.getElementById("sidebar-user-name");
const sidebarMeterId = document.getElementById("sidebar-meter-id");
const profileSettingsForm = document.getElementById("profile-settings-form");
const profName = document.getElementById("prof-name");
const profFacility = document.getElementById("prof-facility");
const profMeter = document.getElementById("prof-meter");
const profType = document.getElementById("prof-type");
const profGrid = document.getElementById("prof-grid");
const profTariff = document.getElementById("prof-tariff");
const profBudget = document.getElementById("prof-budget");
const resetProfileBtn = document.getElementById("reset-profile-btn");
const profileSaveMsg = document.getElementById("profile-save-msg");

const readingsTbody = document.getElementById("readings-tbody");
const filterSlotSelect = document.getElementById("filter-slot");
const filterAnomaliesCheckbox = document.getElementById("filter-anomalies");

let timelineChart = null;
let forecastChart = null;
let applianceChart = null;
let hourlyProfileChart = null;
let dailyChart = null;
let latestPayload = null;
let runCounter = 0;
let activeAlertFilter = "all";
let testAlerts = [];
const ALERT_STATE_KEY = "powerwatch_alert_states_v1";
const PROFILE_STORAGE_KEY = "powerwatch_profile_v1";
const REPORT_PREFS_KEY = "powerwatch_report_prefs_v1";
const THEME_STORAGE_KEY = "powerwatch_theme";

function applyTheme(theme) {
  const normalized = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", normalized);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage errors
  }
  const isLight = normalized === "light";
  if (themeToggleBtn) themeToggleBtn.setAttribute("aria-pressed", String(isLight));
  if (themeIconSun) themeIconSun.hidden = isLight;
  if (themeIconMoon) themeIconMoon.hidden = !isLight;
  if (themeToggleLabel) themeToggleLabel.textContent = isLight ? "Dark Mode" : "Light Mode";
  if (latestPayload) {
    renderCharts(latestPayload);
  }
}

const DEFAULT_PROFILE = {
  name: "Krish Raut",
  facility: "ENTC Smart Energy Lab",
  meterId: "MTR-2026-041",
  facilityType: "Independent House",
  emissionFactor: "0.82",
  defaultTariff: "7.50",
  defaultBudget: "15000",
};

function loadProfile() {
  try {
    return { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}") };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage errors
  }
}

function applyProfileToUI(profile) {
  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "PW";

  sidebarAvatar.textContent = initials;
  sidebarUserName.textContent = profile.name;
  sidebarMeterId.textContent = `${profile.meterId} • ${profile.facilityType}`;

  profName.value = profile.name;
  profFacility.value = profile.facility;
  profMeter.value = profile.meterId;
  profType.value = profile.facilityType;
  profGrid.value = profile.emissionFactor;
  profTariff.value = profile.defaultTariff;
  profBudget.value = profile.defaultBudget;
}

function loadAlertStates() {
  try {
    return JSON.parse(localStorage.getItem(ALERT_STATE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAlertStates(states) {
  try {
    localStorage.setItem(ALERT_STATE_KEY, JSON.stringify(states));
  } catch {
    // Ignore storage quota errors
  }
}

function setStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.classList.toggle("error", isError);
}

function setApiState(state, label, meta) {
  apiDot.className = `status-dot ${state}`;
  apiStatusLabel.textContent = label;
  if (meta) engineMeta.textContent = meta;
}

function resizeAllCharts() {
  for (const ch of [timelineChart, forecastChart, applianceChart, hourlyProfileChart, dailyChart]) {
    if (ch) {
      ch.resize();
      ch.update("none");
    }
  }
}

function switchView(viewName) {
  for (const btn of [...navItems, ...mobNavBtns]) {
    const active = btn.dataset.view === viewName;
    if (active) btn.setAttribute("aria-current", "page");
    else btn.removeAttribute("aria-current");
  }
  for (const section of viewSections) {
    section.hidden = section.id !== `view-${viewName}`;
  }
  const [crumb, title] = VIEW_TITLES[viewName] || VIEW_TITLES.overview;
  crumbView.textContent = crumb;
  pageHeading.textContent = title;

  if (sidebar.classList.contains("is-open")) {
    sidebar.classList.remove("is-open");
    mobileNavBtn.setAttribute("aria-expanded", "false");
  }

  requestAnimationFrame(resizeAllCharts);
}

function renderAlert(alert) {
  if (!alert) {
    alertSection.hidden = true;
    return;
  }
  alertSection.hidden = false;
  alertTimestamp.textContent = `${alert.date} • ${alert.hour} (${alert.slot})`;
  alertUnits.textContent = `${alert.units.toFixed(1)} units`;
  alertSlotDesc.textContent = `${alert.slot}-time consumption`;
  alertBaseline.textContent = `${alert.baseline.toFixed(1)} units`;
  alertRatio.textContent = `${alert.ratio.toFixed(1)}x normal baseline`;
  alertSuspect.textContent = alert.suspect;
  alertExplanation.textContent = alert.message;
}

function renderOverview(data) {
  const s = data.summary;
  const eff = data.efficiency;
  const pred = data.predictor;
  const bud = data.budget;
  const carb = data.carbon;

  kpiScore.textContent = `${eff.score}/100`;
  kpiScoreMeta.textContent = `Grade ${eff.grade} (${eff.status})`;

  kpiForecastMain.textContent = `${s.avg_daily_units.toFixed(1)} kWh`;
  kpiForecastMeta.textContent = `Tomorrow forecast: ${pred.next_day_kwh.toFixed(1)} kWh (${pred.trend_label})`;

  kpiMonthlyBill.textContent = `₹${s.estimated_monthly_bill.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
  kpiBudgetMeta.textContent = `${bud.used_pct.toFixed(0)}% of ₹${bud.monthly_budget.toLocaleString("en-IN")} budget`;

  kpiAnomaliesCount.textContent = String(s.anomaly_count);
  kpiAnomaliesMeta.textContent =
    s.anomaly_count > 0
      ? `Avoidable waste: ~₹${s.estimated_monthly_waste_cost.toFixed(0)}/mo`
      : "No abnormal spikes flagged";

  const lastReading = data.readings[data.readings.length - 1];
  if (eiActualVal && lastReading) eiActualVal.textContent = `${lastReading.units.toFixed(1)} kWh`;
  if (eiExpectedVal && lastReading) eiExpectedVal.textContent = `${lastReading.baseline.toFixed(1)} kWh`;
  if (eiCarbonVal) eiCarbonVal.textContent = `${carb.monthly_co2_kg.toFixed(0)} kg`;

  if (s.anomaly_count > 0) {
    navAnomalyBadge.hidden = false;
    navAnomalyBadge.textContent = String(s.anomaly_count);
  } else {
    navAnomalyBadge.hidden = true;
  }

  // Appliance Intelligence bars
  applianceBarsOverview.innerHTML = "";
  data.appliances.forEach((item, idx) => {
    const row = document.createElement("div");
    const head = document.createElement("div");
    head.className = "app-row-head";

    const name = document.createElement("span");
    name.className = "app-row-name";
    name.textContent = item.category;

    const val = document.createElement("span");
    val.className = "app-row-val";
    val.textContent = `${item.units.toFixed(1)} kWh (${item.share_pct.toFixed(1)}%)`;

    head.append(name, val);
    const track = document.createElement("div");
    track.className = "app-track";
    const fill = document.createElement("div");
    fill.className = "app-fill";
    fill.style.width = `${Math.min(100, item.share_pct)}%`;
    fill.style.backgroundColor = APPLIANCE_COLORS[idx % APPLIANCE_COLORS.length];
    track.appendChild(fill);

    const desc = document.createElement("p");
    desc.className = "app-row-desc";
    desc.textContent = item.examples;

    row.append(head, track, desc);
    applianceBarsOverview.appendChild(row);
  });

  // Budget widget
  ovBudgetUsedLabel.textContent = `${bud.used_pct.toFixed(1)}% of Budget Used`;
  ovBudgetStatusPill.className = `badge ${bud.on_track ? "badge-normal" : "badge-anomaly"}`;
  ovBudgetStatusPill.textContent = bud.on_track ? "Within Budget" : "Over Budget";
  ovBudgetBar.style.width = `${Math.min(100, bud.used_pct)}%`;
  ovBudgetBar.classList.toggle("over-budget", !bud.on_track);
  ovBudgetDetail.textContent = bud.on_track
    ? `Projected Rs. ${bud.variance.toFixed(0)} remaining under budget. Safe daily limit: ${bud.safe_daily_kwh.toFixed(1)} kWh/day.`
    : `Projected overrun of Rs. ${Math.abs(bud.variance).toFixed(0)}. Keep daily usage under ${bud.safe_daily_kwh.toFixed(1)} kWh/day.`;

  recommendationsList.innerHTML = "";
  for (const action of data.advisor.slice(0, 3)) {
    const li = document.createElement("li");
    li.textContent = `[${action.priority}] ${action.title} — save ~Rs. ${action.estimated_monthly_savings}/mo`;
    recommendationsList.appendChild(li);
  }
}

function getCombinedAlerts() {
  const apiAlerts = (latestPayload && latestPayload.smart_alerts) ? latestPayload.smart_alerts : [];
  return [...testAlerts, ...apiAlerts];
}

function renderSmartAlertCenter() {
  const states = loadAlertStates();
  const allAlerts = getCombinedAlerts();

  let openCount = 0;
  let ackCount = 0;
  let resCount = 0;

  for (const a of allAlerts) {
    const st = states[a.id] || "open";
    if (st === "acknowledged") ackCount += 1;
    else if (st === "resolved") resCount += 1;
    else openCount += 1;
  }

  countAllEl.textContent = String(allAlerts.length);
  countOpenEl.textContent = String(openCount);
  countAckEl.textContent = String(ackCount);
  countResEl.textContent = String(resCount);

  if (openCount > 0) {
    navAnomalyBadge.hidden = false;
    navAnomalyBadge.textContent = String(openCount);
    if (mobAnomalyBadge) {
      mobAnomalyBadge.hidden = false;
      mobAnomalyBadge.textContent = String(openCount);
    }
  } else {
    navAnomalyBadge.hidden = true;
    if (mobAnomalyBadge) mobAnomalyBadge.hidden = true;
  }

  const filtered = allAlerts.filter((a) => {
    const st = states[a.id] || "open";
    return activeAlertFilter === "all" || st === activeAlertFilter;
  });

  anomalyCardsContainer.innerHTML = "";
  if (filtered.length === 0) {
    const p = document.createElement("p");
    p.className = "muted-text";
    p.textContent = allAlerts.length === 0
      ? "No alerts triggered under the current threshold rules."
      : `No ${activeAlertFilter} alerts in the queue.`;
    anomalyCardsContainer.appendChild(p);
    return;
  }

  for (const item of filtered) {
    const state = states[item.id] || "open";
    const card = document.createElement("article");
    card.className = `anomaly-card state-${state}`;

    const head = document.createElement("div");
    head.className = "anomaly-card-head";

    const title = document.createElement("h3");
    title.className = "anomaly-card-title";
    title.textContent = item.title;

    const badge = document.createElement("span");
    badge.className = `badge ${state === "resolved" ? "badge-normal" : state === "acknowledged" ? "badge-medium" : "badge-anomaly"}`;
    badge.textContent = `${item.severity} • ${state.toUpperCase()}`;

    head.append(title, badge);
    card.appendChild(head);

    const meta = document.createElement("p");
    meta.className = "anomaly-card-nums";
    meta.textContent = `${item.category} • ${item.timestamp} | ${item.metric_summary}`;
    card.appendChild(meta);

    const suspect = document.createElement("p");
    suspect.className = "anomaly-card-note";
    suspect.textContent = `Diagnosis: ${item.suspect}. ${item.action} (Impact: Rs. ${item.cost_impact.toFixed(0)})`;
    card.appendChild(suspect);

    const actions = document.createElement("div");
    actions.className = "alert-card-actions";

    if (state === "open") {
      const ackBtn = document.createElement("button");
      ackBtn.type = "button";
      ackBtn.className = "btn btn-outline btn-xs";
      ackBtn.textContent = "Acknowledge";
      ackBtn.addEventListener("click", () => {
        const cur = loadAlertStates();
        cur[item.id] = "acknowledged";
        saveAlertStates(cur);
        renderSmartAlertCenter();
      });
      actions.appendChild(ackBtn);
    }

    if (state !== "resolved") {
      const resBtn = document.createElement("button");
      resBtn.type = "button";
      resBtn.className = "btn btn-primary btn-xs";
      resBtn.textContent = "Mark Resolved";
      resBtn.addEventListener("click", () => {
        const cur = loadAlertStates();
        cur[item.id] = "resolved";
        saveAlertStates(cur);
        renderSmartAlertCenter();
      });
      actions.appendChild(resBtn);
    } else {
      const reopenBtn = document.createElement("button");
      reopenBtn.type = "button";
      reopenBtn.className = "btn btn-outline btn-xs";
      reopenBtn.textContent = "Reopen Alert";
      reopenBtn.addEventListener("click", () => {
        const cur = loadAlertStates();
        delete cur[item.id];
        saveAlertStates(cur);
        renderSmartAlertCenter();
      });
      actions.appendChild(reopenBtn);
    }

    card.appendChild(actions);
    anomalyCardsContainer.appendChild(card);
  }
}

function getHeatmapColor(cell, maxUnits) {
  if (cell.units === null) return { bg: "#f1f5f9", fg: "#94a3b8" };
  if (cell.status === "Anomaly") return { bg: "#dc2626", fg: "#ffffff" };
  const ratio = maxUnits > 0 ? cell.units / maxUnits : 0;
  if (ratio >= 0.72) return { bg: "#f59e0b", fg: "#1e293b" };
  if (ratio >= 0.48) return { bg: "#60a5fa", fg: "#0f172a" };
  return { bg: "#dbeafe", fg: "#1e3a8a" };
}

function renderHeatmap(heatmap) {
  heatmapContainer.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "heatmap-grid";

  const corner = document.createElement("div");
  corner.className = "hm-head";
  corner.textContent = "Date \\ Hr";
  grid.appendChild(corner);

  for (let h = 0; h < 24; h += 1) {
    const th = document.createElement("div");
    th.className = "hm-head";
    th.textContent = String(h).padStart(2, "0");
    grid.appendChild(th);
  }

  for (const row of heatmap.rows) {
    const dateEl = document.createElement("div");
    dateEl.className = "hm-date";
    dateEl.textContent = row.date;
    grid.appendChild(dateEl);

    for (const cell of row.cells) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hm-cell";
      const colors = getHeatmapColor(cell, heatmap.max_units);
      btn.style.backgroundColor = colors.bg;
      btn.style.color = colors.fg;
      btn.textContent = cell.units !== null ? cell.units.toFixed(1) : "-";
      const desc =
        cell.units !== null
          ? `${row.date} ${cell.hour}: ${cell.units.toFixed(2)} kWh (${cell.status}, ${cell.ratio.toFixed(1)}x baseline)`
          : `${row.date} ${cell.hour}: No reading`;
      btn.setAttribute("aria-label", desc);
      btn.addEventListener("mouseenter", () => { heatmapHoverReadout.textContent = desc; });
      btn.addEventListener("focus", () => { heatmapHoverReadout.textContent = desc; });
      grid.appendChild(btn);
    }
  }
  heatmapContainer.appendChild(grid);
}

function renderPredictorAndSlots(data) {
  const pred = data.predictor;
  predictorTrendSub.textContent = `Trend: ${pred.trend_label}`;
  predNextDay.textContent = `${pred.next_day_kwh.toFixed(1)} kWh`;
  pred7Day.textContent = `${pred.next_7_days_kwh.toFixed(1)} kWh`;
  pred30Day.textContent = `${pred.next_30_days_kwh.toFixed(0)} kWh`;

  slotTbody.innerHTML = "";
  for (const s of data.slot_summary) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = s.slot;
    tr.appendChild(th);

    const vals = [
      s.window,
      String(s.count),
      s.total_units.toFixed(1),
      s.avg_units.toFixed(2),
      s.baseline.toFixed(2),
      s.max_units.toFixed(2),
      String(s.anomaly_count),
    ];
    for (const v of vals) {
      const td = document.createElement("td");
      td.textContent = v;
      tr.appendChild(td);
    }
    slotTbody.appendChild(tr);
  }
}

function renderAdvisorCarbonAndScore(data) {
  const eff = data.efficiency;
  effGradePill.textContent = `Grade ${eff.grade}`;
  effScoreNum.textContent = String(eff.score);
  effStatusText.textContent = eff.status;

  effFactorsList.innerHTML = "";
  for (const f of eff.factors) {
    const item = document.createElement("div");
    item.className = "factor-item";

    const left = document.createElement("div");
    const strong = document.createElement("strong");
    strong.textContent = f.label;
    const sub = document.createElement("div");
    sub.className = "muted-text";
    sub.textContent = f.detail;
    left.append(strong, sub);

    const penalty = document.createElement("span");
    penalty.className = "factor-penalty";
    penalty.textContent = `-${f.penalty.toFixed(1)} pts`;

    item.append(left, penalty);
    effFactorsList.appendChild(item);
  }

  const c = data.carbon;
  carbonLogged.textContent = `${c.logged_co2_kg.toFixed(1)} kg`;
  carbonMonthly.textContent = `${c.monthly_co2_kg.toFixed(0)} kg/mo`;
  carbonAvoidable.textContent = `${c.avoidable_monthly_co2_kg.toFixed(1)} kg/mo`;
  carbonTrees.textContent = `~${c.trees_needed_monthly.toFixed(0)} trees`;

  advisorCardsContainer.innerHTML = "";
  for (const a of data.advisor) {
    const card = document.createElement("article");
    card.className = "advisor-card";

    const head = document.createElement("div");
    head.className = "advisor-card-head";

    const title = document.createElement("h3");
    title.className = "advisor-card-title";
    title.textContent = a.title;

    const pill = document.createElement("span");
    pill.className = `badge ${a.priority === "High" ? "badge-anomaly" : a.priority === "Medium" ? "badge-medium" : "badge-normal"}`;
    pill.textContent = `${a.priority} Priority`;

    head.append(title, pill);

    const desc = document.createElement("p");
    desc.className = "advisor-card-desc";
    desc.textContent = a.description;

    const save = document.createElement("p");
    save.className = "advisor-savings";
    save.textContent = `Estimated savings: ~Rs. ${a.estimated_monthly_savings}/month`;

    card.append(head, desc, save);
    advisorCardsContainer.appendChild(card);
  }
}

function renderBudgetTracker(bud) {
  sbBudget.textContent = `Rs. ${bud.monthly_budget.toLocaleString("en-IN")}`;
  sbBill.textContent = `Rs. ${bud.estimated_bill.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
  sbVariance.textContent =
    bud.on_track
      ? `+Rs. ${bud.variance.toFixed(0)} left`
      : `-Rs. ${Math.abs(bud.variance).toFixed(0)} over`;
  sbVariance.className = bud.on_track ? "emerald-text" : "danger-text";
  sbSafeDaily.textContent = `${bud.safe_daily_kwh.toFixed(1)} kWh/day`;
  sbBudgetBar.style.width = `${Math.min(100, bud.used_pct)}%`;
  sbBudgetBar.classList.toggle("over-budget", !bud.on_track);
  sbBudgetNote.textContent = bud.on_track
    ? `You are using ${bud.used_pct.toFixed(1)}% of your monthly budget. Keep daily usage below ${bud.safe_daily_kwh.toFixed(1)} kWh.`
    : `Projected bill exceeds your budget by Rs. ${Math.abs(bud.variance).toFixed(0)} (${bud.used_pct.toFixed(1)}%). Resolve anomalies or shift peak loads.`;
}

function renderReadingsTable(readings) {
  readingsTbody.innerHTML = "";
  const selectedSlot = filterSlotSelect.value;
  const onlyAnomalies = filterAnomaliesCheckbox.checked;

  const rows = readings.filter((r) => {
    if (selectedSlot !== "All" && r.slot !== selectedSlot) return false;
    if (onlyAnomalies && r.status !== "Anomaly") return false;
    return true;
  });

  if (rows.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 9;
    td.textContent = "No readings match the selected filters.";
    tr.appendChild(td);
    readingsTbody.appendChild(tr);
    return;
  }

  for (const r of rows) {
    const tr = document.createElement("tr");
    if (r.status === "Anomaly") tr.classList.add("is-anomaly");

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
      r.z_score.toFixed(2),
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

function buildAutomatedReportText() {
  if (!latestPayload) return "Run an analysis to generate a report.";
  const p = loadProfile();
  const s = latestPayload.summary;
  const eff = latestPayload.efficiency;
  const bud = latestPayload.budget;
  const carb = latestPayload.carbon;
  const pred = latestPayload.predictor;
  const alerts = getCombinedAlerts();
  const states = loadAlertStates();
  const scope = repStyle ? repStyle.value : "full";
  const freq = repFrequency ? repFrequency.value : "Weekly";
  const nowStr = new Date().toLocaleString();

  const lines = [
    "================================================================",
    `POWERWATCH AUTOMATED ENERGY AUDIT REPORT (${freq.toUpperCase()})`,
    "================================================================",
    `Generated On : ${nowStr}`,
    `Owner / User : ${p.name}`,
    `Facility     : ${p.facility} (${p.facilityType})`,
    `Meter ID     : ${p.meterId}`,
    `Grid Factor  : ${carb.emission_factor} kg CO2/kWh`,
    "----------------------------------------------------------------",
    "1. EXECUTIVE KPI SUMMARY",
    `  - Total Logged Energy     : ${s.total_units.toFixed(1)} kWh (${s.total_readings} readings / ${s.days_analyzed} days)`,
    `  - Average Daily Usage     : ${s.avg_daily_units.toFixed(2)} kWh/day`,
    `  - Next-Day Forecast       : ${pred.next_day_kwh.toFixed(2)} kWh (${pred.trend_label})`,
    `  - Energy Efficiency Score : ${eff.score} / 100 (Grade ${eff.grade} - ${eff.status})`,
    `  - Projected Monthly Bill  : Rs. ${s.estimated_monthly_bill.toFixed(0)} (@ Rs. ${s.tariff_per_unit.toFixed(2)}/kWh)`,
    `  - Monthly Budget Status   : ${bud.used_pct.toFixed(1)}% of Rs. ${bud.monthly_budget.toFixed(0)} (${bud.on_track ? "WITHIN BUDGET" : "OVER BUDGET"})`,
    `  - Carbon Footprint        : ${carb.monthly_co2_kg.toFixed(0)} kg CO2/mo (Avoidable: ${carb.avoidable_monthly_co2_kg.toFixed(1)} kg/mo)`,
  ];

  if (scope === "full") {
    lines.push("----------------------------------------------------------------");
    lines.push("2. SMART ALERT CENTER & DETECTIVE FINDINGS");
    if (alerts.length === 0) {
      lines.push("  No anomalies or budget alerts flagged.");
    } else {
      for (const a of alerts) {
        const st = (states[a.id] || "open").toUpperCase();
        lines.push(`  [${st}] [${a.severity}] ${a.title} (${a.timestamp})`);
        lines.push(`    -> ${a.metric_summary} | Impact: Rs. ${a.cost_impact.toFixed(0)}`);
      }
    }

    lines.push("----------------------------------------------------------------");
    lines.push("3. APPLIANCE USAGE INTELLIGENCE");
    for (const appItem of latestPayload.appliances) {
      lines.push(`  - ${appItem.category}: ${appItem.units.toFixed(1)} kWh (${appItem.share_pct.toFixed(1)}%)`);
    }

    lines.push("----------------------------------------------------------------");
    lines.push("4. AI ENERGY ADVISOR RECOMMENDATIONS");
    for (const adv of latestPayload.advisor) {
      lines.push(`  - [${adv.priority}] ${adv.title} (Save ~Rs. ${adv.estimated_monthly_savings}/mo)`);
      lines.push(`    ${adv.description}`);
    }
  }

  lines.push("================================================================");
  return lines.join("\n");
}

function renderAutomatedReport() {
  if (!reportPreviewBox) return;
  reportPreviewBox.textContent = buildAutomatedReportText();
  if (reportLastGen) {
    reportLastGen.textContent = `Last generated: ${new Date().toLocaleTimeString()}`;
  }
}

function computeApplianceSimulationStats() {
  const acHrs = Number(appAcHours.value);
  const geyserHrs = Number(appGeyserHours.value);
  const washHrs = Number(appWashHours.value);
  const lightHrs = Number(appLightHours.value);
  const hasFault = appFaultSpike.checked;

  appAcVal.textContent = `${acHrs} hrs/day`;
  appGeyserVal.textContent = `${geyserHrs} hrs/day`;
  appWashVal.textContent = `${washHrs} hrs/day`;
  appLightVal.textContent = `${lightHrs} hrs/day`;

  const baseStandbyDaily = 0.22 * 24;
  const acDaily = acHrs * 1.5;
  const geyserDaily = geyserHrs * 2.0;
  const washDaily = washHrs * 1.2;
  const lightDaily = lightHrs * 0.45;
  const faultDaily = hasFault ? 4.5 / 3 : 0;

  const dailyTotal = baseStandbyDaily + acDaily + geyserDaily + washDaily + lightDaily + faultDaily;
  const tariff = Number(tariffInput.value || 7.5);
  const profile = loadProfile();
  const ef = Number(profile.emissionFactor || 0.82);

  const shares = [
    ["Air Conditioner", acDaily],
    ["Water Geyser", geyserDaily],
    ["Washer & Iron", washDaily],
    ["Lights & PCs", lightDaily],
  ].sort((a, b) => b[1] - a[1]);

  appSimDailyPill.textContent = `Est. Daily Load: ${dailyTotal.toFixed(1)} kWh`;
  appSimDailyKwh.textContent = `${dailyTotal.toFixed(1)} kWh/day`;
  appSimMonthlyBill.textContent = `Rs. ${(dailyTotal * 30 * tariff).toFixed(0)}`;
  appSimCo2.textContent = `${(dailyTotal * 30 * ef).toFixed(0)} kg/mo`;
  appSimDriver.textContent = shares[0][1] > 0 ? shares[0][0] : "Standby";
}

function buildSimulatedScheduleCsv() {
  const acHrs = Number(appAcHours.value);
  const geyserHrs = Number(appGeyserHours.value);
  const washHrs = Number(appWashHours.value);
  const lightHrs = Number(appLightHours.value);
  const hasFault = appFaultSpike.checked;

  const lines = ["date,hour,units,note"];
  const dates = ["2026-12-01", "2026-12-02", "2026-12-03"];

  for (let dIdx = 0; dIdx < dates.length; dIdx += 1) {
    const day = dates[dIdx];
    for (let hr = 0; hr < 24; hr += 1) {
      let units = 0.22;
      const notes = [];

      if (hr >= 6 && hr < 6 + geyserHrs) {
        units += 2.0;
        notes.push("Geyser");
      }
      if (hr >= 12 && hr < 12 + Math.ceil(acHrs / 2)) {
        units += 1.5;
        notes.push("Afternoon AC");
      }
      if (hr >= 20 && hr < 20 + Math.floor(acHrs / 2)) {
        units += 1.5;
        notes.push("Evening AC");
      }
      if (hr >= 9 && hr < 9 + washHrs) {
        units += 1.2;
        notes.push("Washer/Iron");
      }
      if (hr >= 17 && hr < Math.min(24, 17 + lightHrs)) {
        units += 0.45;
        notes.push("Lighting & PC");
      } else if (lightHrs > 7 && hr >= 8 && hr < 8 + (lightHrs - 7)) {
        units += 0.45;
        notes.push("Daytime PC");
      }

      if (hasFault && dIdx === 2 && hr === 2) {
        units = 6.0;
        notes.push("Simulated night-time surge");
      }

      lines.push(`${day},${String(hr).padStart(2, "0")}:00,${units.toFixed(2)},${notes.join(" + ") || "Base standby"}`);
    }
  }
  return lines.join("\n");
}

function updateSimulator() {
  if (!latestPayload) return;
  const s = latestPayload.summary;
  const tariff = Number(simTariff.value);
  const reductionPct = Number(simReduction.value) / 100;
  const fixWaste = simFixWaste.checked;

  simTariffVal.textContent = `Rs. ${tariff.toFixed(2)}`;
  simReductionVal.textContent = `${Math.round(reductionPct * 100)}%`;

  const monthlyUnits = s.projected_monthly_units;
  const avgDailyWaste = s.excess_units_total / Math.max(1, s.days_analyzed);
  const monthlyWasteUnits = fixWaste ? avgDailyWaste * 30 : 0;

  const currentBill = monthlyUnits * tariff;
  const remainingUnits = Math.max(0, monthlyUnits - monthlyWasteUnits) * (1 - reductionPct);
  const newBill = remainingUnits * tariff;
  const monthlySave = Math.max(0, currentBill - newBill);

  simCurrentBill.textContent = `Rs. ${currentBill.toFixed(0)}`;
  simNewBill.textContent = `Rs. ${newBill.toFixed(0)}`;
  simMonthlySave.textContent = `Rs. ${monthlySave.toFixed(0)}/mo`;
  simAnnualSave.textContent = `Rs. ${(monthlySave * 12).toFixed(0)}/yr`;
}

function renderCharts(data) {
  if (typeof Chart === "undefined") return;
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  const textColor = isLight ? "#475569" : "#a1aab8";
  const gridColor = isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.08)";
  const actualColor = isLight ? "#4f46e5" : "#818cf8";
  const expectedColor = "#22c55e";

  Chart.defaults.font.family = '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  Chart.defaults.color = textColor;

  // 1. Timeline chart (Energy Intelligence dual smooth curve)
  const timelineCtx = document.getElementById("timeline-chart").getContext("2d");
  if (timelineChart) timelineChart.destroy();
  timelineChart = new Chart(timelineCtx, {
    type: "line",
    data: {
      labels: data.readings.map((r) => `${r.date.slice(5)} ${r.hour}`),
      datasets: [
        {
          label: "Actual Usage (kWh)",
          data: data.readings.map((r) => r.units),
          borderColor: actualColor,
          backgroundColor: isLight ? "rgba(79, 70, 229, 0.09)" : "rgba(129, 140, 248, 0.12)",
          fill: true,
          borderWidth: 2.5,
          pointBackgroundColor: data.readings.map((r) =>
            r.status === "Anomaly" ? "#ef4444" : actualColor
          ),
          pointBorderColor: data.readings.map((r) =>
            r.status === "Anomaly" ? "#ef4444" : actualColor
          ),
          pointRadius: data.readings.map((r) => (r.status === "Anomaly" ? 5.5 : 1.5)),
          tension: 0.4,
        },
        {
          label: "Expected Baseline (kWh)",
          data: data.readings.map((r) => r.baseline),
          borderColor: expectedColor,
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.35,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ticks: { maxTicksLimit: 12, color: textColor },
          grid: { color: "transparent" },
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor },
          grid: { color: gridColor, borderDash: [4, 4] },
          title: { display: true, text: "Units (kWh)", color: textColor },
        },
      },
    },
  });

  // 2. 7-Day Forecast chart
  const forecastCtx = document.getElementById("forecast-chart").getContext("2d");
  if (forecastChart) forecastChart.destroy();
  forecastChart = new Chart(forecastCtx, {
    type: "line",
    data: {
      labels: data.predictor.forecast_series.map((f) => f.day),
      datasets: [
        {
          label: "Predicted Daily Usage (kWh)",
          data: data.predictor.forecast_series.map((f) => f.units),
          borderColor: "#4f46e5",
          backgroundColor: "rgba(79, 70, 229, 0.1)",
          fill: true,
          borderWidth: 2.2,
          tension: 0.25,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
    },
  });

  // 3. Appliance Doughnut
  const appCtx = document.getElementById("appliance-chart").getContext("2d");
  if (applianceChart) applianceChart.destroy();
  applianceChart = new Chart(appCtx, {
    type: "doughnut",
    data: {
      labels: data.appliances.map((a) => a.category),
      datasets: [
        {
          data: data.appliances.map((a) => a.units),
          backgroundColor: APPLIANCE_COLORS,
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
    },
  });

  // 4. 24-hour load profile
  const profileCtx = document.getElementById("hourly-profile-chart").getContext("2d");
  if (hourlyProfileChart) hourlyProfileChart.destroy();
  hourlyProfileChart = new Chart(profileCtx, {
    type: "line",
    data: {
      labels: data.hourly_averages.map((h) => h.hour),
      datasets: [
        {
          label: "Avg Hourly Load (kWh)",
          data: data.hourly_averages.map((h) => h.units),
          borderColor: "#059669",
          backgroundColor: "rgba(5, 150, 105, 0.1)",
          fill: true,
          borderWidth: 2,
          tension: 0.25,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
    },
  });

  // 5. Daily bar chart
  const dailyCtx = document.getElementById("daily-chart").getContext("2d");
  if (dailyChart) dailyChart.destroy();
  dailyChart = new Chart(dailyCtx, {
    type: "bar",
    data: {
      labels: data.daily_totals.map((d) => d.date),
      datasets: [
        {
          label: "Daily Total (kWh)",
          data: data.daily_totals.map((d) => d.units),
          backgroundColor: "#2563eb",
          borderRadius: 6,
          maxBarThickness: 56,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true } },
    },
  });
}

async function runAnalysis(useSampleOnly = false, useFreshSeed = false) {
  submitBtn.disabled = true;
  setStatus("Running Python consumption, prediction, and anomaly diagnostics...");
  setApiState("status-pending", "Analyzing...", "Running Python Engine");

  try {
    const profile = loadProfile();
    const tariffVal = tariffInput.value || "7.5";
    const budgetVal = budgetInput.value || "15000";
    const scenarioVal = scenarioSelect.value || "night_spike";
    const alertRatioVal = ruleRatioSelect ? ruleRatioSelect.value : "1.8";
    const nightLimitVal = ruleNightLimitInput ? ruleNightLimitInput.value : "3.5";
    const efVal = profile.emissionFactor || "0.82";
    if (downloadCsvLink) {
      downloadCsvLink.href = `/api/sample_csv?scenario=${encodeURIComponent(scenarioVal)}`;
    }
    let response;

    if (useSampleOnly || !fileInput.files.length) {
      const seedVal = useFreshSeed ? (runCounter += 1) * 137 + (Date.now() % 997) : 0;
      const q = `tariff=${encodeURIComponent(tariffVal)}&budget=${encodeURIComponent(budgetVal)}&scenario=${encodeURIComponent(scenarioVal)}&seed=${seedVal}&alert_ratio=${encodeURIComponent(alertRatioVal)}&night_limit=${encodeURIComponent(nightLimitVal)}&emission_factor=${encodeURIComponent(efVal)}`;
      response = await fetch(`/api/analyze?${q}`, { cache: "no-store" });
    } else {
      const formData = new FormData();
      formData.append("file", fileInput.files[0]);
      formData.append("tariff", tariffVal);
      formData.append("budget", budgetVal);
      formData.append("scenario", scenarioVal);
      formData.append("alert_ratio", alertRatioVal);
      formData.append("night_limit", nightLimitVal);
      formData.append("emission_factor", efVal);
      response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const bodyText = await response.text();
      setApiState("status-err", `API Error (${response.status})`, "Check Vercel function logs");
      setStatus(
        `Python API returned HTTP ${response.status} instead of JSON. ${bodyText.slice(0, 120)}`,
        true
      );
      return;
    }

    const payload = await response.json();
    if (!response.ok) {
      setApiState("status-err", "Validation Error", "Python Flask API");
      setStatus(payload.error || "Failed to analyze dataset.", true);
      return;
    }

    latestPayload = payload;
    simTariff.value = String(payload.summary.tariff_per_unit);

    const sourceLabel =
      !useSampleOnly && fileInput.files.length
        ? fileInput.files[0].name
        : scenarioSelect.options[scenarioSelect.selectedIndex].text;
    datasetPill.textContent = `Dataset: ${sourceLabel}`;
    setApiState(
      "status-ok",
      "Python API Connected",
      `${payload.summary.total_readings} readings • ${payload.summary.days_analyzed} day(s)`
    );

    renderAlert(payload.primary_alert);
    renderOverview(payload);
    renderSmartAlertCenter();
    renderHeatmap(payload.heatmap);
    renderPredictorAndSlots(payload);
    renderAdvisorCarbonAndScore(payload);
    renderBudgetTracker(payload.budget);
    renderReadingsTable(payload.readings);
    renderCharts(payload);
    updateSimulator();
    computeApplianceSimulationStats();
    renderAutomatedReport();
    requestAnimationFrame(resizeAllCharts);

    const nowStr = new Date().toLocaleTimeString();
    const modeNote = useFreshSeed && !fileInput.files.length ? " (Live simulation)" : "";
    setStatus(`Analysis updated (${nowStr})${modeNote}: ${payload.summary.total_readings} readings processed from ${sourceLabel}.`);
    for (const card of document.querySelectorAll(".kpi-card")) {
      card.classList.remove("kpi-flash");
      void card.offsetWidth;
      card.classList.add("kpi-flash");
    }
  } catch (err) {
    setApiState("status-err", "API Unreachable", "Run python3 api/index.py locally");
    setStatus("Could not reach the Python analysis API. Ensure Flask is running or deployed.", true);
  } finally {
    submitBtn.disabled = false;
  }
}

for (const btn of [...navItems, ...mobNavBtns]) {
  btn.addEventListener("click", () => {
    switchView(btn.dataset.view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

viewAllAnomaliesBtn.addEventListener("click", () => switchView("anomalies"));

mobileNavBtn.addEventListener("click", () => {
  const open = sidebar.classList.toggle("is-open");
  mobileNavBtn.setAttribute("aria-expanded", String(open));
});

if (mobileCloseBtn) {
  mobileCloseBtn.addEventListener("click", () => {
    sidebar.classList.remove("is-open");
    mobileNavBtn.setAttribute("aria-expanded", "false");
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  runAnalysis(false, true);
});

scenarioSelect.addEventListener("change", () => {
  fileInput.value = "";
  runAnalysis(true, false);
});

sampleBtn.addEventListener("click", () => {
  fileInput.value = "";
  scenarioSelect.value = "night_spike";
  tariffInput.value = "7.50";
  budgetInput.value = "15000";
  runCounter = 0;
  runAnalysis(true, false);
});

filterSlotSelect.addEventListener("change", () => {
  if (latestPayload) renderReadingsTable(latestPayload.readings);
});

filterAnomaliesCheckbox.addEventListener("change", () => {
  if (latestPayload) renderReadingsTable(latestPayload.readings);
});

simTariff.addEventListener("input", updateSimulator);
simReduction.addEventListener("input", updateSimulator);
simFixWaste.addEventListener("change", updateSimulator);

alertRulesForm.addEventListener("submit", (e) => {
  e.preventDefault();
  runAnalysis(false, false);
});

for (const btn of alertFilterButtons) {
  btn.addEventListener("click", () => {
    activeAlertFilter = btn.dataset.alertFilter;
    for (const b of alertFilterButtons) {
      b.classList.toggle("is-active", b === btn);
    }
    renderSmartAlertCenter();
  });
}

triggerTestAlertBtn.addEventListener("click", () => {
  const now = new Date();
  const timeStr = now.toTimeString().slice(0, 8);
  const tariff = Number(tariffInput.value || 7.5);
  testAlerts.unshift({
    id: `test-${Date.now()}`,
    category: "Live Test Trigger",
    severity: "Critical",
    title: `Simulated Night Fault Alert (6.0 units)`,
    timestamp: `Today ${timeStr}`,
    metric_summary: "6.00 kWh vs 2.00 kWh baseline (3.0x)",
    suspect: "Unusual appliance usage or potential electrical fault",
    action: "Inspect high-draw circuits immediately.",
    cost_impact: Number((4.0 * tariff).toFixed(2)),
  });
  activeAlertFilter = "all";
  for (const b of alertFilterButtons) {
    b.classList.toggle("is-active", b.dataset.alertFilter === "all");
  }
  renderSmartAlertCenter();
});

resetAlertStatesBtn.addEventListener("click", () => {
  testAlerts = [];
  saveAlertStates({});
  renderSmartAlertCenter();
});

exportAlertsBtn.addEventListener("click", () => {
  const states = loadAlertStates();
  const alerts = getCombinedAlerts();
  const lines = [
    "PowerWatch Smart Alert Center — Incident Report",
    `Generated: ${new Date().toLocaleString()}`,
    `Spike Sensitivity: ${ruleRatioSelect.value}x | Night Limit: ${ruleNightLimitInput.value} kWh`,
    "------------------------------------------------------------",
  ];
  if (alerts.length === 0) {
    lines.push("No active or historical alerts.");
  } else {
    for (const a of alerts) {
      const st = (states[a.id] || "open").toUpperCase();
      lines.push(`[${st}] [${a.severity}] ${a.title} (${a.timestamp})`);
      lines.push(`  Metrics: ${a.metric_summary}`);
      lines.push(`  Suspect: ${a.suspect}`);
      lines.push(`  Action:  ${a.action} | Est. Cost Impact: Rs. ${a.cost_impact}`);
    }
  }
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "powerwatch_alert_report.txt";
  a.click();
  URL.revokeObjectURL(url);
});

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = (() => {
    try { return localStorage.getItem(THEME_STORAGE_KEY) || "dark"; } catch { return "dark"; }
  })();
  applyTheme(savedTheme);

  const profile = loadProfile();
  applyProfileToUI(profile);
  tariffInput.value = profile.defaultTariff;
  budgetInput.value = profile.defaultBudget;
  try {
    const rp = JSON.parse(localStorage.getItem(REPORT_PREFS_KEY) || "{}");
    if (rp.frequency && repFrequency) repFrequency.value = rp.frequency;
    if (rp.style && repStyle) repStyle.value = rp.style;
  } catch {
    // Ignore storage errors
  }
  computeApplianceSimulationStats();
  runAnalysis(true, false);
});

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(cur === "dark" ? "light" : "dark");
  });
}

for (const el of [appAcHours, appGeyserHours, appWashHours, appLightHours, appFaultSpike]) {
  if (el) el.addEventListener("input", computeApplianceSimulationStats);
}

if (runApplianceSimBtn) {
  runApplianceSimBtn.addEventListener("click", async () => {
    runApplianceSimBtn.disabled = true;
    setStatus("Running custom appliance schedule through Python API...");
    try {
      const profile = loadProfile();
      const csvText = buildSimulatedScheduleCsv();
      const resp = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          csv: csvText,
          tariff: tariffInput.value || "7.5",
          budget: budgetInput.value || "15000",
          alert_ratio: ruleRatioSelect.value || "1.8",
          night_limit: ruleNightLimitInput.value || "3.5",
          emission_factor: profile.emissionFactor || "0.82",
        }),
      });
      const payload = await resp.json();
      if (!resp.ok) {
        setStatus(payload.error || "Simulation failed.", true);
        return;
      }
      latestPayload = payload;
      datasetPill.textContent = "Dataset: Custom Appliance Simulation";
      setApiState(
        "status-ok",
        "Python API Connected",
        `${payload.summary.total_readings} simulated readings`
      );
      renderAlert(payload.primary_alert);
      renderOverview(payload);
      renderSmartAlertCenter();
      renderHeatmap(payload.heatmap);
      renderPredictorAndSlots(payload);
      renderAdvisorCarbonAndScore(payload);
      renderBudgetTracker(payload.budget);
      renderReadingsTable(payload.readings);
      renderCharts(payload);
      updateSimulator();
      renderAutomatedReport();
      setStatus(`Appliance simulation complete: Projected bill Rs. ${payload.summary.estimated_monthly_bill.toFixed(0)}/mo.`);
      switchView("overview");
    } catch {
      setStatus("Could not run simulated appliance schedule.", true);
    } finally {
      runApplianceSimBtn.disabled = false;
    }
  });
}

if (reportConfigForm) {
  reportConfigForm.addEventListener("submit", (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        REPORT_PREFS_KEY,
        JSON.stringify({ frequency: repFrequency.value, style: repStyle.value })
      );
    } catch {
      // Ignore storage errors
    }
    renderAutomatedReport();
  });
}

if (downloadTxtReportBtn) {
  downloadTxtReportBtn.addEventListener("click", () => {
    const text = buildAutomatedReportText();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "powerwatch_energy_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  });
}

if (downloadCsvReportBtn) {
  downloadCsvReportBtn.addEventListener("click", () => {
    if (!latestPayload) return;
    const header = "date,hour,period,units_kwh,baseline_kwh,ratio,z_score,status,note";
    const rows = latestPayload.readings.map(
      (r) => `${r.date},${r.hour},${r.slot},${r.units},${r.baseline},${r.ratio},${r.z_score},${r.status},"${(r.note || "").replace(/"/g, '""')}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "powerwatch_analyzed_readings.csv";
    a.click();
    URL.revokeObjectURL(url);
  });
}

if (printReportBtn) {
  printReportBtn.addEventListener("click", () => window.print());
}

if (profileSettingsForm) {
  profileSettingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = {
      name: profName.value.trim() || DEFAULT_PROFILE.name,
      facility: profFacility.value.trim() || DEFAULT_PROFILE.facility,
      meterId: profMeter.value.trim() || DEFAULT_PROFILE.meterId,
      facilityType: profType.value,
      emissionFactor: profGrid.value,
      defaultTariff: profTariff.value || DEFAULT_PROFILE.defaultTariff,
      defaultBudget: profBudget.value || DEFAULT_PROFILE.defaultBudget,
    };
    saveProfile(updated);
    applyProfileToUI(updated);
    tariffInput.value = updated.defaultTariff;
    budgetInput.value = updated.defaultBudget;
    profileSaveMsg.textContent = `Saved profile for ${updated.name} (${updated.meterId}) and updated dashboard defaults.`;
    runAnalysis(true, false);
  });
}

if (resetProfileBtn) {
  resetProfileBtn.addEventListener("click", () => {
    saveProfile(DEFAULT_PROFILE);
    applyProfileToUI(DEFAULT_PROFILE);
    tariffInput.value = DEFAULT_PROFILE.defaultTariff;
    budgetInput.value = DEFAULT_PROFILE.defaultBudget;
    profileSaveMsg.textContent = "Profile reset to default settings.";
    runAnalysis(true, false);
  });
}
