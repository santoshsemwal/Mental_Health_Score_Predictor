
// MindScope Student Mental Health Predictor

// Deployed FastAPI backend URL
const API_BASE_URL =
    "https://mental-health-score-predictor-fyly.onrender.com";

// Get the student assessment form
const form =
    document.querySelector("#assessmentForm") ||
    document.querySelector("#studentForm") ||
    document.querySelector("form");

if (!form) {
    console.error("Assessment form not found. Check your HTML form element.");
}

// Create status and result containers
function createElement(id, parent) {
    let element = document.getElementById(id);

    if (!element) {
        element = document.createElement("div");
        element.id = id;
        parent.appendChild(element);
    }

    return element;
}

const resultBox = createElement("predictionResult", form || document.body);
const statusBox = createElement("apiStatus", form || document.body);

resultBox.setAttribute("aria-live", "polite");
statusBox.setAttribute("role", "status");

resultBox.style.marginTop = "20px";
statusBox.style.marginTop = "10px";

// Read and prepare form data
function getStudentData() {
    const formData = new FormData(form);

    return {
        age: Number(formData.get("age")),
        gender: formData.get("gender"),
        country: formData.get("country"),
        academic_level: formData.get("academic_level"),
        most_used_platform: formData.get("most_used_platform"),
        purpose_of_use: formData.get("purpose_of_use"),
        avg_daily_usage_hours: Number(
            formData.get("avg_daily_usage_hours")
        ),
        daily_unlocks: Number(formData.get("daily_unlocks")),
        study_hours: Number(formData.get("study_hours")),
        physical_activity_hours: Number(
            formData.get("physical_activity_hours")
        ),
        sleep_hours_per_night: Number(
            formData.get("sleep_hours_per_night")
        ),
        stress_level: formData.get("stress_level")
    };
}

// Display prediction
function showResult(score) {
    resultBox.innerHTML = `
        <h2>Your Prediction Result</h2>
        <h1>${score.toFixed(2)}</h1>
        <p>
            Your predicted mental health score is ${score.toFixed(2)}.
        </p>
        <p>
            This is an ML-based estimate, not a medical diagnosis.
        </p>
        <button type="button" id="newAssessment">
            Take Another Assessment
        </button>
    `;

    resultBox.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    document
        .getElementById("newAssessment")
        .addEventListener("click", () => {
            form.reset();
            resultBox.innerHTML = "";
            statusBox.textContent = "";

            form.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
}

// Handle form submission
if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!form.reportValidity()) {
            return;
        }

        const submitButton = form.querySelector(
            'button[type="submit"], input[type="submit"]'
        );

        const originalText = submitButton
            ? submitButton.textContent
            : "";

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "Predicting...";
        }

        resultBox.innerHTML = "";

        statusBox.textContent =
            "Connecting to prediction server. Please wait...";

        try {
            const studentData = getStudentData();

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
                throw new Error("Invalid prediction received from API.");
            }

            statusBox.textContent =
                "Prediction completed successfully!";

            showResult(score);

        } catch (error) {
            console.error("Prediction error:", error);

            statusBox.textContent =
                "Unable to get prediction: " + error.message;

            resultBox.innerHTML = `
                <p>
                    Please check your internet connection and try again.
                    If the server has been sleeping, wait for it to wake up.
                </p>
            `;

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent =
                    originalText || "Predict";
            }
        }
    });
}
