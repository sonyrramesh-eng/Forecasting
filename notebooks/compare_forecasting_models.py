
import pandas as pd
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

separate = pd.read_csv(
    "outputs/district_forecasting_predictions.csv"
)

combined = pd.read_csv(
    "outputs/combined_model_predictions.csv"
)

separate["Month"] = pd.to_datetime(separate["Month"])
combined["Month"] = pd.to_datetime(combined["target_month"])

# Match district and month so both models use identical test records
comparison = separate.merge(
    combined,
    on=["District", "Month"],
    suffixes=("_separate", "_combined")
)

print("Common test records:", len(comparison))

results = []

for model_name, column in [
    ("District-wise Random Forest", "Predicted_cases_separate"),
    ("Combined Random Forest", "Predicted_cases_combined")
]:
    actual = comparison["Actual_cases_separate"]
    predicted = comparison[column]

    results.append({
        "Model": model_name,
        "MAE": mean_absolute_error(actual, predicted),
        "RMSE": np.sqrt(mean_squared_error(actual, predicted)),
        "R2": r2_score(actual, predicted)
    })

print("\n========== FAIR MODEL COMPARISON ==========")
print(pd.DataFrame(results).round(3).to_string(index=False))

comparison.to_csv(
    "outputs/fair_model_comparison_predictions.csv",
    index=False
)

print("\nComparison saved successfully!")
