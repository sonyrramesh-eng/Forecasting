
import pandas as pd

# Load the integrated common-period dataset
df = pd.read_csv(
    "outputs/karnataka_dengue_rainfall_common_period_all.csv"
)

df["Month"] = pd.to_datetime(df["Month"])

# Exclude VijayANAGAR from this initial comparison
df = df[df["District"] != "VIJAYANAGAR"].copy()

# Convert numeric columns
df["monthly_dengue_cases"] = pd.to_numeric(
    df["monthly_dengue_cases"], errors="coerce"
)

df["monthly_rainfall_total_mm"] = pd.to_numeric(
    df["monthly_rainfall_total_mm"], errors="coerce"
)

results = []

# Analyze each district separately
for district, group in df.groupby("District"):

    group = group.set_index("Month").sort_index()

    # Create a continuous monthly calendar.
    # Missing months remain missing; they are NOT treated as zero.
    calendar = pd.date_range(
        start="2017-01-01",
        end="2024-06-01",
        freq="MS"
    )

    group = group.reindex(calendar)

    dengue = group["monthly_dengue_cases"]
    rainfall = group["monthly_rainfall_total_mm"]

    for lag in range(4):

        # Lag 0 = same-month rainfall
        # Lag 1 = previous-month rainfall
        rainfall_lagged = rainfall.shift(lag)

        valid = pd.concat(
            [dengue, rainfall_lagged], axis=1
        ).dropna()

        correlation = (
            valid.iloc[:, 0].corr(valid.iloc[:, 1])
            if len(valid) >= 24 else None
        )

        results.append({
            "District": district,
            "rainfall_lag_months": lag,
            "correlation": correlation,
            "valid_month_pairs": len(valid)
        })

# Save district-wise results
results_df = pd.DataFrame(results)

results_df.to_csv(
    "outputs/district_rainfall_dengue_lag_correlations.csv",
    index=False
)

# Summarize correlations across districts
summary = (
    results_df.groupby("rainfall_lag_months")
    .agg(
        average_correlation=("correlation", "mean"),
        median_correlation=("correlation", "median"),
        districts_analyzed=("correlation", "count"),
        average_valid_pairs=("valid_month_pairs", "mean")
    )
    .reset_index()
)

summary.to_csv(
    "outputs/rainfall_dengue_lag_summary.csv",
    index=False
)

print("\n========== RAINFALL-DENGUE LAG ANALYSIS ==========")
print(summary.to_string(index=False))

print("\nFiles saved successfully!")
