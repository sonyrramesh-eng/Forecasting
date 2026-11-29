# DengueWATCH - Karnataka Dengue Trend Analysis and Outbreak Forecasting

## 1. Project Overview

DengueWATCH is a data analytics and machine learning project focused on analyzing historical dengue cases in Karnataka, India, and exploring the relationship between dengue trends and rainfall patterns.

The project combines data collection, data cleaning, exploratory data analysis (EDA), statistical correlation analysis, and machine learning to understand dengue patterns and experiment with monthly dengue forecasting.

An interactive dashboard presents dengue trends, district-level insights, rainfall signals, and forecasting results.

## 2. Project Objectives

- Analyze historical dengue cases across Karnataka.
- Study dengue trends across 31 districts.
- Investigate data quality issues and reporting gaps.
- Analyze rainfall patterns and their relationship with dengue cases.
- Explore whether rainfall information improves dengue forecasting.
- Develop and evaluate machine learning forecasting models.
- Build an interactive dashboard to visualize findings.

## 3. Dataset Details

### Dengue Dataset

- Disease: Dengue
- Region: Karnataka, India
- Data frequency: Daily district-level records
- Source file: `ka-dengue-daily-summary.csv`
- Study period: 2017–2024

### Rainfall Dataset

- Region: Karnataka, India
- Period: 2017–2025
- Data frequency: Daily station-level observations
- Processed into district-level daily rainfall measurements.

The dengue and rainfall datasets were standardized and integrated using district names and dates.

## 4. Technologies Used

- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn
- Plotly
- Streamlit
- FastAPI
- React
- TypeScript
- PyDeck

## 5. Project Methodology

### 5.1 Data Collection

Collected historical dengue and rainfall datasets for Karnataka.

### 5.2 Data Cleaning and Preparation

- Inspected missing values and duplicate records.
- Investigated conflicting district-date records.
- Standardized district names.
- Prepared district-level rainfall data.
- Integrated dengue and rainfall datasets.
- Examined reporting completeness and data quality.

### 5.3 Exploratory Data Analysis

- Monthly and yearly dengue trend analysis.
- Monthly rainfall trend analysis.
- District-wise dengue analysis.
- Dengue and rainfall comparisons.
- District-level rainfall lag correlation analysis.
- Seasonality-adjusted correlation analysis.

### 5.4 Machine Learning and Forecasting

Developed and evaluated multiple forecasting approaches:

1. Baseline Model
2. District-wise Random Forest Regression
3. Combined Random Forest Regression
4. Seasonal Random Forest Regression

The Random Forest models were evaluated using chronological test data.

### 5.5 Model Evaluation

The models were compared using:

- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)
- R-squared (R²)

#### Final Model Comparison

| Model | MAE | RMSE | R² | Records |
|---|---:|---:|---:|---:|
| Baseline | 14.296 | 28.583 | -0.065 | 496 |
| District-wise Random Forest | 12.881 | 24.133 | 0.240 | 496 |
| Combined Random Forest | 13.597 | 25.017 | 0.184 | 496 |
| Seasonal Random Forest | 12.806 | 24.388 | 0.224 | 496 |

#### Evaluation Findings

- Seasonal Random Forest achieved the lowest MAE of 12.806.
- District-wise Random Forest achieved the lowest RMSE of 24.133.
- District-wise Random Forest achieved the highest R² score of 0.240.
- All three Random Forest approaches performed better than the baseline across the three evaluation metrics.

All four models were compared on the same 496 test records. Actual values were verified with zero mismatches.

The results indicate improved prediction performance over the baseline in this experiment. However, the R² values indicate that further improvements are needed.

## 6. DengueWATCH Dashboard

Developed an interactive Streamlit dashboard with six sections:

1. **Command Center:** Overview of dengue cases, suspected cases, deaths, and district coverage.
2. **Dengue Trends:** Monthly dengue trends and case composition.
3. **District Intelligence:** Karnataka district map and district-level insights.
4. **Rainfall Signals:** Rainfall trends and lag correlations.
5. **Forecast Lab:** Actual versus predicted cases and final machine learning model comparison.
6. **Data Explorer:** Search, inspect, filter, and download project data.

## 7. Application Architecture

The project contains three main application components:

- **Streamlit Dashboard (`dashboard/`):** Interactive data visualization and forecasting interface.
- **FastAPI Backend (`api/`):** REST API for serving project data, district information, trends, and forecasting results.
- **React Frontend (`web/`):** Web-based frontend that communicates with the FastAPI backend.

The project uses existing processed datasets and saved model artifacts.

## 8. Project Structure

```text
Forecasting/
│
├── api/                    # FastAPI backend and API tests
│
├── dashboard/              # Streamlit dashboard
│
├── data/
│   ├── raw/                # Original datasets
│   └── processed/          # Processed datasets
│
├── models/                 # Model-related project code
│
├── notebooks/              # Data preparation, EDA and ML scripts
│
├── outputs/
│   ├── dengue_eda/         # EDA outputs
│   └── models/             # Trained forecasting models
│
├── web/                    # React frontend
│
├── compare_final_models.py
├── split_rainfall.py
├── verify_final_models.py
├── requirements.txt
├── .gitignore
└── README.md
```

## 9. How to Run the Project

### Step 1: Install Python Dependencies

From the project root directory:

```bash
python -m pip install -r requirements.txt
```

### Step 2: Run the Streamlit Dashboard

```bash
streamlit run dashboard/app.py
```

### Step 3: Run the FastAPI Backend

Open another terminal from the project root:

```bash
python -m pip install -r api/requirements.txt
python -m uvicorn api.main:app --reload
```

The API will be available at:

- API: http://127.0.0.1:8000
- Interactive API documentation: http://127.0.0.1:8000/docs

### Step 4: Run the React Frontend

Open another terminal:

```bash
cd web
npm install
npm run dev
```

## 10. Testing

Run the API tests from the project root:

```bash
python -m pytest api/tests -q
```

## 11. Project Limitations

- Historical reporting gaps and incomplete district coverage may affect analysis.
- Rainfall and dengue correlations do not establish causation.
- Forecasting results are experimental and require further validation.
- The models are not clinically validated outbreak prediction systems.

## 12. Conclusion

DengueWATCH combines data analytics, rainfall analysis, machine learning, and interactive visualization to study dengue trends across Karnataka.

The project demonstrates how historical public-health and environmental data can be used to explore patterns and develop experimental forecasting models.
