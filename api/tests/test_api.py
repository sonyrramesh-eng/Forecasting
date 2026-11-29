from __future__ import annotations

import json
from pathlib import Path

import pandas as pd
import pytest

from api.data_store import load_data_store
from api.services import (
    export_records_csv,
    get_district_daily,
    get_forecast,
    get_geojson,
    get_meta,
    get_overview,
    get_rainfall,
    get_records,
    get_trends,
)


@pytest.fixture()
def sample_store(tmp_path: Path):
    outputs = tmp_path / "outputs"
    maps = tmp_path / "data" / "maps"
    outputs.mkdir(parents=True)
    maps.mkdir(parents=True)

    pd.DataFrame(
        [
            {
                "district": "VIJAYANAGAR",
                "date": "2023-01-10",
                "daily_cases": 5,
                "daily_suspected": 12,
                "daily_deaths": 1,
                "average_rainfall_mm": 2.5,
                "reporting_stations": 10,
            },
            {
                "district": "VIJAYANAGAR",
                "date": "2023-02-15",
                "daily_cases": 8,
                "daily_suspected": 20,
                "daily_deaths": 0,
                "average_rainfall_mm": 0.0,
                "reporting_stations": 10,
            },
            {
                "district": "DAVANGERE",
                "date": "2023-01-10",
                "daily_cases": 11,
                "daily_suspected": 30,
                "daily_deaths": 0,
                "average_rainfall_mm": 4.0,
                "reporting_stations": 15,
            },
        ]
    ).to_csv(outputs / "karnataka_dengue_rainfall_combined.csv", index=False)

    pd.DataFrame(
        [
            {
                "month": "2023-01-01",
                "total_dengue_cases": 100,
                "total_suspected": 500,
                "total_deaths": 2,
                "districts_reporting": 31,
                "district_date_records": 600,
            },
            {
                "month": "2023-02-01",
                "total_dengue_cases": 150,
                "total_suspected": 620,
                "total_deaths": 1,
                "districts_reporting": 31,
                "district_date_records": 580,
            },
        ]
    ).to_csv(outputs / "karnataka_monthly_dengue_trend.csv", index=False)

    pd.DataFrame(
        [
            {
                "District": "DAVANGERE",
                "Month": "2023-02-01",
                "Actual_cases": 10.0,
                "Predicted_cases": 12.0,
                "Baseline_predictions": 8.0,
            },
            {
                "District": "VIJAYANAGAR",
                "Month": "2023-02-01",
                "Actual_cases": 20.0,
                "Predicted_cases": 18.0,
                "Baseline_predictions": 15.0,
            },
        ]
    ).to_csv(outputs / "district_forecasting_predictions.csv", index=False)

    pd.DataFrame(
        [
            {
                "District": "DAVANGERE",
                "Training_observations": 65,
                "Testing_observations": 17,
                "MAE": 2.0,
                "RMSE": 2.0,
                "R2": 0.5,
                "Baseline_MAE": 2.0,
            }
        ]
    ).to_csv(outputs / "district_forecasting_model_metrics.csv", index=False)

    geojson = {
        "type": "FeatureCollection",
        "name": "Karnataka_31_Districts",
        "features": [
            {
                "type": "Feature",
                "properties": {"DISTRICT": "VIJAYANAGARA"},
                "geometry": {"type": "Polygon", "coordinates": [[[76.0, 15.0], [76.1, 15.0], [76.1, 15.1], [76.0, 15.0]]]},
            },
            {
                "type": "Feature",
                "properties": {"DISTRICT": "DAVANAGERE"},
                "geometry": {"type": "Polygon", "coordinates": [[[75.8, 14.4], [75.9, 14.4], [75.9, 14.5], [75.8, 14.4]]]},
            },
        ],
    }
    (maps / "karnataka_31_districts.geojson").write_text(json.dumps(geojson), encoding="utf-8")

    return load_data_store(tmp_path)


def test_meta_and_overview_aggregation(sample_store):
    meta = get_meta(sample_store)
    assert meta["districts"] == ["DAVANGERE", "VIJAYANAGAR"]
    assert meta["min_date"] == "2023-01-10"
    assert meta["max_date"] == "2023-02-15"

    overview = get_overview(sample_store)
    assert overview["kpis"] == {
        "cases": 24.0,
        "suspected": 62.0,
        "deaths": 1.0,
        "districts_reporting": 2,
    }
    assert overview["top_districts"][0] == {"district": "VIJAYANAGAR", "cases": 13.0}


def test_trends_switches_between_statewide_and_district(sample_store):
    statewide = get_trends(sample_store)
    assert len(statewide["monthly"]) == 2
    assert statewide["composition"] == {"confirmed": 250.0, "suspected": 1120.0}

    district_only = get_trends(sample_store, district="VIJAYANAGAR")
    assert len(district_only["monthly"]) == 2
    assert district_only["composition"] == {"confirmed": 13.0, "suspected": 32.0}


def test_geojson_aliases_and_optional_rainfall(sample_store):
    geo = get_geojson(sample_store)
    by_name = {f["properties"]["DISTRICT"]: f["properties"] for f in geo["features"]}
    assert by_name["VIJAYANAGARA"]["cases"] == 13.0
    assert by_name["VIJAYANAGARA"]["source_district"] == "VIJAYANAGAR"
    assert by_name["DAVANAGERE"]["cases"] == 11.0
    assert by_name["DAVANAGERE"]["source_district"] == "DAVANGERE"

    rainfall = get_rainfall(sample_store)
    assert rainfall == {"monthly": [], "correlations": []}


def test_forecast_records_and_csv_export(sample_store):
    agg_forecast = get_forecast(sample_store, "All Karnataka")
    assert agg_forecast["is_aggregated"] is True
    assert agg_forecast["series"][0]["actual_cases"] == 30.0
    assert agg_forecast["metrics"]["mae"] == 2.0

    dist_forecast = get_forecast(sample_store, "DAVANGERE")
    assert dist_forecast["is_aggregated"] is False
    assert dist_forecast["metrics"]["r2"] == 0.5

    records = get_records(sample_store, q="DAVANGERE", page=1, page_size=10, sort_by="daily_cases", sort_dir="desc")
    assert records["total"] == 1
    assert records["rows"][0]["district"] == "DAVANGERE"

    daily = get_district_daily(sample_store, "VIJAYANAGAR")
    assert len(daily) == 2

    csv_bytes = export_records_csv(sample_store, district="VIJAYANAGAR")
    assert b"VIJAYANAGAR" in csv_bytes
    assert b"DAVANGERE" not in csv_bytes
