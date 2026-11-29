import { useEffect, useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDistrictDailyQuery, useDistrictsQuery, useGeoJsonQuery } from '../api/client';
import { ChartCard } from '../components/ChartCard';
import { CHART_AXIS_TICK, CHART_GRID_STROKE, CHART_TOOLTIP_STYLE } from '../components/chartTheme';
import { DistrictMap } from '../components/DistrictMap';
import { Hero } from '../components/Hero';
import { KpiCard } from '../components/KpiCard';
import { ChartSkeleton, EmptyState, ErrorState, KpiGridSkeleton } from '../components/StatusStates';
import { useFilterStore } from '../store/filterStore';
import { formatNumber, formatTitleCase } from '../utils/format';

export function DistrictIntelligencePage() {
  const { district: globalDistrict, start, end } = useFilterStore();
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [districtFilterText, setDistrictFilterText] = useState<string>('');

  const geoQuery = useGeoJsonQuery(globalDistrict, start, end);
  const districtsQuery = useDistrictsQuery(globalDistrict, start, end);

  useEffect(() => {
    if (globalDistrict !== 'All Districts') {
      setSelectedDistrict(globalDistrict);
    }
  }, [globalDistrict]);

  const availableDistricts = useMemo(
    () => (districtsQuery.data ?? []).map((d) => d.district),
    [districtsQuery.data],
  );

  const filteredSelectChoices = useMemo(() => {
    const q = districtFilterText.trim().toLowerCase();
    if (!q) return availableDistricts;
    return availableDistricts.filter((d) => d.toLowerCase().includes(q));
  }, [availableDistricts, districtFilterText]);

  const selectedSummary = useMemo(
    () => (districtsQuery.data ?? []).find((d) => d.district === selectedDistrict) ?? null,
    [districtsQuery.data, selectedDistrict],
  );

  const dailyQuery = useDistrictDailyQuery(selectedSummary ? selectedSummary.district : '', start, end);

  return (
    <div className="space-y-6">
      <Hero
        eyebrow="GEOSPATIAL & DISTRICT VIEW"
        title="Karnataka District Map"
        subtitle="Click any district on the map to view its dengue case count and reporting details."
      />

      {geoQuery.isError ? (
        <ErrorState
          message={
            geoQuery.error instanceof Error
              ? geoQuery.error.message
              : 'Failed to load district GeoJSON.'
          }
          onRetry={() => geoQuery.refetch()}
        />
      ) : geoQuery.isLoading || !geoQuery.data ? (
        <ChartSkeleton heightClass="h-[500px]" />
      ) : (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-[#f3f8ff]">
              Interactive Karnataka map · select a district
            </h3>

            {/* Searchable District Fallback Dropdown */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#8fa4c5]" />
                <input
                  type="text"
                  value={districtFilterText}
                  onChange={(e) => setDistrictFilterText(e.target.value)}
                  placeholder="Filter district list..."
                  aria-label="Filter district dropdown"
                  className="w-44 rounded-lg border border-[#294362] bg-[#101a30] py-1.5 pl-8 pr-3 text-xs text-[#edf5ff] placeholder:text-[#8fa4c5] focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/40"
                />
              </div>
              <select
                aria-label="Or choose a district"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="min-w-[200px] rounded-lg border border-[#42e8f5]/70 bg-[#14213b] px-3 py-1.5 text-sm text-[#edf5ff] focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/40"
              >
                <option value="">Select from list</option>
                {filteredSelectChoices.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DistrictMap
            geojson={geoQuery.data}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={(name) => setSelectedDistrict(name)}
          />
        </section>
      )}

      {selectedSummary ? (
        <section className="space-y-5 pt-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold text-[#f3f8ff]">
              {formatTitleCase(selectedSummary.district)}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedDistrict('')}
              className="rounded-lg border border-[rgba(99,183,255,0.22)] bg-[#101a30] px-3 py-1 text-xs text-[#a9c5e6] transition-colors hover:border-[#42e8f5]/50 hover:text-white"
            >
              Clear selection
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Confirmed Cases"
              value={formatNumber(selectedSummary.cases)}
              note="Selected district"
            />
            <KpiCard
              label="Suspected Cases"
              value={formatNumber(selectedSummary.suspected)}
              note="Selected district"
            />
            <KpiCard
              label="Reported Deaths"
              value={formatNumber(selectedSummary.deaths)}
              note="Selected district"
            />
            <KpiCard
              label="Records"
              value={formatNumber(selectedSummary.records)}
              note="Daily records in period"
            />
          </div>

          {dailyQuery.isLoading ? (
            <ChartSkeleton heightClass="h-[310px]" />
          ) : dailyQuery.isError ? (
            <ErrorState
              message={
                dailyQuery.error instanceof Error
                  ? dailyQuery.error.message
                  : 'Failed to load district daily trend.'
              }
              onRetry={() => dailyQuery.refetch()}
            />
          ) : (
            <ChartCard
              title={`${formatTitleCase(selectedSummary.district)} daily confirmed cases`}
              ariaLabel={`${selectedSummary.district} daily confirmed cases area chart`}
            >
              {(dailyQuery.data ?? []).length === 0 ? (
                <EmptyState
                  title="No daily records"
                  description="No daily observations are available for this district in the selected range."
                />
              ) : (
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={dailyQuery.data}
                      margin={{ top: 10, right: 14, left: 0, bottom: 4 }}
                    >
                      <defs>
                        <linearGradient id="districtDailyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#42e8f5" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#42e8f5" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke={CHART_GRID_STROKE} vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={36}
                      />
                      <YAxis
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => formatNumber(v)}
                      />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(value: number) => [formatNumber(value), 'Confirmed cases']}
                      />
                      <Area
                        type="monotone"
                        dataKey="daily_cases"
                        stroke="#42e8f5"
                        strokeWidth={2}
                        fill="url(#districtDailyGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          )}
        </section>
      ) : districtsQuery.isLoading ? (
        <KpiGridSkeleton count={4} />
      ) : (
        <div
          role="status"
          className="flex items-center gap-3 rounded-[15px] border border-[rgba(66,232,245,0.28)] bg-[rgba(19,48,79,0.45)] px-5 py-4 text-sm text-[#cce9ff]"
        >
          <MapPin className="h-5 w-5 shrink-0 text-[#42e8f5]" />
          <span>
            Click a district polygon on the map to see its case count, suspected cases, deaths and
            daily trend.
          </span>
        </div>
      )}

      <p className="text-xs text-[#8fa4c5]">
        Counts come from your existing filtered dataset. No outbreak risk score or new forecast is
        fabricated.
      </p>
    </div>
  );
}
