import pandas as pd
import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

original = pd.read_csv("outputs/district_forecasting_predictions.csv")
seasonal = pd.read_csv("outputs/seasonal_model_predictions.csv")

original["Month"] = pd.to_datetime(original["Month"])
seasonal["Month"] = pd.to_datetime(seasonal["Month"])

comparison = original.merge(
    seasonal,
    on=["District", "Month"],
    suffixes=("_original", "_seasonal")
)

actual = comparison["Actual_cases_original"]

print("Common test records:", len(comparison))

for name, column in [
    ("Original District-wise RF", "Predicted_cases"),
    ("Seasonal District-wise RF", "Seasonal_predictions")
]:
    predictions = comparison[column]
    print(f"\n{name}")
    print("MAE:", round(mean_absolute_error(actual, predictions), 3))
    print("RMSE:", round(np.sqrt(mean_squared_error(actual, predictions)), 3))
    print("R2:", round(r2_score(actual, predictions), 3))

comparison.to_csv("outputs/original_vs_seasonal_comparison.csv", index=False)

print("\nComparison saved!")