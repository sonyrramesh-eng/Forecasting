import pandas as pd
import numpy as np

from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

df = pd.read_csv("outputs/combined_model_predictions.csv")

results = []

for district, group in df.groupby("District"):

    actual = group["Actual_cases"]
    predicted = group["Predicted_cases"]

    results.append({
        "District": district,
        "Test_months": len(group),
        "MAE": mean_absolute_error(actual, predicted),
        "RMSE": np.sqrt(mean_squared_error(actual, predicted)),
        "R2": r2_score(actual, predicted)
            if len(group) >= 2 else None
    })

results_df = pd.DataFrame(results)

results_df.to_csv(
    "outputs/combined_model_district_metrics.csv",
    index=False
)

print("\n========== COMBINED MODEL: DISTRICT RESULTS ==========")
print(results_df.round(3).to_string(index=False))

print("\nDistrict evaluation saved successfully!")