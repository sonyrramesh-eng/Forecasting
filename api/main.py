
from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from api.data_store import get_cached_store
from api.schemas import (
    DistrictDailyPoint,
    DistrictSummary,
    ForecastResponse,
    GeoJsonDict,
    MetaResponse,
    OverviewResponse,
    RainfallResponse,
    RecordsResponse,
    TrendsResponse,
)
from api.services import (
    export_records_csv,
    get_district_daily,
    get_districts,
    get_forecast,
    get_geojson,
    get_meta,
    get_overview,
    get_rainfall,
    get_records,
    get_trends,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    get_cached_store()
    yield


app = FastAPI(
    title="DengueWATCH API",
    description="Karnataka Disease Intelligence API serving historical dengue, rainfall, GeoJSON, and forecast data.",
    version="1.0.0",
    lifespan=lifespan,
)

frontend_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]

deployed_origins = os.getenv("FRONTEND_URL", "")

if deployed_origins:
    frontend_origins.extend(
        origin.strip()
        for origin in deployed_origins.split(",")
        if origin.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/meta", response_model=MetaResponse)
def read_meta() -> dict:
    return get_meta(get_cached_store())


@app.get("/api/overview", response_model=OverviewResponse)
def read_overview(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
) -> dict:
    return get_overview(get_cached_store(), district=district, start=start, end=end)


@app.get("/api/trends", response_model=TrendsResponse)
def read_trends(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
) -> dict:
    return get_trends(get_cached_store(), district=district, start=start, end=end)


@app.get("/api/districts", response_model=list[DistrictSummary])
def read_districts(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
) -> list[dict]:
    return get_districts(get_cached_store(), district=district, start=start, end=end)


@app.get("/api/districts/{name}/daily", response_model=list[DistrictDailyPoint])
def read_district_daily(
    name: str,
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
) -> list[dict]:
    store = get_cached_store()
    known = {str(d).upper() for d in store.daily["district"].dropna().unique()}
    if name.strip().upper() not in known:
        raise HTTPException(status_code=404, detail=f"District not found: {name}")
    return get_district_daily(store, name=name, start=start, end=end)


@app.get("/api/geojson", response_model=GeoJsonDict)
def read_geojson(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
) -> dict:
    return get_geojson(get_cached_store(), district=district, start=start, end=end)


@app.get("/api/rainfall", response_model=RainfallResponse)
def read_rainfall(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
) -> dict:
    return get_rainfall(get_cached_store(), district=district, start=start, end=end)


@app.get("/api/forecast", response_model=ForecastResponse)
def read_forecast(district: str | None = Query(default=None)) -> dict:
    return get_forecast(get_cached_store(), district=district)


@app.get("/api/records", response_model=RecordsResponse)
def read_records(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
    q: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=200),
    sort: str = Query(default="date"),
    sort_dir: str = Query(default="desc"),
) -> dict:
    sort_col = sort
    direction = sort_dir

    if ":" in sort:
        parts = sort.split(":", 1)
        sort_col = parts[0]
        direction = parts[1] or sort_dir

    return get_records(
        get_cached_store(),
        district=district,
        start=start,
        end=end,
        q=q,
        page=page,
        page_size=page_size,
        sort_by=sort_col,
        sort_dir=direction,
    )


@app.get("/api/records/export.csv")
def export_records(
    district: str | None = Query(default=None),
    start: str | None = Query(default=None),
    end: str | None = Query(default=None),
    q: str | None = Query(default=None),
) -> Response:
    csv_bytes = export_records_csv(
        get_cached_store(),
        district=district,
        start=start,
        end=end,
        q=q,
    )

    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="denguewatch_filtered_data.csv"'
        },
    )
