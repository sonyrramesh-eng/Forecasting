
import pandas as pd
import numpy as np

from sklearn.ensemble import RandomForestRegressor
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

# Load data
df = pd.read_csv(
    "outputs/karnataka_dengue_rainfall_common_period_all.csv"
)

df["Month"] = pd.to_datetime(df["Month"])

for col in ["monthly_dengue_cases", "monthly_rainfall_total_mm"]:
    df[col] = pd.to_numeric(df[col], errors="coerce")

calendar = pd.date_range(
    "2017-01-01", "2024-06-01", freq="MS"
)

records = []

# Prepare monthly features for each district
for district in sorted(df["District"].dropna().unique()):

    if district == "VIJAYANAGAR":
        continue

    part = (
        df[df["District"] == district]
        .set_index("Month")
        .sort_index()
        .reindex(calendar)
    )

    dengue = part["monthly_dengue_cases"]
    rainfall = part["monthly_rainfall_total_mm"]

    features = pd.DataFrame(index=calendar)

    features["District"] = district
    features["month_number"] = calendar.month

    features["dengue_lag_1"] = dengue
    features["dengue_lag_2"] = dengue.shift(1)
    features["dengue_lag_3"] = dengue.shift(2)

    features["rainfall_lag_1"] = rainfall
    features["rainfall_lag_2"] = rainfall.shift(1)
    features["rainfall_lag_3"] = rainfall.shift(2)

    features["target"] = dengue.shift(-1)
    features["target_month"] = calendar.to_series(
        index=calendar
    ).shift(-1)

    features = features.dropna()
    records.append(features.reset_index(drop=True))

data = pd.concat(records, ignore_index=True)

# Chronological split using target month
dates = sorted(data["target_month"].unique())
cutoff = dates[int(len(dates) * 0.8)]

train = data[data["target_month"] < cutoff]
test = data[data["target_month"] >= cutoff]

feature_columns = [
    "District",
    "month_number",
    "dengue_lag_1",
    "dengue_lag_2",
    "dengue_lag_3",
    "rainfall_lag_1",
    "rainfall_lag_2",
    "rainfall_lag_3"
]

X_train = train[feature_columns]
X_test = test[feature_columns]

y_train = train["target"]
y_test = test["target"]

# Encode district names and train the model
preprocessor = ColumnTransformer([
    ("district", OneHotEncoder(handle_unknown="ignore"), ["District"])
], remainder="passthrough")

model = Pipeline([
    ("preprocessor", preprocessor),
    ("random_forest", RandomForestRegressor(
        n_estimators=300,
        max_depth=6,
        min_samples_leaf=3,
        random_state=42
    ))
])

model.fit(X_train, y_train)

predictions = model.predict(X_test)

# Evaluation
mae = mean_absolute_error(y_test, predictions)
rmse = np.sqrt(mean_squared_error(y_test, predictions))
r2 = r2_score(y_test, predictions)

baseline = X_test["dengue_lag_1"].to_numpy()
baseline_mae = mean_absolute_error(y_test, baseline)

print("\n========== COMBINED MODEL RESULTS ==========")
print("Training records:", len(train))
print("Testing records:", len(test))
print("Test period starts:", cutoff)
print("MAE:", round(mae, 3))
print("RMSE:", round(rmse, 3))
print("R2:", round(r2, 3))
print("Baseline MAE:", round(baseline_mae, 3))

# Save predictions
output = test[["District", "target_month"]].copy()
output["Actual_cases"] = y_test.values
output["Predicted_cases"] = predictions
output["Baseline_predictions"] = baseline

output.to_csv(
    "outputs/combined_model_predictions.csv",
    index=False
)

# Save trained model
import joblib
joblib.dump(model, "outputs/combined_dengue_model.pkl")

print("\nCombined model and predictions saved!")
