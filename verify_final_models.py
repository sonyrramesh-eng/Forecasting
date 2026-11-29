import pandas as pd

fair = pd.read_csv("outputs/fair_model_comparison_predictions.csv")
seasonal = pd.read_csv("outputs/seasonal_model_predictions.csv")

fair["Month"] = pd.to_datetime(fair["Month"])
seasonal["Month"] = pd.to_datetime(seasonal["Month"])

check = fair.merge(
    seasonal,
    on=["District", "Month"],
    how="inner"
)

mismatches = (
    check["Actual_cases_separate"] != check["Actual_cases"]
).sum()

print("Matched records:", len(check))
print("Actual-value mismatches:", mismatches)

if len(check) == 496 and mismatches == 0:
    print("VERIFICATION PASSED")
else:
    print("VERIFICATION NEEDS REVIEW")
