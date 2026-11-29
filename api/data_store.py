from __future__ import annotations

import json
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import pandas as pd

DISTRICT_ALIASES: dict[str, str] = {
    "VIJAYANAGAR": "VIJAYANAGARA",
    "DAVANGERE": "DAVANAGERE",
}


@dataclass
class DataStore:
    daily: pd.DataFrame
    monthly: pd.DataFrame
    rainfall: pd.DataFrame
    correlations: pd.DataFrame
    forecast_predictions: pd.DataFrame
    forecast_metrics: pd.DataFrame
    geojson: dict[str, Any]


def _resolve_base_dir() -> Path:
    env_dir = os.environ.get("DENGUEWATCH_BASE_DIR")
    if env_dir:
        return Path(env_dir).resolve()
    return Path(__file__).resolve().parent.parent


def _load_csv(path: Path, required: bool = True, date_cols: tuple[str, ...] = ()) -> pd.DataFrame:
    if not path.exists():
        if required:
            raise FileNotFoundError(f"Missing required dataset file: {path}")
        return pd.DataFrame()
    df = pd.read_csv(path)
    for col in date_cols:
        if col in df.columns:
            df[col] = pd.to_datetime(df[col], errors="coerce")
    return df


def load_data_store(base_dir: Path | None = None) -> DataStore:
    root = base_dir or _resolve_base_dir()
    out_dir = root / "outputs"
    map_path = root / "data" / "maps" / "karnataka_31_districts.geojson"

    daily = _load_csv(
        out_dir / "karnataka_dengue_rainfall_combined.csv",
        required=True,
        date_cols=("date",),
    )
    if "district" in daily.columns:
        daily["district"] = daily["district"].astype(str).str.strip()

    monthly = _load_csv(
        out_dir / "karnataka_monthly_dengue_trend.csv",
        required=True,
        date_cols=("month",),
    )
    rainfall = _load_csv(
        out_dir / "karnataka_monthly_rainfall.csv",
        required=False,
        date_cols=("month",),
    )
    correlations = _load_csv(
        out_dir / "validated_district_correlations.csv",
        required=False,
    )
    forecast_predictions = _load_csv(
        out_dir / "district_forecasting_predictions.csv",
        required=False,
        date_cols=("Month",),
    )
    if "District" in forecast_predictions.columns:
        forecast_predictions["District"] = forecast_predictions["District"].astype(str).str.strip()

    forecast_metrics = _load_csv(
        out_dir / "district_forecasting_model_metrics.csv",
        required=False,
    )
    if "District" in forecast_metrics.columns:
        forecast_metrics["District"] = forecast_metrics["District"].astype(str).str.strip()

    geojson: dict[str, Any] = {"type": "FeatureCollection", "features": []}
    if map_path.exists():
        with map_path.open("r", encoding="utf-8") as handle:
            geojson = json.load(handle)

    return DataStore(
        daily=daily,
        monthly=monthly,
        rainfall=rainfall,
        correlations=correlations,
        forecast_predictions=forecast_predictions,
        forecast_metrics=forecast_metrics,
        geojson=geojson,
    )


@lru_cache(maxsize=1)
def get_cached_store() -> DataStore:
    return load_data_store()
