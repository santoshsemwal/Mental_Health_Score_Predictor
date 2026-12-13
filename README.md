# 🧠 MentalScope – Student Wellness AI

**An ML-powered web application that predicts a numerical student mental-health-related score using lifestyle, academic and social media usage information.**

MentalScope explores patterns between students' digital habits, daily routines and a mental-health-related target score using machine learning.

> **Disclaimer:** This is an educational machine learning project. Its predictions are experimental estimates, not medical assessments, diagnoses or substitutes for professional mental-health care.

## 🌐 Live Demo

| Resource | Link |
|---|---|
| Live Application | https://mental-health-score-predictor-1-2bfp.onrender.com/ |
| Backend API | https://mental-health-score-predictor-fyly.onrender.com |
| API Documentation | https://mental-health-score-predictor-fyly.onrender.com/docs |
| GitHub Repository | https://github.com/santoshsemwal/Mental_Health_Score_Predictor |

## ✨ Features

- Student lifestyle and social media assessment.
- Machine learning-based numerical score prediction.
- Linear Regression and Random Forest experimentation.
- Interactive frontend and responsive design.
- FastAPI backend with Pydantic validation.
- Sleep, stress, academic and physical activity inputs.
- Downloadable prediction report.
- Cloud deployment using Render.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Data Processing | Pandas, NumPy |
| Machine Learning | Scikit-learn |
| Algorithms | Linear Regression, Random Forest Regressor |
| Backend | FastAPI |
| Frontend | HTML, CSS, JavaScript |
| Model Serialization | Joblib |
| API Validation | Pydantic |
| Deployment | Render |
| Version Control | Git, GitHub |

## 📊 Dataset Information

The project uses the **Student Social Media and Mental Health Impact** dataset.

- Original dataset size: 5,000 records.
- Number of features: 13.
- Target variable: `Mental_Health_Score`.
- Duplicate records removed: 2.
- Records after duplicate removal: 4,998.

### Input features

1. Age
2. Gender
3. Country
4. Academic Level
5. Most Used Platform
6. Purpose of Use
7. Average Daily Usage Hours
8. Daily Unlocks
9. Study Hours
10. Physical Activity Hours
11. Sleep Hours Per Night
12. Stress Level

**Target:** `Mental_Health_Score`

Dataset source: [Student Social Media & Mental Health Impact – Kaggle](https://www.kaggle.com/datasets/shivasingh4945/student-social-media-and-mental-health-impact).

## 🧹 Data Preprocessing

The following preprocessing steps were performed:

- Inspected dataset structure and data types.
- Checked missing values and duplicate records.
- Removed duplicate rows.
- Identified outliers using the IQR method.
- Corrected negative physical activity values by clipping them to zero.
- Grouped less frequent countries into an `Other` category.
- Prepared numerical and categorical features for model training.
- Used a preprocessing pipeline to combine transformations with machine learning models.

## 🧠 Machine Learning Models

Three regression model configurations were evaluated.

### 1. Linear Regression

Used as a baseline regression algorithm to understand the relationship between input features and the target score.

### 2. Random Forest Regressor

An ensemble algorithm that combines multiple decision trees to learn complex patterns in the data.

### 3. Tuned Random Forest Regressor

Hyperparameter tuning was performed using `RandomizedSearchCV` with:

- 15 randomized parameter combinations.
- 5-fold cross-validation.
- R² as the model selection metric.
- `random_state=42`.

## 🏆 Model Performance Comparison

All three models were evaluated on the same held-out test set.

### Evaluation methodology

- Training data: 70%
- Testing data: 30%
- Train-test split: `random_state=42`
- Problem type: Regression

| Model | Training R² | Testing R² | MAE | RMSE |
|---|---:|---:|---:|---:|
| Linear Regression | 0.7237 | 0.7398 | 0.5362 | 0.6760 |
| Random Forest (Default) | 0.9809 | **0.8780** | **0.3465** | **0.4629** |
| Random Forest (Tuned) | 0.9547 | 0.8652 | 0.3687 | 0.4865 |

### Understanding the evaluation metrics

- **R² Score:** Measures the proportion of target variance explained by the model. A higher value indicates better fit.
- **MAE (Mean Absolute Error):** Measures the average absolute difference between actual and predicted values. Lower is better.
- **RMSE (Root Mean Squared Error):** Measures prediction error while penalizing larger errors more heavily. Lower is better.

### Why was Random Forest selected?

The default Random Forest Regressor achieved:

- Test R² of **0.8780**.
- MAE of **0.3465**.
- RMSE of **0.4629**.

It outperformed Linear Regression and the tuned Random Forest on all three reported test metrics.

Therefore, the default Random Forest pipeline was selected for deployment and saved as `Mental_Health_Model.pkl`.

**Note:** The training R² of 0.9809 compared with test R² of 0.8780 indicates a performance gap and possible overfitting. Further validation on independent data would be useful.

## ⚙️ How the Application Works

1. Student enters information through the frontend.
2. JavaScript collects the submitted information.
3. Frontend sends a POST request to the FastAPI backend.
4. FastAPI validates the input using Pydantic.
5. Backend prepares the features in the expected format.
6. The trained Random Forest pipeline generates a prediction.
7. API returns the predicted numerical score.
8. Frontend displays the result.

### System Architecture

```text
              STUDENT
                 |
                 v
         FRONTEND APPLICATION
            HTML / CSS / JS
                 |
                 | POST /predict
                 v
           FASTAPI BACKEND
                 |
                 v
        INPUT VALIDATION
         AND PREPARATION
                 |
                 v
          TRAINED ML PIPELINE
        Mental_Health_Model.pkl
                 |
                 v
          PREDICTED SCORE
                 |
                 v
         RESULTS DASHBOARD
```

## 🔌 API Documentation

### Prediction Endpoint

**POST** `/predict`

The API accepts student information in JSON format and returns a numerical prediction.

Example response:

```json
{
  "predicted_mental_health_score": 7.48
}
```

The example value is illustrative, not an evaluation result or clinical interpretation.

API documentation: https://mental-health-score-predictor-fyly.onrender.com/docs

## 📂 Project Structure

```text
Mental_Health_Score_Predictor/
│
├── main.py
├── index.html
├── style.css
├── script.js
├── requirements.txt
├── .python-version
├── Mental_Health_Model.pkl
└── README.md
```

## 🚀 Local Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/santoshsemwal/Mental_Health_Score_Predictor.git
```

### 2. Navigate into the project

```bash
cd Mental_Health_Score_Predictor
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

### 4. Activate the environment on Windows

```bash
venv\Scripts\activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the backend

```bash
uvicorn main:app --reload
```

### 7. Open API documentation

```text
http://127.0.0.1:8000/docs
```

Keep `Mental_Health_Model.pkl` in the location expected by `main.py`. The serialized model requires compatible Python library versions.

## ⚠️ Limitations

- Model predictions depend on the quality and representativeness of the dataset.
- Self-reported inputs may contain inaccuracies.
- The difference between training and test performance suggests possible overfitting.
- Model performance may vary across different student populations.
- Correlation and learned patterns do not establish causation.
- The model has not been clinically validated.
- A numerical prediction cannot determine an individual's mental-health condition.



## 📚 Key Learning Outcomes

- Data cleaning and exploratory data analysis.
- Feature preprocessing and transformation.
- Regression model training and evaluation.
- Random Forest and hyperparameter tuning.
- Cross-validation using Scikit-learn.
- Saving and loading models with Joblib.
- Building REST APIs using FastAPI.
- Connecting frontend and backend applications.
- Deploying machine learning applications using Render.



⭐ If you find this project interesting, consider starring the repository!

**MindScope – Exploring Student Digital Habits Through Machine Learning.**
