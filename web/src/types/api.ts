export interface MetaResponse {
  districts: string[];
  min_date: string;
  max_date: string;
}

export interface OverviewKpis {
  cases: number;
  suspected: number;
  deaths: number;
  districts_reporting: number;
}

export interface TimelinePoint {
  date: string;
  cases: number;
  suspected: number;
}

export interface DistrictLeader {
  district: string;
  cases: number;
}

export interface OverviewResponse {
  kpis: OverviewKpis;
  timeline: TimelinePoint[];
  top_districts: DistrictLeader[];
}

export interface MonthlyTrendPoint {
  month: string;
  total_dengue_cases: number;
  total_suspected: number;
  total_deaths: number;
  districts_reporting: number | null;
  district_date_records: number | null;
}

export interface CaseComposition {
  confirmed: number;
  suspected: number;
}

export interface TrendsResponse {
  monthly: MonthlyTrendPoint[];
  composition: CaseComposition;
}

export interface DistrictSummary {
  district: string;
  cases: number;
  suspected: number;
  deaths: number;
  records: number;
}

export interface DistrictDailyPoint {
  date: string;
  daily_cases: number;
  daily_suspected: number;
  daily_deaths: number;
}

export interface DistrictGeoProperties {
  DISTRICT: string;
  DIST_LGD?: number;
  cases: number;
  suspected: number;
  deaths: number;
  records: number;
  source_district: string;
}

export interface DistrictGeoFeature {
  type: 'Feature';
  geometry: GeoJSON.Geometry | null;
  properties: DistrictGeoProperties;
}

export interface DistrictGeoJsonCollection {
  type: 'FeatureCollection';
  name?: string;
  features: DistrictGeoFeature[];
}

export interface RainfallMonthlyPoint {
  month: string;
  average_district_rainfall_mm: number;
  districts_reporting: number;
}

export interface CorrelationPoint {
  district: string;
  rainfall_lag_months: number;
  correlation: number;
  months_compared: number;
}

export interface RainfallResponse {
  monthly: RainfallMonthlyPoint[];
  correlations: CorrelationPoint[];
}

export interface ForecastSeriesPoint {
  month: string;
  actual_cases: number;
  predicted_cases: number;
  baseline_predictions: number;
}

export interface ForecastMetrics {
  mae: number | null;
  rmse: number | null;
  r2: number | null;
  baseline_mae: number | null;
  scope: string;
  observation_count: number;
}

export interface ForecastResponse {
  districts: string[];
  selected_district: string;
  is_aggregated: boolean;
  series: ForecastSeriesPoint[];
  metrics: ForecastMetrics;
}

export interface RecordRow {
  district: string;
  date: string;
  daily_cases: number;
  daily_suspected: number;
  daily_deaths: number;
  average_rainfall_mm: number | null;
  reporting_stations: number | null;
}

export interface RecordsResponse {
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
  rows: RecordRow[];
}
