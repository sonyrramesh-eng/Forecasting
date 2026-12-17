
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type {
  DistrictDailyPoint,
  DistrictGeoJsonCollection,
  DistrictSummary,
  ForecastResponse,
  MetaResponse,
  OverviewResponse,
  RainfallResponse,
  RecordsResponse,
  TrendsResponse,
} from '../types/api';

// Deployed Render backend URL
const API_BASE_URL = 'https://denguewatch-api-w031.onrender.com';

function buildQuery(params: Record<string, string | number | undefined | null>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      sp.set(k, String(v));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : '';
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${url}`);

  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`;
    try {
      const body = (await res.json()) as { detail?: string };
      if (body?.detail) detail = body.detail;
    } catch {
      // ignore non-JSON body
    }
    throw new Error(detail);
  }

  return (await res.json()) as T;
}

export function useMetaQuery() {
  return useQuery({
    queryKey: ['meta'],
    queryFn: () => fetchJson<MetaResponse>('/api/meta'),
    staleTime: Infinity,
  });
}

export function useOverviewQuery(district: string, start: string, end: string) {
  return useQuery({
    queryKey: ['overview', district, start, end],
    queryFn: () =>
      fetchJson<OverviewResponse>(`/api/overview${buildQuery({ district, start, end })}`),
    placeholderData: keepPreviousData,
    enabled: Boolean(start && end),
  });
}

export function useTrendsQuery(district: string, start: string, end: string) {
  return useQuery({
    queryKey: ['trends', district, start, end],
    queryFn: () =>
      fetchJson<TrendsResponse>(`/api/trends${buildQuery({ district, start, end })}`),
    placeholderData: keepPreviousData,
    enabled: Boolean(start && end),
  });
}

export function useDistrictsQuery(district: string, start: string, end: string) {
  return useQuery({
    queryKey: ['districts', district, start, end],
    queryFn: () =>
      fetchJson<DistrictSummary[]>(`/api/districts${buildQuery({ district, start, end })}`),
    placeholderData: keepPreviousData,
    enabled: Boolean(start && end),
  });
}

export function useDistrictDailyQuery(name: string, start: string, end: string) {
  return useQuery({
    queryKey: ['district-daily', name, start, end],
    queryFn: () =>
      fetchJson<DistrictDailyPoint[]>(
        `/api/districts/${encodeURIComponent(name)}/daily${buildQuery({ start, end })}`,
      ),
    enabled: Boolean(name && start && end),
  });
}

export function useGeoJsonQuery(district: string, start: string, end: string) {
  return useQuery({
    queryKey: ['geojson', district, start, end],
    queryFn: () =>
      fetchJson<DistrictGeoJsonCollection>(`/api/geojson${buildQuery({ district, start, end })}`),
    placeholderData: keepPreviousData,
    enabled: Boolean(start && end),
  });
}

export function useRainfallQuery(district: string, start: string, end: string) {
  return useQuery({
    queryKey: ['rainfall', district, start, end],
    queryFn: () =>
      fetchJson<RainfallResponse>(`/api/rainfall${buildQuery({ district, start, end })}`),
    placeholderData: keepPreviousData,
    enabled: Boolean(start && end),
  });
}

export function useForecastQuery(district: string) {
  return useQuery({
    queryKey: ['forecast', district],
    queryFn: () => fetchJson<ForecastResponse>(`/api/forecast${buildQuery({ district })}`),
    placeholderData: keepPreviousData,
  });
}

export interface RecordsQueryParams {
  district: string;
  start: string;
  end: string;
  q: string;
  page: number;
  pageSize: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
}

export function useRecordsQuery(params: RecordsQueryParams) {
  return useQuery({
    queryKey: ['records', params],
    queryFn: () =>
      fetchJson<RecordsResponse>(
        `/api/records${buildQuery({
          district: params.district,
          start: params.start,
          end: params.end,
          q: params.q,
          page: params.page,
          page_size: params.pageSize,
          sort: params.sortBy,
          sort_dir: params.sortDir,
        })}`,
      ),
    placeholderData: keepPreviousData,
    enabled: Boolean(params.start && params.end),
  });
}

export function getRecordsExportUrl(
  district: string,
  start: string,
  end: string,
  q: string,
): string {
  return `${API_BASE_URL}/api/records/export.csv${buildQuery({
    district,
    start,
    end,
    q,
  })}`;
}
