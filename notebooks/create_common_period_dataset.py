import pandas as pd

# Read the integrated dataset
df = pd.read_csv(
    "outputs/karnataka_dengue_rainfall_monthly.csv"
)

# Keep the common date period
df["Month"] = pd.to_datetime(df["Month"])

df = df[
    (df["Month"] >= "2017-01-01")
    & (df["Month"] <= "2024-06-30")
].copy()

# Save all records within the common period
df.to_csv(
    "outputs/karnataka_dengue_rainfall_common_period_all.csv",
    index=False
)

# Keep only district-months with both dengue and rainfall data
matched = df[df["_merge"] == "both"].copy()

matched.to_csv(
    "outputs/karnataka_dengue_rainfall_analysis_dataset.csv",
    index=False
)

# Save unmatched records separately
unmatched = df[df["_merge"] != "both"].copy()

unmatched.to_csv(
    "outputs/karnataka_dengue_rainfall_common_period_unmatched.csv",
    index=False
)

print("\n========== COMMON PERIOD DATASET ==========")
print("Date range: January 2017 - June 2024")
print("Total records:", len(df))
print("Matched records:", len(matched))
print("Unmatched records:", len(unmatched))
print("Districts:", matched["District"].nunique())

print("\nUnmatched record types:")
print(unmatched["_merge"].value_counts())

print("\nFiles saved successfully!")