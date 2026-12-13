
// ==========================================
// MINDSCOPE - STUDENT WELLNESS AI
// ==========================================

// Deployed FastAPI backend
const API_BASE_URL =
    "https://mental-health-score-predictor-fyly.onrender.com";

// ==========================================
// DOM ELEMENTS
// ==========================================

const form = document.getElementById("assessment-form");

const assessmentPanel = document.getElementById("assessment-panel");
const loadingPanel = document.getElementById("loading-panel");
const resultsPanel = document.getElementById("results-panel");

const formError = document.getElementById("form-error");

const scoreNumber = document.getElementById("score-number");
const resultTitle = document.getElementById("result-title");
const resultCopy = document.getElementById("result-copy");
const scoreScaleNote = document.getElementById("score-scale-note");

const resultTime = document.getElementById("result-time");

const overviewGrid = document.getElementById("overview-grid");
const tipsGrid = document.getElementById("tips-grid");

const predictButton = document.getElementById("predict-button");

const editAnswersButton = document.getElementById("edit-answers");
const newAssessmentButton = document.getElementById("new-assessment");
const downloadButton = document.getElementById("download-report");

document.getElementById("year").textContent =
    new Date().getFullYear();


// ==========================================
// ASSESSMENT DATA
// ==========================================

let latestPrediction = null;
let latestStudentData = null;


// ==========================================
// COLLECT FORM DATA
// ==========================================

function getStudentData() {

    const formData = new FormData(form);

    return {
        age: Number(formData.get("age")),
        gender: formData.get("gender"),
        country: formData.get("country"),
        academic_level: formData.get("academic_level"),

        most_used_platform:
            formData.get("most_used_platform"),

        purpose_of_use:
            formData.get("purpose_of_use"),

        avg_daily_usage_hours:
            Number(formData.get("avg_daily_usage_hours")),

        daily_unlocks:
            Number(formData.get("daily_unlocks")),

        study_hours:
            Number(formData.get("study_hours")),

        physical_activity_hours:
            Number(formData.get("physical_activity_hours")),

        sleep_hours_per_night:
            Number(formData.get("sleep_hours_per_night")),

        stress_level:
            formData.get("stress_level")
    };
}


// ==========================================
// LOADING STATE
// ==========================================

function showLoading() {

    assessmentPanel.hidden = true;
    resultsPanel.hidden = true;
    loadingPanel.hidden = false;

    formError.hidden = true;
}


// ==========================================
// DISPLAY RESULT
// ==========================================

function showResult(score, studentData) {

    latestPrediction = score;
    latestStudentData = studentData;

    scoreNumber.textContent = score.toFixed(2);

    resultTitle.textContent =
        "Your predicted score is ready";

    resultCopy.textContent =
        "Your machine learning model generated this estimate using the information you submitted. It reflects patterns learned from the training dataset.";

    scoreScaleNote.textContent =
        "This is a model-generated numerical estimate. The official score range and interpretation have not yet been independently verified.";

    resultTime.textContent =
        new Date().toLocaleString();

    // Display submitted lifestyle information
    displayOverview(studentData);

    // Display general wellbeing suggestions
    displayTips();

    // Switch to results dashboard
    loadingPanel.hidden = true;
    assessmentPanel.hidden = true;
    resultsPanel.hidden = false;

    resultsPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// LIFESTYLE OVERVIEW
// ==========================================

function displayOverview(data) {

    const items = [
        ["Age", `${data.age} years`],
        ["Gender", data.gender],
        ["Country", data.country],
        ["Academic Level", data.academic_level],
        ["Most Used Platform", data.most_used_platform],
        ["Purpose of Use", data.purpose_of_use],
        ["Daily Usage", `${data.avg_daily_usage_hours} hours`],
        ["Daily Unlocks", data.daily_unlocks],
        ["Study Hours", `${data.study_hours} hours`],
        ["Physical Activity", `${data.physical_activity_hours} hours`],
        ["Sleep", `${data.sleep_hours_per_night} hours`],
        ["Stress Level", data.stress_level]
    ];

    overviewGrid.innerHTML = "";

    items.forEach(([label, value]) => {

        const card = document.createElement("div");
        card.className = "overview-card";

        const heading = document.createElement("span");
        heading.textContent = label;

        const content = document.createElement("strong");
        content.textContent = value;

        card.append(heading, content);

        overviewGrid.appendChild(card);
    });
}


// ==========================================
// GENERAL WELLBEING IDEAS
// ==========================================

function displayTips() {

    const tips = [
        {
            title: "Maintain a balanced routine",
            description:
                "Try to balance study, relaxation and personal activities throughout your day."
        },
        {
            title: "Make time for movement",
            description:
                "Consider including regular physical activity that fits comfortably into your routine."
        },
        {
            title: "Prioritise sleep",
            description:
                "A consistent sleep schedule can support your overall daily routine."
        },
        {
            title: "Take digital breaks",
            description:
                "Consider taking short breaks from social media and other digital platforms."
        }
    ];

    tipsGrid.innerHTML = "";

    tips.forEach(tip => {

        const card = document.createElement("div");
        card.className = "tip-card";

        const heading = document.createElement("h4");
        heading.textContent = tip.title;

        const description = document.createElement("p");
        description.textContent = tip.description;

        card.append(heading, description);

        tipsGrid.appendChild(card);
    });
}


// ==========================================
// FORM SUBMISSION
// ==========================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!form.reportValidity()) {
        return;
    }

    formError.hidden = true;

    const studentData = getStudentData();

    showLoading();

    predictButton.disabled = true;

    try {

        const response = await fetch(
            `${API_BASE_URL}/predict`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(studentData)
            }
        );

        const responseData = await response.json();

        if (!response.ok) {

            throw new Error(
                responseData.detail
                    ? JSON.stringify(responseData.detail)
                    : "Prediction request failed."
            );
        }

        const score =
            responseData.predicted_mental_health_score;

        if (
            typeof score !== "number" ||
            !Number.isFinite(score)
        ) {
            throw new Error(
                "Invalid prediction received from server."
            );
        }

        showResult(score, studentData);

    } catch (error) {

        console.error("Prediction error:", error);

        loadingPanel.hidden = true;
        assessmentPanel.hidden = false;
        resultsPanel.hidden = true;

        formError.textContent =
            "Unable to generate prediction: " + error.message;

        formError.hidden = false;

        assessmentPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } finally {

        predictButton.disabled = false;
    }
});


// ==========================================
// EDIT ANSWERS
// ==========================================

editAnswersButton.addEventListener("click", () => {

    resultsPanel.hidden = true;
    assessmentPanel.hidden = false;

    assessmentPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


// ==========================================
// NEW ASSESSMENT
// ==========================================

newAssessmentButton.addEventListener("click", () => {

    form.reset();

    latestPrediction = null;
    latestStudentData = null;

    resultsPanel.hidden = true;
    loadingPanel.hidden = true;
    assessmentPanel.hidden = false;

    formError.hidden = true;

    assessmentPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});


// ==========================================
// DOWNLOAD REPORT
// ==========================================

downloadButton.addEventListener("click", () => {

    if (latestPrediction === null || !latestStudentData) {
        return;
    }

    const report = `
MINDSCOPE - STUDENT WELLNESS AI
================================

ASSESSMENT RESULT

Predicted Mental Health Score:
${latestPrediction.toFixed(2)}

ASSESSMENT DETAILS
------------------

Age: ${latestStudentData.age}
Gender: ${latestStudentData.gender}
Country: ${latestStudentData.country}
Academic Level: ${latestStudentData.academic_level}

Most Used Platform: ${latestStudentData.most_used_platform}
Purpose of Use: ${latestStudentData.purpose_of_use}
Daily Usage: ${latestStudentData.avg_daily_usage_hours} hours
Daily Unlocks: ${latestStudentData.daily_unlocks}

Study Hours: ${latestStudentData.study_hours}
Physical Activity: ${latestStudentData.physical_activity_hours} hours
Sleep: ${latestStudentData.sleep_hours_per_night} hours
Stress Level: ${latestStudentData.stress_level}

IMPORTANT DISCLAIMER
--------------------

This is an experimental machine-learning estimate,
not a medical diagnosis or clinical assessment.

The official score range and direction of interpretation
have not yet been independently verified.

Generated: ${new Date().toLocaleString()}

MindScope - Student Wellness AI
`;

    const blob = new Blob(
        [report],
        { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "MindScope_Assessment_Report.txt";

    document.body.appendChild(link);

    link.click();
    link.remove();

    URL.revokeObjectURL(url);
});
