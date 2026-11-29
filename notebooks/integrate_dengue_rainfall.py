
import pandas as pd
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent

DENGUE_FILE = BASE_DIR / "outputs" / "karnataka_primary_eda_dataset.csv"
RAINFALL_FILE = BASE_DIR / "data" / "processed" / "karnataka_district_daily_rainfall.csv"

OUTPUT_DIR = BASE_DIR / "outputs"
OUTPUT_DIR.mkdir(exist_ok=True)

# Load datasets
dengue = pd.read_csv(DENGUE_FILE)
rainfall = pd.read_csv(RAINFALL_FILE)

# Standardize district names
dengue["District"] = (
    dengue["location.admin2.name"].astype(str).str.strip().str.upper()
)

rainfall["District"] = (
    rainfall["District"].astype(str).str.strip().str.upper()
)

# Correct district name variations
district_mapping = {
    "BAGALKOT": "BAGALKOTE",
    "CHAMRAJNAGAR": "CHAMARAJANAGARA",
    "VIJAYANAGARA": "VIJAYANAGAR"
}

rainfall["District"] = rainfall["District"].replace(
    district_mapping
)

# Convert dates
dengue["record_date"] = pd.to_datetime(
    dengue["record_date"], errors="coerce", utc=True
).dt.tz_convert(None)

rainfall["Monitoring Date"] = pd.to_datetime(
    rainfall["Monitoring Date"], errors="coerce"
)

# Remove invalid dates
dengue = dengue.dropna(subset=["record_date"])
rainfall = rainfall.dropna(subset=["Monitoring Date"])

# Create monthly period
dengue["Month"] = dengue["record_date"].dt.to_period("M")
rainfall["Month"] = rainfall["Monitoring Date"].dt.to_period("M")

# Convert dengue cases to numeric
dengue["daily.positive.total"] = pd.to_numeric(
    dengue["daily.positive.total"], errors="coerce"
)

# Aggregate dengue monthly
dengue_monthly = (
    dengue.groupby(["District", "Month"], as_index=False)
    .agg(
        monthly_dengue_cases=("daily.positive.total", "sum"),
        dengue_reporting_days=("record_date", "nunique")
    )
)

# Aggregate rainfall monthly
rainfall_monthly = (
    rainfall.groupby(["District", "Month"], as_index=False)
    .agg(
        monthly_rainfall_total_mm=("average_rainfall_mm", "sum"),
        average_daily_rainfall_mm=("average_rainfall_mm", "mean"),
        rainfall_reporting_days=("Monitoring Date", "nunique"),
        average_reporting_stations=("reporting_stations", "mean")
    )
)

# Merge datasets
combined = pd.merge(
    dengue_monthly,
    rainfall_monthly,
    on=["District", "Month"],
    how="outer",
    indicator=True
)

# Convert month to string
combined["Month"] = combined["Month"].astype(str)

# Sort records
combined = combined.sort_values(["District", "Month"])

# Integration summary
print("\n========== CORRECTED INTEGRATION SUMMARY ==========")

print("Dengue monthly records:", len(dengue_monthly))
print("Rainfall monthly records:", len(rainfall_monthly))
print("Combined records:", len(combined))

print("\nMerge status:")
print(combined["_merge"].value_counts())

print("\nDistricts:", combined["District"].nunique())
print(sorted(combined["District"].unique()))

print("\nMissing values:")
print(combined.isna().sum())

# Save output
output_file = OUTPUT_DIR / "karnataka_dengue_rainfall_monthly.csv"

combined.to_csv(output_file, index=False)

print("\nCombined dataset saved successfully:")
print(output_file)

print("\nIntegration completed!")
