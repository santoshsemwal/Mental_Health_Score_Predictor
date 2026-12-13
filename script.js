// MindScope Student Mental Health Predictor — vanilla JavaScript
// IMPORTANT: Change API_BASE_URL if your FastAPI server is hosted elsewhere.
const API_BASE_URL = "http://127.0.0.1:8000";
const PREDICT_ENDPOINT = `${API_BASE_URL}/predict`;

// Set these two values to the actual minimum and maximum target values
// from your model-training dataset. The gauge uses this range only for display.
// The numeric prediction shown beside it is always the raw API prediction.
const SCORE_MIN = 0;
const SCORE_MAX = 10;
const GAUGE_RADIUS = 91;
const GAUGE_CIRCUMFERENCE = 2 * Math.PI * GAUGE_RADIUS;

const form = document.getElementById("assessment-form");
const formPanel = document.getElementById("assessment-panel");
const loadingPanel = document.getElementById("loading-panel");
const resultsPanel = document.getElementById("results-panel");
const predictButton = document.getElementById("predict-button");
const formError = document.getElementById("form-error");
let lastPayload = null;
let lastPrediction = null;

document.getElementById("year").textContent = new Date().getFullYear();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  if (!form.reportValidity()) return;

  const payload = getFormPayload();
  const validationMessage = validatePayload(payload);
  if (validationMessage) {
    showError(validationMessage);
    return;
  }

  lastPayload = payload;
  setLoading(true);

  try {
    const prediction = await getPrediction(payload);
    lastPrediction = prediction;
    showResults(payload, prediction);
  } catch (error) {
    console.error("Prediction request failed:", error);
    showError(error.message || "Unable to get a prediction. Check that your FastAPI server is running.");
  } finally {
    setLoading(false);
  }
});

function getFormPayload() {
  const values = new FormData(form);
  return {
    age: Number(values.get("age")),
    gender: values.get("gender"),
    country: values.get("country").trim(),
    academic_level: values.get("academic_level"),
    most_used_platform: values.get("most_used_platform"),
    purpose_of_use: values.get("purpose_of_use"),
    avg_daily_usage_hours: Number(values.get("avg_daily_usage_hours")),
    daily_unlocks: Number(values.get("daily_unlocks")),
    study_hours: Number(values.get("study_hours")),
    physical_activity_hours: Number(values.get("physical_activity_hours")),
    sleep_hours_per_night: Number(values.get("sleep_hours_per_night")),
    stress_level: values.get("stress_level")
  };
}

function validatePayload(data) {
  if (!data.country) return "Please enter your country.";
  if (!Number.isInteger(data.age) || data.age < 10 || data.age > 100) return "Age must be a whole number between 10 and 100.";
  if (data.avg_daily_usage_hours < 0 || data.avg_daily_usage_hours > 24) return "Daily social media usage must be between 0 and 24 hours.";
  if (!Number.isInteger(data.daily_unlocks) || data.daily_unlocks < 0) return "Daily unlocks must be a non-negative whole number.";
  for (const [label, value] of [["Study hours", data.study_hours], ["Physical activity hours", data.physical_activity_hours], ["Sleep hours", data.sleep_hours_per_night]]) {
    if (value < 0 || value > 24) return `${label} must be between 0 and 24 hours.`;
  }
  return "";
}

async function getPrediction(payload) {
  let response;
  try {
    response = await fetch(PREDICT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    throw new Error(`Cannot connect to the prediction API at ${PREDICT_ENDPOINT}. Start FastAPI and check the API URL.`);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The API did not return JSON. Check your FastAPI backend logs.");
  }

  if (!response.ok) {
    const detail = Array.isArray(result.detail)
      ? result.detail.map(item => `${item.loc?.slice(-1)[0] || "field"}: ${item.msg}`).join("; ")
      : (result.detail || `Server returned HTTP ${response.status}`);
    throw new Error(`Prediction failed: ${detail}`);
  }

  const score = Number(result.predicted_mental_health_score);
  if (!Number.isFinite(score)) {
    throw new Error("The API response is missing a valid predicted_mental_health_score.");
  }
  return score;
}

function setLoading(isLoading) {
  predictButton.disabled = isLoading;
  predictButton.querySelector(".button-text").textContent = isLoading ? "Predicting..." : "Predict my mental health score";
  loadingPanel.hidden = !isLoading;
  if (isLoading) {
    resultsPanel.hidden = true;
    loadingPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function showResults(data, score) {
  document.getElementById("score-number").textContent = score.toFixed(2);
  document.getElementById("result-title").textContent = "Your model prediction is ready";
  document.getElementById("result-copy").textContent =
    `Your trained machine-learning model returned a predicted score of ${score.toFixed(2)} for the information you entered. This is an estimate from the model, not a clinical assessment.`;
  document.getElementById("score-scale-note").textContent =
    `Gauge display range: ${SCORE_MIN}–${SCORE_MAX}. Update SCORE_MIN and SCORE_MAX in script.js to match your training target range.`;
  document.getElementById("result-time").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // Gauge is only a visual reference. The score text above is the exact model output.
  const ratio = SCORE_MAX > SCORE_MIN
    ? Math.max(0, Math.min(1, (score - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)))
    : 0;
  const offset = GAUGE_CIRCUMFERENCE * (1 - ratio);
  const ring = document.getElementById("ring-value");
  ring.style.strokeDasharray = String(GAUGE_CIRCUMFERENCE);
  ring.style.strokeDashoffset = String(GAUGE_CIRCUMFERENCE);
  requestAnimationFrame(() => { ring.style.strokeDashoffset = String(offset); });

  renderOverview(data);
  renderTips(data);
  resultsPanel.hidden = false;
  formPanel.hidden = true;
  loadingPanel.hidden = true;
  resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderOverview(data) {
  const items = [
    ["◷", "Age", `${data.age} years`],
    ["◉", "Gender", data.gender],
    ["⌖", "Country", data.country],
    ["▤", "Academic level", data.academic_level],
    ["▣", "Most used platform", data.most_used_platform],
    ["◎", "Purpose of use", data.purpose_of_use],
    ["◷", "Daily social media use", `${data.avg_daily_usage_hours} hours`],
    ["↻", "Daily unlocks", String(data.daily_unlocks)],
    ["▤", "Study time", `${data.study_hours} hours`],
    ["⌁", "Physical activity", `${data.physical_activity_hours} hours`],
    ["☾", "Sleep per night", `${data.sleep_hours_per_night} hours`],
    ["♡", "Stress level", data.stress_level]
  ];
  document.getElementById("overview-grid").innerHTML = items.map(([icon, label, value]) =>
    `<article class="overview-card"><span class="ov-icon">${escapeHTML(icon)}</span><small>${escapeHTML(label)}</small><strong>${escapeHTML(value)}</strong></article>`
  ).join("");
}

function renderTips(data) {
  const tips = [];
  if (data.sleep_hours_per_night < 7) {
    tips.push(["01", "Make room for rest", "If possible, create a regular wind-down routine and allow enough time for sleep."]);
  } else {
    tips.push(["01", "Keep a steady sleep routine", "A consistent sleep and wake schedule can help support a balanced daily routine."]);
  }
  if (data.avg_daily_usage_hours >= 4) {
    tips.push(["02", "Take screen-free pauses", "Try adding short breaks away from screens between online activities."]);
  } else {
    tips.push(["02", "Use screens intentionally", "Keep making space for offline activities, hobbies, and face-to-face connection."]);
  }
  if (data.physical_activity_hours < 1) {
    tips.push(["03", "Add enjoyable movement", "A short walk, stretching, or another activity you enjoy can be a manageable start."]);
  } else {
    tips.push(["03", "Keep moving in ways you enjoy", "Continue making time for movement that feels comfortable and sustainable."]);
  }
  if (data.stress_level === "High" || data.stress_level === "Very High") {
    tips.push(["04", "Talk things through", "Consider sharing how you are feeling with someone you trust or a qualified professional."]);
  }
  document.getElementById("tips-grid").innerHTML = tips.map(([n, title, body]) =>
    `<article class="tip-card"><span>${n} / WELLNESS IDEA</span><h4>${escapeHTML(title)}</h4><p>${escapeHTML(body)}</p></article>`
  ).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
  formError.scrollIntoView({ behavior: "smooth", block: "center" });
}
function hideError() { formError.hidden = true; formError.textContent = ""; }

document.getElementById("edit-answers").addEventListener("click", () => {
  resultsPanel.hidden = true;
  formPanel.hidden = false;
  formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
});
document.getElementById("new-assessment").addEventListener("click", resetAssessment);
function resetAssessment() {
  form.reset();
  lastPayload = null;
  lastPrediction = null;
  resultsPanel.hidden = true;
  formPanel.hidden = false;
  hideError();
  formPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.getElementById("download-report").addEventListener("click", () => {
  if (!lastPayload || lastPrediction === null) return;
  const lines = [
    "MINDSCOPE — STUDENT MENTAL HEALTH PREDICTION",
    "============================================",
    `Date: ${new Date().toLocaleString()}`,
    `Predicted mental health score: ${lastPrediction}`,
    "",
    "ASSESSMENT INPUTS",
    ...Object.entries(lastPayload).map(([key, value]) => `${key}: ${value}`),
    "",
    "DISCLAIMER",
    "This is an experimental machine-learning estimate, not a diagnosis or a substitute for professional care."
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "mindscope-prediction-report.txt";
  link.click();
  URL.revokeObjectURL(url);
});

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}
