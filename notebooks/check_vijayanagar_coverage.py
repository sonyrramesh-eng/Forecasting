import pandas as pd

df = pd.read_csv(
    "outputs/karnataka_dengue_rainfall_monthly.csv"
)

district = df[
    (df["District"] == "VIJAYANAGAR")
    & (df["_merge"] == "both")
].copy()

district["Month"] = pd.to_datetime(district["Month"])

print("\n========== VIJAYANAGAR COVERAGE ==========")
print("Available matched months:", len(district))

print("\nAvailable months:")
print(
    district["Month"]
    .dt.strftime("%Y-%m")
    .sort_values()
    .to_list()
)

print("\nDate range:")
print("First:", district["Month"].min())
print("Last:", district["Month"].max())