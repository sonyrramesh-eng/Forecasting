import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

df = pd.read_csv("outputs/fair_model_comparison_predictions.csv")

models = {
    "Baseline": ("Actual_cases_separate", "Baseline_predictions_separate"),
    "District-wise Random Forest": ("Actual_cases_separate", "Predicted_cases_separate"),
    "Combined Random Forest": ("Actual_cases_combined", "Predicted_cases_combined"),
}

seasonal = pd.read_csv("outputs/seasonal_model_predictions.csv")

df["Month"] = pd.to_datetime(df["Month"])
seasonal["Month"] = pd.to_datetime(seasonal["Month"])

df = df.merge(
    seasonal,
    on=["District", "Month"],
    how="inner"
)

models["Seasonal Random Forest"] = (
    "Actual_cases_separate", "Seasonal_predictions"
)

results = []

for name, (actual, predicted) in models.items():
    valid = df[[actual, predicted]].dropna()
    results.append({
        "Model": name,
        "MAE": mean_absolute_error(valid[actual], valid[predicted]),
        "RMSE": mean_squared_error(valid[actual], valid[predicted]) ** 0.5,
        "R2": r2_score(valid[actual], valid[predicted]),
        "Records": len(valid)
    })

result = pd.DataFrame(results)
print(result.round(3).to_string(index=False))
result.to_csv("outputs/final_model_comparison.csv", index=False)
print("\nSaved: outputs/final_model_comparison.csv")
