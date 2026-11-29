import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { useRainfallQuery } from '../api/client';
import { ChartCard } from '../components/ChartCard';
import { CHART_AXIS_TICK, CHART_GRID_STROKE, CHART_TOOLTIP_STYLE } from '../components/chartTheme';
import { Hero } from '../components/Hero';
import { ChartSkeleton, EmptyState, ErrorState } from '../components/StatusStates';
import { useFilterStore } from '../store/filterStore';
import { formatDecimal, formatMonthLabel, formatNumber } from '../utils/format';

const DISTRICT_COLORS = [
  '#42e8f5',
  '#9b8cff',
  '#38d9bd',
  '#f59e0b',
  '#fb7185',
  '#60a5fa',
  '#a3e635',
  '#e879f9',
  '#2dd4bf',
  '#f97316',
];

export function RainfallSignalsPage() {
  const { district, start, end } = useFilterStore();
  const { data, isLoading, isError, error, refetch } = useRainfallQuery(district, start, end);

  const monthlyData = useMemo(
    () =>
      (data?.monthly ?? []).map((r) => ({
        ...r,
        monthLabel: formatMonthLabel(r.month),
      })),
    [data],
  );

  const correlationGroups = useMemo(() => {
    const groups = new Map<string, NonNullable<typeof data>['correlations']>();
    for (const point of data?.correlations ?? []) {
      const list = groups.get(point.district) ?? [];
      list.push(point);
      groups.set(point.district, list);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [data]);

  return (
    <div className="space-y-6">
      <Hero
        eyebrow="CLIMATE & DISEASE SIGNALS"
        title="Rainfall Signals"
        subtitle="Review rainfall patterns and the validated district-level lag correlations in your project outputs."
      />

      {isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load rainfall signals.'}
          onRetry={() => refetch()}
        />
      ) : isLoading || !data ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
            <ChartSkeleton heightClass="h-[360px]" />
            <ChartSkeleton heightClass="h-[360px]" />
          </div>
          <ChartSkeleton heightClass="h-[400px]" />
        </div>
      ) : (
        <>
          {monthlyData.length === 0 ? (
            <EmptyState
              title="Monthly rainfall output unavailable"
              description="Monthly rainfall output is not available in outputs/ or matches no records in the selected date range."
            />
          ) : (
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
              <ChartCard
                title="Average monthly rainfall"
                subtitle="District average (mm)"
                ariaLabel="Average monthly rainfall area chart"
              >
                <div className="h-[330px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 12, right: 14, left: 0, bottom: 4 }}>
                      <defs>
                        <linearGradient id="rainfallGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#9b8cff" stopOpacity={0.42} />
                          <stop offset="95%" stopColor="#9b8cff" stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke={CHART_GRID_STROKE} vertical={false} />
                      <XAxis
                        dataKey="monthLabel"
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={28}
                      />
                      <YAxis
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: number) => `${formatNumber(v, 1)}`}
                      />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(value: number) => [`${formatDecimal(value, 2)} mm`, 'Average rainfall']}
                      />
                      <Area
                        type="monotone"
                        dataKey="average_district_rainfall_mm"
                        stroke="#9b8cff"
                        strokeWidth={2}
                        fill="url(#rainfallGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              <ChartCard
                title="Rainfall coverage"
                subtitle="Districts reporting"
                ariaLabel="Districts reporting rainfall bar chart"
              >
                <div className="h-[330px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData} margin={{ top: 12, right: 10, left: 0, bottom: 4 }}>
                      <CartesianGrid stroke={CHART_GRID_STROKE} vertical={false} />
                      <XAxis
                        dataKey="monthLabel"
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={28}
                      />
                      <YAxis tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(value: number) => [formatNumber(value), 'Districts reporting']}
                      />
                      <Bar dataKey="districts_reporting" fill="#42e8f5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </section>
          )}

          {correlationGroups.length === 0 ? (
            <EmptyState
              title="Validated district correlation output unavailable"
              description="Validated district correlation output is not available in outputs/ or has no entries for this district."
            />
          ) : (
            <section className="space-y-2">
              <ChartCard
                title="Validated rainfall lag correlations"
                subtitle="Point size = months compared"
                ariaLabel="Validated rainfall lag correlations scatter plot"
              >
                <div className="h-[400px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 16, right: 20, left: 0, bottom: 12 }}>
                      <CartesianGrid stroke={CHART_GRID_STROKE} vertical={false} />
                      <XAxis
                        type="number"
                        dataKey="rainfall_lag_months"
                        name="Rainfall lag (months)"
                        domain={[-0.3, 3.3]}
                        ticks={[0, 1, 2, 3]}
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                        label={{
                          value: 'Rainfall lag (months)',
                          position: 'insideBottom',
                          offset: -6,
                          fill: '#8fa4c5',
                          fontSize: 11,
                        }}
                      />
                      <YAxis
                        type="number"
                        dataKey="correlation"
                        name="Correlation"
                        domain={[-0.6, 0.85]}
                        tick={CHART_AXIS_TICK}
                        axisLine={false}
                        tickLine={false}
                      />
                      <ZAxis
                        type="number"
                        dataKey="months_compared"
                        range={[60, 280]}
                        name="Months compared"
                      />
                      <ReferenceLine y={0} stroke="rgba(143, 164, 197, 0.3)" strokeDasharray="3 3" />
                      <Tooltip
                        cursor={{ strokeDasharray: '3 3', stroke: 'rgba(66,232,245,0.4)' }}
                        contentStyle={CHART_TOOLTIP_STYLE}
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const pt = payload[0].payload as {
                            district: string;
                            rainfall_lag_months: number;
                            correlation: number;
                            months_compared: number;
                          };
                          return (
                            <div style={CHART_TOOLTIP_STYLE} className="p-2.5 text-xs">
                              <div className="font-semibold text-[#42e8f5]">{pt.district}</div>
                              <div className="mt-1">Lag: {pt.rainfall_lag_months} months</div>
                              <div>Correlation: {formatDecimal(pt.correlation, 3)}</div>
                              <div>Months compared: {pt.months_compared}</div>
                            </div>
                          );
                        }}
                      />
                      {correlationGroups.map(([name, points], idx) => (
                        <Scatter
                          key={name}
                          name={name}
                          data={points}
                          fill={DISTRICT_COLORS[idx % DISTRICT_COLORS.length]}
                          fillOpacity={0.8}
                        />
                      ))}
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
              <p className="text-xs text-[#8fa4c5]">
                Correlation indicates association, not causation.
              </p>
            </section>
          )}
        </>
      )}
    </div>
  );
}
