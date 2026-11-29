# Karnataka Dengue Trend Analysis and Outbreak Forecasting

## Project Overview

This project focuses on analyzing historical dengue cases in Karnataka, India, and exploring the relationship between dengue trends and rainfall patterns.

It combines data analytics, exploratory data analysis (EDA), statistical correlation analysis, and machine learning to understand dengue trends and experiment with monthly dengue forecasting.

An interactive Streamlit dashboard, DengueWATCH, presents the project's data analysis, district-level insights, rainfall signals, and forecasting results.

## Objectives

- Analyze historical dengue cases across Karnataka.
- Study dengue trends across 31 districts.
- Investigate data quality issues and reporting gaps.
- Analyze rainfall patterns and their relationship with dengue cases.
- Explore whether rainfall information improves dengue forecasting.
- Develop and evaluate machine learning forecasting models.
- Build an interactive dashboard to visualize findings.

## Dataset Details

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

## Technologies Used

- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn
- Plotly
- Streamlit
- PyDeck

## Project Methodology

### 1. Data Collection
Collected historical dengue and rainfall datasets for Karnataka.

### 2. Data Cleaning and Preparation
- Inspected missing values and duplicate records.
- Investigated conflicting district-date records.
- Standardized district names.
- Prepared district-level rainfall data.
- Integrated dengue and rainfall datasets.
- Examined reporting completeness and data quality.

### 3. Exploratory Data Analysis
- Monthly and yearly dengue trend analysis.
- Monthly rainfall trend analysis.
- District-wise dengue analysis.
- Dengue and rainfall comparisons.
- District-level rainfall lag correlation analysis.
- Seasonality-adjusted correlation analysis.

### 4. Machine Learning and Forecasting

Developed and evaluated multiple forecasting approaches.

The final model comparison includes:

1. Baseline Model
2. District-wise Random Forest Regression
3. Combined Random Forest Regression
4. Seasonal Random Forest Regression

The Random Forest models were evaluated using chronological test data.

### 5. Model Evaluation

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
- Both Random Forest approaches performed better than the baseline across all three evaluation metrics.

All four models were compared on the same 496 test records, and the actual values were verified with zero mismatches.

The results indicate that Random Forest models improved prediction performance over the baseline in this experiment. However, the R² values indicate that further improvements are needed.

### 6. Dashboard Development

Developed DengueWATCH, an interactive Streamlit dashboard with six sections:

- **Command Center:** Overview of dengue cases, suspected cases, deaths, and district coverage.
- **Dengue Trends:** Monthly dengue trends and case composition.
- **District Intelligence:** Interactive Karnataka district map and district-level insights.
- **Rainfall Signals:** Rainfall trends and validated lag correlations.
- **Forecast Lab:** Actual versus predicted cases and final machine learning model comparison.
- **Data Explorer:** Search, inspect, filter, and download project data.

## Project Structure

```