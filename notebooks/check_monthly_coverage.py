import pandas as pd

df = pd.read_csv(
    "outputs/karnataka_dengue_rainfall_analysis_dataset.csv"
)

coverage = (
    df.groupby("District")
    .agg(
        matched_months=("Month", "nunique"),
        total_dengue_cases=("monthly_dengue_cases", "sum"),
        average_rainfall=("average_daily_rainfall_mm", "mean")
    )
    .reset_index()
)

coverage["missing_months"] = 90 - coverage["matched_months"]

print("\n========== DISTRICT-WISE DATA COVERAGE ==========")
print(coverage.to_string(index=False))

coverage.to_csv(
    "outputs/district_monthly_coverage.csv",
    index=False
)

print("\nCoverage report saved successfully!")