
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

dengue = pd.read_csv(
    BASE_DIR / "outputs" / "karnataka_primary_eda_dataset.csv"
)

rainfall = pd.read_csv(
    BASE_DIR / "data" / "processed" / "karnataka_district_daily_rainfall.csv"
)

combined = pd.read_csv(
    BASE_DIR / "outputs" / "karnataka_dengue_rainfall_monthly.csv"
)

dengue_districts = set(
    dengue["location.admin2.name"].dropna().str.strip().str.upper()
)

rainfall_districts = set(
    rainfall["District"].dropna().str.strip().str.upper()
)

combined_districts = set(
    combined["District"].dropna().str.strip().str.upper()
)

print("\n========== DISTRICT COMPARISON ==========")

print("\nDengue districts:", len(dengue_districts))
print(sorted(dengue_districts))

print("\nRainfall districts:", len(rainfall_districts))
print(sorted(rainfall_districts))

print("\nOnly in dengue:")
print(sorted(dengue_districts - rainfall_districts))

print("\nOnly in rainfall:")
print(sorted(rainfall_districts - dengue_districts))

print("\nCombined districts:", len(combined_districts))
print(sorted(combined_districts))
