from __future__ import annotations

import copy
import math
from typing import Any

import numpy as np
import pandas as pd

from api.data_store import DISTRICT_ALIASES, DataStore

ALLOWED_SORT_COLUMNS = {
    "district",
    "date",
    "daily_cases",
    "daily_suspected",
    "daily_deaths",
    "average_rainfall_mm",
    "reporting_stations",
}


def _safe_float(value: Any, default: float | None = 0.0) -> float | None:
    if value is None or pd.isna(value):
        return default
    num = float(value)
    if math.isnan(num) or math.isinf(num):
        return default
    return num


def _safe_int(value: Any, default: int | None = 0) -> int | None:
    if value is None or pd.isna(value):
        return default
    num = float(value)
    if math.isnan(num) or math.isinf(num):
        return default
    return int(round(num))


def _parse_date_bounds(
    start: str | None,
    end: str | None,
    default_min: pd.Timestamp,
    default_max: pd.Timestamp,
) -> tuple[pd.Timestamp, pd.Timestamp]:
    start_ts = pd.to_datetime(start, errors="coerce") if start else default_min
    end_ts = pd.to_datetime(end, errors="coerce") if end else default_max
    if pd.isna(start_ts):
        start_ts = default_min
    if pd.isna(end_ts):
        end_ts = default_max
    return start_ts, end_ts


def _normalize_district(district: str | None) -> str | None:
    if not district or district.strip() in {"", "All Districts", "All Karnataka"}:
        return None
    return district.strip()


def filter_daily(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
) -> pd.DataFrame:
    df = store.daily
    if df.empty:
        return df.copy()
    min_ts = df["date"].min()
    max_ts = df["date"].max()
    start_ts, end_ts = _parse_date_bounds(start, end, min_ts, max_ts)

    mask = (df["date"] >= start_ts) & (df["date"] <= end_ts)
    norm_district = _normalize_district(district)
    if norm_district:
        mask &= df["district"] == norm_district
    return df.loc[mask].copy()


def get_meta(store: DataStore) -> dict[str, Any]:
    df = store.daily
    districts = sorted(df["district"].dropna().astype(str).unique().tolist()) if not df.empty else []
    min_date = df["date"].min().date().isoformat() if not df.empty else ""
    max_date = df["date"].max().date().isoformat() if not df.empty else ""
    return {
        "districts": districts,
        "min_date": min_date,
        "max_date": max_date,
    }


def get_overview(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
) -> dict[str, Any]:
    filtered = filter_daily(store, district, start, end)
    if filtered.empty:
        return {
            "kpis": {
                "cases": 0.0,
                "suspected": 0.0,
                "deaths": 0.0,
                "districts_reporting": 0,
            },
            "timeline": [],
            "top_districts": [],
        }

    kpis = {
        "cases": float(_safe_float(filtered["daily_cases"].sum(), 0.0) or 0.0),
        "suspected": float(_safe_float(filtered["daily_suspected"].sum(), 0.0) or 0.0),
        "deaths": float(_safe_float(filtered["daily_deaths"].sum(), 0.0) or 0.0),
        "districts_reporting": int(filtered["district"].nunique()),
    }

    trend = (
        filtered.groupby("date", as_index=False)
        .agg(cases=("daily_cases", "sum"), suspected=("daily_suspected", "sum"))
        .sort_values("date")
    )
    timeline = [
        {
            "date": row["date"].date().isoformat(),
            "cases": float(_safe_float(row["cases"], 0.0) or 0.0),
            "suspected": float(_safe_float(row["suspected"], 0.0) or 0.0),
        }
        for _, row in trend.iterrows()
        if pd.notna(row["date"])
    ]

    top_df = (
        filtered.groupby("district", as_index=False)["daily_cases"]
        .sum()
        .nlargest(10, "daily_cases")
        .sort_values("daily_cases", ascending=False)
    )
    top_districts = [
        {
            "district": str(row["district"]),
            "cases": float(_safe_float(row["daily_cases"], 0.0) or 0.0),
        }
        for _, row in top_df.iterrows()
    ]

    return {
        "kpis": kpis,
        "timeline": timeline,
        "top_districts": top_districts,
    }


def get_trends(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
) -> dict[str, Any]:
    norm_district = _normalize_district(district)
    daily_df = store.daily
    min_ts = daily_df["date"].min() if not daily_df.empty else store.monthly["month"].min()
    max_ts = daily_df["date"].max() if not daily_df.empty else store.monthly["month"].max()
    start_ts, end_ts = _parse_date_bounds(start, end, min_ts, max_ts)

    if norm_district is None:
        m = store.monthly
        if m.empty:
            monthly_df = pd.DataFrame()
        else:
            start_month = start_ts.to_period("M").to_timestamp()
            end_month = end_ts.to_period("M").to_timestamp()
            monthly_df = m.loc[
                (m["month"] >= start_month) & (m["month"] <= end_month)
            ].sort_values("month")
    else:
        filtered = filter_daily(store, norm_district, start, end)
        if filtered.empty:
            monthly_df = pd.DataFrame()
        else:
            monthly_df = (
                filtered.assign(month=filtered["date"].dt.to_period("M").dt.to_timestamp())
                .groupby("month", as_index=False)
                .agg(
                    total_dengue_cases=("daily_cases", "sum"),
                    total_suspected=("daily_suspected", "sum"),
                    total_deaths=("daily_deaths", "sum"),
                    district_date_records=("date", "count"),
                )
                .sort_values("month")
            )
            monthly_df["districts_reporting"] = 1

    monthly_rows = []
    if not monthly_df.empty:
        for _, row in monthly_df.iterrows():
            if pd.isna(row["month"]):
                continue
            monthly_rows.append(
                {
                    "month": row["month"].date().isoformat(),
                    "total_dengue_cases": float(_safe_float(row["total_dengue_cases"], 0.0) or 0.0),
                    "total_suspected": float(_safe_float(row["total_suspected"], 0.0) or 0.0),
                    "total_deaths": float(_safe_float(row["total_deaths"], 0.0) or 0.0),
                    "districts_reporting": _safe_int(row["districts_reporting"], None)
                    if "districts_reporting" in monthly_df.columns
                    else None,
                    "district_date_records": _safe_int(row["district_date_records"], None)
                    if "district_date_records" in monthly_df.columns
                    else None,
                }
            )

    confirmed = sum(item["total_dengue_cases"] for item in monthly_rows)
    suspected = sum(item["total_suspected"] for item in monthly_rows)

    return {
        "monthly": monthly_rows,
        "composition": {
            "confirmed": float(confirmed),
            "suspected": float(suspected),
        },
    }


def get_districts(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
) -> list[dict[str, Any]]:
    filtered = filter_daily(store, district, start, end)
    if filtered.empty:
        return []
    grouped = (
        filtered.groupby("district", as_index=False)
        .agg(
            cases=("daily_cases", "sum"),
            suspected=("daily_suspected", "sum"),
            deaths=("daily_deaths", "sum"),
            records=("date", "count"),
        )
        .sort_values("district")
    )
    return [
        {
            "district": str(row["district"]),
            "cases": float(_safe_float(row["cases"], 0.0) or 0.0),
            "suspected": float(_safe_float(row["suspected"], 0.0) or 0.0),
            "deaths": float(_safe_float(row["deaths"], 0.0) or 0.0),
            "records": int(_safe_int(row["records"], 0) or 0),
        }
        for _, row in grouped.iterrows()
    ]


def get_district_daily(
    store: DataStore,
    name: str,
    start: str | None = None,
    end: str | None = None,
) -> list[dict[str, Any]]:
    df = store.daily
    if df.empty:
        return []
    min_ts = df["date"].min()
    max_ts = df["date"].max()
    start_ts, end_ts = _parse_date_bounds(start, end, min_ts, max_ts)

    target = name.strip().upper()
    sub = df.loc[
        (df["district"].str.upper() == target)
        & (df["date"] >= start_ts)
        & (df["date"] <= end_ts)
    ].sort_values("date")

    return [
        {
            "date": row["date"].date().isoformat(),
            "daily_cases": float(_safe_float(row["daily_cases"], 0.0) or 0.0),
            "daily_suspected": float(_safe_float(row["daily_suspected"], 0.0) or 0.0),
            "daily_deaths": float(_safe_float(row["daily_deaths"], 0.0) or 0.0),
        }
        for _, row in sub.iterrows()
        if pd.notna(row["date"])
    ]


def get_geojson(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
) -> dict[str, Any]:
    filtered = filter_daily(store, district, start, end)
    lookup: dict[str, dict[str, Any]] = {}
    if not filtered.empty:
        grouped = filtered.groupby("district", as_index=False).agg(
            cases=("daily_cases", "sum"),
            suspected=("daily_suspected", "sum"),
            deaths=("daily_deaths", "sum"),
            records=("date", "count"),
        )
        grouped["map_district"] = grouped["district"].replace(DISTRICT_ALIASES)
        lookup = grouped.set_index("map_district").to_dict("index")

    features = []
    for feat in store.geojson.get("features", []):
        props = copy.deepcopy(feat.get("properties", {}))
        map_name = str(props.get("DISTRICT", ""))
        values = lookup.get(map_name, {})
        props["cases"] = float(_safe_float(values.get("cases", 0.0), 0.0) or 0.0)
        props["suspected"] = float(_safe_float(values.get("suspected", 0.0), 0.0) or 0.0)
        props["deaths"] = float(_safe_float(values.get("deaths", 0.0), 0.0) or 0.0)
        props["records"] = int(_safe_int(values.get("records", 0), 0) or 0)
        props["source_district"] = str(values.get("district") or map_name)
        features.append(
            {
                "type": feat.get("type", "Feature"),
                "geometry": feat.get("geometry"),
                "properties": props,
            }
        )

    return {
        "type": store.geojson.get("type", "FeatureCollection"),
        "name": store.geojson.get("name", "Karnataka_31_Districts"),
        "features": features,
    }


def get_rainfall(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
) -> dict[str, Any]:
    monthly_list: list[dict[str, Any]] = []
    if not store.rainfall.empty:
        rf = store.rainfall
        min_ts = rf["month"].min()
        max_ts = rf["month"].max()
        start_ts, end_ts = _parse_date_bounds(start, end, min_ts, max_ts)
        start_month = start_ts.to_period("M").to_timestamp()
        end_month = end_ts.to_period("M").to_timestamp()
        sub = rf.loc[(rf["month"] >= start_month) & (rf["month"] <= end_month)].sort_values("month")
        for _, row in sub.iterrows():
            if pd.isna(row["month"]):
                continue
            monthly_list.append(
                {
                    "month": row["month"].date().isoformat(),
                    "average_district_rainfall_mm": float(
                        _safe_float(row["average_district_rainfall_mm"], 0.0) or 0.0
                    ),
                    "districts_reporting": int(_safe_int(row["districts_reporting"], 0) or 0),
                }
            )

    corr_list: list[dict[str, Any]] = []
    if not store.correlations.empty:
        cc = store.correlations
        norm_district = _normalize_district(district)
        if norm_district:
            cc = cc.loc[cc["district"].astype(str) == norm_district]
        for _, row in cc.iterrows():
            corr_val = _safe_float(row["correlation"], None)
            if corr_val is None:
                continue
            corr_list.append(
                {
                    "district": str(row["district"]),
                    "rainfall_lag_months": int(_safe_int(row["rainfall_lag_months"], 0) or 0),
                    "correlation": float(corr_val),
                    "months_compared": int(_safe_int(row["months_compared"], 0) or 0),
                }
            )

    return {
        "monthly": monthly_list,
        "correlations": corr_list,
    }


def _compute_regression_metrics(
    actual: np.ndarray,
    predicted: np.ndarray,
    baseline: np.ndarray | None = None,
) -> dict[str, float | None]:
    if len(actual) == 0:
        return {"mae": None, "rmse": None, "r2": None, "baseline_mae": None}
    err = actual - predicted
    mae = float(np.mean(np.abs(err)))
    rmse = float(np.sqrt(np.mean(err ** 2)))
    ss_res = float(np.sum(err ** 2))
    ss_tot = float(np.sum((actual - np.mean(actual)) ** 2))
    r2 = float(1.0 - ss_res / ss_tot) if ss_tot > 0 else None
    baseline_mae = (
        float(np.mean(np.abs(actual - baseline))) if baseline is not None and len(baseline) else None
    )
    return {
        "mae": round(mae, 3),
        "rmse": round(rmse, 3),
        "r2": round(r2, 3) if r2 is not None else None,
        "baseline_mae": round(baseline_mae, 3) if baseline_mae is not None else None,
    }


def get_forecast(store: DataStore, district: str | None = None) -> dict[str, Any]:
    preds = store.forecast_predictions
    if preds.empty:
        return {
            "districts": ["All Karnataka"],
            "selected_district": "All Karnataka",
            "is_aggregated": True,
            "series": [],
            "metrics": {
                "mae": None,
                "rmse": None,
                "r2": None,
                "baseline_mae": None,
                "scope": "No prediction data available",
                "observation_count": 0,
            },
        }

    available_districts = ["All Karnataka"] + sorted(
        preds["District"].dropna().astype(str).unique().tolist()
    )
    selected = district.strip() if district and district.strip() in available_districts else "All Karnataka"
    is_aggregated = selected == "All Karnataka"

    if is_aggregated:
        chart_df = (
            preds.groupby("Month", as_index=False)[
                ["Actual_cases", "Predicted_cases", "Baseline_predictions"]
            ]
            .sum()
            .sort_values("Month")
        )
        computed = _compute_regression_metrics(
            preds["Actual_cases"].to_numpy(dtype=float),
            preds["Predicted_cases"].to_numpy(dtype=float),
            preds["Baseline_predictions"].to_numpy(dtype=float),
        )
        metrics = {
            **computed,
            "scope": "Computed across all district-month test predictions",
            "observation_count": int(len(preds)),
        }
    else:
        chart_df = preds.loc[preds["District"] == selected].sort_values("Month")
        metrics_df = store.forecast_metrics
        row_match = (
            metrics_df.loc[metrics_df["District"] == selected]
            if not metrics_df.empty and "District" in metrics_df.columns
            else pd.DataFrame()
        )
        if not row_match.empty:
            m_row = row_match.iloc[0]
            metrics = {
                "mae": round(float(_safe_float(m_row["MAE"], 0.0) or 0.0), 3),
                "rmse": round(float(_safe_float(m_row["RMSE"], 0.0) or 0.0), 3),
                "r2": round(float(_safe_float(m_row["R2"], 0.0) or 0.0), 3),
                "baseline_mae": round(float(_safe_float(m_row["Baseline_MAE"], 0.0) or 0.0), 3),
                "scope": f"District test metrics for {selected}",
                "observation_count": int(_safe_int(m_row["Testing_observations"], len(chart_df)) or len(chart_df)),
            }
        else:
            computed = _compute_regression_metrics(
                chart_df["Actual_cases"].to_numpy(dtype=float),
                chart_df["Predicted_cases"].to_numpy(dtype=float),
                chart_df["Baseline_predictions"].to_numpy(dtype=float),
            )
            metrics = {
                **computed,
                "scope": f"Computed test metrics for {selected}",
                "observation_count": int(len(chart_df)),
            }

    series = [
        {
            "month": row["Month"].date().isoformat(),
            "actual_cases": float(_safe_float(row["Actual_cases"], 0.0) or 0.0),
            "predicted_cases": float(_safe_float(row["Predicted_cases"], 0.0) or 0.0),
            "baseline_predictions": float(_safe_float(row["Baseline_predictions"], 0.0) or 0.0),
        }
        for _, row in chart_df.iterrows()
        if pd.notna(row["Month"])
    ]

    return {
        "districts": available_districts,
        "selected_district": selected,
        "is_aggregated": is_aggregated,
        "series": series,
        "metrics": metrics,
    }


def _filter_records_df(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
    q: str | None = None,
) -> pd.DataFrame:
    view = filter_daily(store, district, start, end)
    if view.empty:
        return view
    if q and q.strip():
        needle = q.strip()
        searchable = view.copy()
        searchable["date"] = searchable["date"].dt.strftime("%Y-%m-%d")
        mask = (
            searchable.astype(str)
            .apply(lambda col: col.str.contains(needle, case=False, na=False, regex=False))
            .any(axis=1)
        )
        view = view.loc[mask].copy()
    return view


def get_records(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
    q: str | None = None,
    page: int = 1,
    page_size: int = 25,
    sort_by: str = "date",
    sort_dir: str = "desc",
) -> dict[str, Any]:
    view = _filter_records_df(store, district, start, end, q)
    safe_page = max(1, page)
    safe_size = max(1, min(200, page_size))

    if view.empty:
        return {
            "total": 0,
            "page": safe_page,
            "page_size": safe_size,
            "total_pages": 0,
            "rows": [],
        }

    sort_col = sort_by if sort_by in ALLOWED_SORT_COLUMNS else "date"
    ascending = sort_dir.lower() != "desc"
    view = view.sort_values(by=sort_col, ascending=ascending, na_position="last")

    total = int(len(view))
    total_pages = int(math.ceil(total / safe_size))
    start_idx = (safe_page - 1) * safe_size
    page_df = view.iloc[start_idx : start_idx + safe_size]

    rows = [
        {
            "district": str(row["district"]),
            "date": row["date"].date().isoformat() if pd.notna(row["date"]) else "",
            "daily_cases": float(_safe_float(row["daily_cases"], 0.0) or 0.0),
            "daily_suspected": float(_safe_float(row["daily_suspected"], 0.0) or 0.0),
            "daily_deaths": float(_safe_float(row["daily_deaths"], 0.0) or 0.0),
            "average_rainfall_mm": _safe_float(row["average_rainfall_mm"], None),
            "reporting_stations": _safe_float(row["reporting_stations"], None),
        }
        for _, row in page_df.iterrows()
    ]

    return {
        "total": total,
        "page": safe_page,
        "page_size": safe_size,
        "total_pages": total_pages,
        "rows": rows,
    }


def export_records_csv(
    store: DataStore,
    district: str | None = None,
    start: str | None = None,
    end: str | None = None,
    q: str | None = None,
) -> bytes:
    view = _filter_records_df(store, district, start, end, q)
    if not view.empty and "date" in view.columns:
        view = view.copy()
        view["date"] = view["date"].dt.strftime("%Y-%m-%d")
    return view.to_csv(index=False).encode("utf-8")
