import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useOverviewQuery } from '../api/client';
import { ChartCard } from '../components/ChartCard';
import { CHART_AXIS_TICK, CHART_GRID_STROKE, CHART_TOOLTIP_STYLE } from '../components/chartTheme';
import { Hero } from '../components/Hero';
import { KpiCard } from '../components/KpiCard';
import { ChartSkeleton, EmptyState, ErrorState, KpiGridSkeleton } from '../components/StatusStates';
import { useFilterStore } from '../store/filterStore';
import { formatNumber } from '../utils/format';

export function CommandCenterPage() {
  const { district, start, end } = useFilterStore();
  const { data, isLoading, isError, error, refetch } = useOverviewQuery(district, start, end);

  const leaderMax = Math.max(1, ...(data?.top_districts.map((d) => d.cases) ?? [1]));

  return (
    <div className="space-y-6">
      <Hero
        eyebrow="KARNATAKA DISEASE INTELLIGENCE / OVERVIEW"
        title="Command Center"
        subtitle="A unified view of reported dengue activity, district coverage and historical signals."
      />

      {isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load overview metrics.'}
          onRetry={() => refetch()}
        />
      ) : isLoading || !data ? (
        <>
          <KpiGridSkeleton count={4} />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.65fr_1fr]">
            <ChartSkeleton heightClass="h-[390px]" />
            <ChartSkeleton heightClass="h-[390px]" />
          </div>
        </>
      ) : (
        <>
          <section
            aria-label="Key performance indicators"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <KpiCard
              label="Total Dengue Cases"
              value={formatNumber(data.kpis.cases)}
              note="Confirmed cases in selected period"
            />
            <KpiCard
              label="Suspected Cases"
              value={formatNumber(data.kpis.suspected)}
              note="Reported suspected cases"
            />
            <KpiCard
              label="Reported Deaths"
              value={formatNumber(data.kpis.deaths)}
              note="Reported deaths"
            />
            <KpiCard
              label="Districts Reporting"
              value={formatNumber(data.kpis.districts_reporting)}
              note="Districts with records"
            />
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.65fr_1fr]">
            <ChartCard
              title="Dengue activity timeline"
              ariaLabel="Dengue activity timeline area chart"
            >
              {data.timeline.length === 0 ? (
                <EmptyState
                  title="No timeline records"
                  description="Adjust your district or date range filter to view daily dengue activity."
                />
              ) : (
                <div className="h-[340px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.timeline} margin={{ top: 12, right: 14, left: 0, bottom: 4 }}>
                      <defs>
                        <linearGradient id="overviewCasesGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#39ddea" stopOpacity={0.42} />
                          <stop offset="95%" stopColor="#39ddea" stopOpacity={0.02} />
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
                        dataKey="cases"
                        name="Cases"
                        stroke="#39ddea"
                        strokeWidth={2}
                        fill="url(#overviewCasesGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="District case leaders"
              subtitle="Top 10 by confirmed cases"
              ariaLabel="District case leaders horizontal bar chart"
            >
              {data.top_districts.length === 0 ? (
                <EmptyState
                  title="No district totals"
                  description="No confirmed cases were found for the active filter selection."
                />
              ) : (
                <div className="h-[340px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.top_districts}
                      layout="vertical"
                      margin={{ top: 8, right: 16, left: 10, bottom: 4 }}
                    >
                      <CartesianGrid stroke={CHART_GRID_STROKE} horizontal={false} />
                      <XAxis
                        type="number"
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => formatNumber(v)}
                      />
                      <YAxis
                        type="category"
                        dataKey="district"
                        width={118}
                        tick={{ fill: '#dceaff', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(value: number) => [formatNumber(value), 'Confirmed cases']}
                      />
                      <Bar dataKey="cases" radius={[0, 6, 6, 0]}>
                        {data.top_districts.map((entry) => {
                          const ratio = entry.cases / leaderMax;
                          const r = Math.round(21 + ratio * 45);
                          const g = Math.round(80 + ratio * 152);
                          const b = Math.round(106 + ratio * 139);
                          return <Cell key={entry.district} fill={`rgb(${r},${g},${b})`} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </section>

          <p className="text-xs text-[#8fa4c5]">
            Figures are aggregated from the supplied project dataset and respond to the sidebar
            filters.
          </p>
        </>
      )}
    </div>
  );
}
