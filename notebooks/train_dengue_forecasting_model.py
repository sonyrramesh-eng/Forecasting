
import os
import re
import joblib
import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Load the common-period integrated dataset
df = pd.read_csv(
    "outputs/karnataka_dengue_rainfall_common_period_all.csv"
)

df["Month"] = pd.to_datetime(df["Month"])

# Convert relevant columns to numeric
for col in ["monthly_dengue_cases", "monthly_rainfall_total_mm"]:
    df[col] = pd.to_numeric(df[col], errors="coerce")

# Prepare output folders
os.makedirs("outputs/models", exist_ok=True)

metrics = []
all_predictions = []

# Monthly calendar
calendar = pd.date_range(
    start="2017-01-01",
    end="2024-06-01",
    freq="MS"
)

# Train a separate model for each district
for district in sorted(df["District"].dropna().unique()):

    if district == "VIJAYANAGAR":
        print(f"Skipping {district}: insufficient historical data")
        continue

    district_df = (
        df[df["District"] == district]
        .set_index("Month")
        .sort_index()
    )

    # Create a continuous monthly timeline.
    # Missing values remain missing, not zero.
    district_df = district_df.reindex(calendar)

    dengue = district_df["monthly_dengue_cases"]
    rainfall = district_df["monthly_rainfall_total_mm"]

    # Predict next month's dengue cases
    model_data = pd.DataFrame(index=calendar)

    model_data["dengue_lag_1"] = dengue
    model_data["dengue_lag_2"] = dengue.shift(1)
    model_data["dengue_lag_3"] = dengue.shift(2)

    model_data["rainfall_lag_1"] = rainfall
    model_data["rainfall_lag_2"] = rainfall.shift(1)
    model_data["rainfall_lag_3"] = rainfall.shift(2)

    model_data["target"] = dengue.shift(-1)
    model_data["target_month"] = pd.Series(
        calendar, index=calendar
    ).shift(-1)

    model_data = model_data.dropna()

    # Require enough observations for training and testing
    if len(model_data) < 30:
        print(f"Skipping {district}: insufficient usable observations")
        continue

    features = [
        "dengue_lag_1",
        "dengue_lag_2",
        "dengue_lag_3",
        "rainfall_lag_1",
        "rainfall_lag_2",
        "rainfall_lag_3"
    ]

    X = model_data[features]
    y = model_data["target"]

    # Chronological 80:20 split
    split_index = int(len(model_data) * 0.8)

    X_train = X.iloc[:split_index]
    X_test = X.iloc[split_index:]

    y_train = y.iloc[:split_index]
    y_test = y.iloc[split_index:]

    # Train Random Forest
    model = RandomForestRegressor(
        n_estimators=300,
        max_depth=5,
        min_samples_leaf=2,
        random_state=42
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    # Previous month's dengue cases as a simple baseline
    baseline_predictions = X_test["dengue_lag_1"].to_numpy()

    # Evaluation
    mae = mean_absolute_error(y_test, predictions)

    rmse = np.sqrt(
        mean_squared_error(y_test, predictions)
    )

    r2 = r2_score(y_test, predictions)

    baseline_mae = mean_absolute_error(
        y_test, baseline_predictions
    )

    metrics.append({
        "District": district,
        "Training_observations": len(X_train),
        "Testing_observations": len(X_test),
        "MAE": mae,
        "RMSE": rmse,
        "R2": r2,
        "Baseline_MAE": baseline_mae
    })

    # Save model
    safe_name = re.sub(r"[^A-Za-z0-9_]+", "_", district)

    joblib.dump(
        model,
        f"outputs/models/{safe_name}_random_forest.pkl"
    )

    # Save test predictions
    district_predictions = pd.DataFrame({
        "District": district,
        "Month": model_data["target_month"].iloc[split_index:].values,
        "Actual_cases": y_test.values,
        "Predicted_cases": predictions,
        "Baseline_predictions": baseline_predictions
    })

    all_predictions.append(district_predictions)

    print(
        f"{district}: MAE={mae:.2f}, "
        f"RMSE={rmse:.2f}, R2={r2:.3f}"
    )

# Save evaluation results
metrics_df = pd.DataFrame(metrics)

metrics_df.to_csv(
    "outputs/district_forecasting_model_metrics.csv",
    index=False
)

if all_predictions:
    predictions_df = pd.concat(
        all_predictions, ignore_index=True
    )

    predictions_df.to_csv(
        "outputs/district_forecasting_predictions.csv",
        index=False
    )

print("\n========== FORECASTING SUMMARY ==========")
print("Districts trained:", len(metrics_df))
print(metrics_df.to_string(index=False))

print("\nModels and evaluation files saved successfully!")
