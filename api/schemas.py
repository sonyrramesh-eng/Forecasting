from typing import Any
from pydantic import BaseModel


class MetaResponse(BaseModel):
    districts: list[str]
    min_date: str
    max_date: str


class OverviewKpis(BaseModel):
    cases: float
    suspected: float
    deaths: float
    districts_reporting: int


class TimelinePoint(BaseModel):
    date: str
    cases: float
    suspected: float


class DistrictLeader(BaseModel):
    district: str
    cases: float


class OverviewResponse(BaseModel):
    kpis: OverviewKpis
    timeline: list[TimelinePoint]
    top_districts: list[DistrictLeader]


class MonthlyTrendPoint(BaseModel):
    month: str
    total_dengue_cases: float
    total_suspected: float
    total_deaths: float
    districts_reporting: int | None = None
    district_date_records: int | None = None


class CaseComposition(BaseModel):
    confirmed: float
    suspected: float


class TrendsResponse(BaseModel):
    monthly: list[MonthlyTrendPoint]
    composition: CaseComposition


class DistrictSummary(BaseModel):
    district: str
    cases: float
    suspected: float
    deaths: float
    records: int


class DistrictDailyPoint(BaseModel):
    date: str
    daily_cases: float
    daily_suspected: float
    daily_deaths: float


class RainfallMonthlyPoint(BaseModel):
    month: str
    average_district_rainfall_mm: float
    districts_reporting: int


class CorrelationPoint(BaseModel):
    district: str
    rainfall_lag_months: int
    correlation: float
    months_compared: int


class RainfallResponse(BaseModel):
    monthly: list[RainfallMonthlyPoint]
    correlations: list[CorrelationPoint]


class ForecastSeriesPoint(BaseModel):
    month: str
    actual_cases: float
    predicted_cases: float
    baseline_predictions: float


class ForecastMetrics(BaseModel):
    mae: float | None = None
    rmse: float | None = None
    r2: float | None = None
    baseline_mae: float | None = None
    scope: str
    observation_count: int


class ForecastResponse(BaseModel):
    districts: list[str]
    selected_district: str
    is_aggregated: bool
    series: list[ForecastSeriesPoint]
    metrics: ForecastMetrics


class RecordRow(BaseModel):
    district: str
    date: str
    daily_cases: float
    daily_suspected: float
    daily_deaths: float
    average_rainfall_mm: float | None = None
    reporting_stations: float | None = None


class RecordsResponse(BaseModel):
    total: int
    page: int
    page_size: int
    total_pages: int
    rows: list[RecordRow]


GeoJsonDict = dict[str, Any]
