import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTrendsQuery } from '../api/client';
import { ChartCard } from '../components/ChartCard';
import { CHART_AXIS_TICK, CHART_GRID_STROKE, CHART_TOOLTIP_STYLE } from '../components/chartTheme';
import { DataTable } from '../components/DataTable';
import { Hero } from '../components/Hero';
import { ChartSkeleton, EmptyState, ErrorState } from '../components/StatusStates';
import { useFilterStore } from '../store/filterStore';
import type { MonthlyTrendPoint } from '../types/api';
import { formatMonthLabel, formatNumber } from '../utils/format';

export function DengueTrendsPage() {
  const { district, start, end } = useFilterStore();
  const { data, isLoading, isError, error, refetch } = useTrendsQuery(district, start, end);

  const monthlyData = useMemo(
    () =>
      (data?.monthly ?? []).map((row) => ({
        ...row,
        monthLabel: formatMonthLabel(row.month),
      })),
    [data],
  );

  const pieData = useMemo(() => {
    if (!data) return [];
    return [
      { name: 'Confirmed', value: data.composition.confirmed, color: '#42e8f5' },
      { name: 'Suspected', value: data.composition.suspected, color: '#9b8cff' },
    ];
  }, [data]);

  const columns = useMemo<ColumnDef<MonthlyTrendPoint, unknown>[]>(
    () => [
      {
        accessorKey: 'month',
        header: 'Month',
        cell: ({ row }) => (
          <span className="font-medium text-[#edf5ff]">
            {formatMonthLabel(row.original.month)}
          </span>
        ),
      },
      {
        accessorKey: 'total_dengue_cases',
        header: 'Confirmed Cases',
        cell: ({ row }) => (
          <span className="font-display font-semibold text-[#42e8f5]">
            {formatNumber(row.original.total_dengue_cases)}
          </span>
        ),
      },
      {
        accessorKey: 'total_suspected',
        header: 'Suspected Cases',
        cell: ({ row }) => formatNumber(row.original.total_suspected),
      },
      {
        accessorKey: 'total_deaths',
        header: 'Reported Deaths',
        cell: ({ row }) => formatNumber(row.original.total_deaths),
      },
      {
        accessorKey: 'districts_reporting',
        header: 'Districts Reporting',
        cell: ({ row }) => formatNumber(row.original.districts_reporting),
      },
      {
        accessorKey: 'district_date_records',
        header: 'Records',
        cell: ({ row }) => formatNumber(row.original.district_date_records),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <Hero
        eyebrow="TIME-SERIES ANALYTICS"
        title="Dengue Trends"
        subtitle="Explore monthly case movement, suspected reports and reported deaths."
      />

      {isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load monthly trends.'}
          onRetry={() => refetch()}
        />
      ) : isLoading || !data ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
          <ChartSkeleton heightClass="h-[390px]" />
          <ChartSkeleton heightClass="h-[390px]" />
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
            <ChartCard
              title="Monthly confirmed cases"
              subtitle={district === 'All Districts' ? 'Statewide monthly trend' : district}
              ariaLabel="Monthly confirmed dengue cases area chart"
            >
              {monthlyData.length === 0 ? (
                <EmptyState
                  title="No monthly trend data"
                  description="Try expanding the date range filter to view monthly dengue totals."
                />
              ) : (
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 12, right: 14, left: 0, bottom: 4 }}>
                      <defs>
                        <linearGradient id="monthlyConfirmedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#42e8f5" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#42e8f5" stopOpacity={0.03} />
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
                        tickFormatter={(v: number) => formatNumber(v)}
                      />
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(value: number) => [formatNumber(value), 'Confirmed cases']}
                      />
                      <Area
                        type="monotone"
                        dataKey="total_dengue_cases"
                        stroke="#42e8f5"
                        strokeWidth={2}
                        fill="url(#monthlyConfirmedGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Case composition"
              subtitle="Confirmed vs Suspected"
              ariaLabel="Confirmed versus suspected cases donut chart"
            >
              {data.composition.confirmed + data.composition.suspected === 0 ? (
                <EmptyState
                  title="No case counts"
                  description="Confirmed and suspected totals are zero for this selection."
                />
              ) : (
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius={72}
                        outerRadius={112}
                        paddingAngle={2}
                        stroke="rgba(7, 11, 24, 0.8)"
                        strokeWidth={2}
                      >
                        {pieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={CHART_TOOLTIP_STYLE}
                        formatter={(value: number, name: string) => [formatNumber(value), name]}
                      />
                      <Legend
                        verticalAlign="bottom"
                        wrapperStyle={{ color: '#dceaff', fontSize: '12px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </ChartCard>
          </section>

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#f3f8ff]">
              Monthly reporting table
            </h3>
            <DataTable data={data.monthly} columns={columns} pageSize={12} />
          </section>
        </>
      )}
    </div>
  );
}
