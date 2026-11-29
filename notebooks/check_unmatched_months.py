
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

file_path = BASE_DIR / "outputs" / "karnataka_dengue_rainfall_monthly.csv"

df = pd.read_csv(file_path)

print("\n========== UNMATCHED MONTH INVESTIGATION ==========")

print("\nRainfall-only records:")
rainfall_only = df[df["_merge"] == "right_only"]

print("Total:", len(rainfall_only))
print(rainfall_only[["District", "Month"]].to_string(index=False))

print("\nDengue-only records:")
dengue_only = df[df["_merge"] == "left_only"]

print("Total:", len(dengue_only))
print(dengue_only[["District", "Month"]].to_string(index=False))

print("\nDengue date range:")
print("First month:", df.loc[df["monthly_dengue_cases"].notna(), "Month"].min())
print("Last month:", df.loc[df["monthly_dengue_cases"].notna(), "Month"].max())

print("\nRainfall date range:")
print("First month:", df.loc[df["monthly_rainfall_total_mm"].notna(), "Month"].min())
print("Last month:", df.loc[df["monthly_rainfall_total_mm"].notna(), "Month"].max())
