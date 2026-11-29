
import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { AlertTriangle } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useForecastQuery } from '../api/client';
import { ChartCard } from '../components/ChartCard';
import {
  CHART_AXIS_TICK,
  CHART_GRID_STROKE,
  CHART_TOOLTIP_STYLE,
} from '../components/chartTheme';
import { DataTable } from '../components/DataTable';
import { Hero } from '../components/Hero';
import {
  ChartSkeleton,
  EmptyState,
  ErrorState,
  KpiGridSkeleton,
} from '../components/StatusStates';
import type { ForecastSeriesPoint } from '../types/api';
import {
  formatDecimal,
  formatMonthLabel,
  formatNumber,
} from '../utils/format';

// Final verified comparison: all models evaluated on the same 496 test records.
const finalModelComparison = [
  {
    model: 'Baseline',
    mae: 14.296,
    rmse: 28.583,
    r2: -0.065,
  },
  {
    model: 'District-wise Random Forest',
    mae: 12.881,
    rmse: 24.133,
    r2: 0.240,
  },
  {
    model: 'Combined Random Forest',
    mae: 13.597,
    rmse: 25.017,
    r2: 0.184,
  },
  {
    model: 'Seasonal Random Forest',
    mae: 12.806,
    rmse: 24.388,
    r2: 0.224,
  },
];

export function ForecastLabPage() {
  const [selectedDistrict, setSelectedDistrict] =
    useState<string>('All Karnataka');

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useForecastQuery(selectedDistrict);

  const chartData = useMemo(
    () =>
      (data?.series ?? []).map((pt) => ({
        ...pt,
        monthLabel: formatMonthLabel(pt.month),
      })),
    [data],
  );

  const columns = useMemo<ColumnDef<ForecastSeriesPoint, unknown>[]>(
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
        accessorKey: 'actual_cases',
        header: 'Actual Cases',
        cell: ({ row }) => (
          <span className="font-display font-semibold text-[#42e8f5]">
            {formatNumber(row.original.actual_cases)}
          </span>
        ),
      },
      {
        accessorKey: 'predicted_cases',
        header: 'Random Forest Prediction',
        cell: ({ row }) =>
          formatDecimal(row.original.predicted_cases, 2),
      },
      {
        accessorKey: 'baseline_predictions',
        header: 'Baseline Prediction',
        cell: ({ row }) =>
          formatNumber(row.original.baseline_predictions),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      <Hero
        eyebrow="MODEL EVALUATION WORKSPACE"
        title="Forecast Lab"
        subtitle="Explore dengue forecasts, compare four machine learning models, and inspect historical prediction results."
      />

      {isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Failed to load forecast results.'
          }
          onRetry={() => refetch()}
        />
      ) : isLoading || !data ? (
        <div className="space-y-6">
          <ChartSkeleton heightClass="h-[400px]" />
          <KpiGridSkeleton count={3} />
        </div>
      ) : (
        <>
          <section className="space-y-4">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#46e5ee]">
                FINAL MODEL EVALUATION
              </p>

              <h3 className="font-display text-xl font-semibold text-[#55f0f5]">
                Four-Model Performance Comparison
              </h3>

              <p className="mt-1 text-sm text-[#8fa4c5]">
                All four models were evaluated on the same 496 test records.
              </p>
            </div>

            <div className="overflow-x-auto rounded-[15px] border border-[#29415f]">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-[#172944] text-[#91aacb]">
                  <tr>
                    <th className="px-4 py-4 font-semibold">Model</th>
                    <th className="px-4 py-4 text-right font-semibold">
                      MAE
                    </th>
                    <th className="px-4 py-4 text-right font-semibold">
                      RMSE
                    </th>
                    <th className="px-4 py-4 text-right font-semibold">
                      R² Score
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {finalModelComparison.map((item) => (
                    <tr
                      key={item.model}
                      className="border-t border-[#29415f] text-[#edf5ff]"
                    >
                      <td className="px-4 py-4 font-medium">
                        {item.model}
                        {item.model === 'Seasonal Random Forest' && (
                          <span className="ml-2 rounded-full bg-[#123d43] px-2 py-1 text-[10px] font-semibold text-[#55f0d5]">
                            Best MAE
                          </span>
                        )}
                        {item.model === 'District-wise Random Forest' && (
                          <span className="ml-2 rounded-full bg-[#26375a] px-2 py-1 text-[10px] font-semibold text-[#9bbcff]">
                            Best RMSE / R²
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 text-right font-mono">
                        {item.mae.toFixed(3)}
                      </td>

                      <td className="px-4 py-4 text-right font-mono">
                        {item.rmse.toFixed(3)}
                      </td>

                      <td className="px-4 py-4 text-right font-mono">
                        {item.r2.toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-[15px] border border-[#29415f] bg-[#14213b] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#91aacb]">
                  Best MAE
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-[#55f0d5]">
                  12.806
                </p>
                <p className="mt-1 text-xs text-[#8fa4c5]">
                  Seasonal Random Forest
                </p>
              </div>

              <div className="rounded-[15px] border border-[#29415f] bg-[#14213b] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#91aacb]">
                  Best RMSE
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-[#55f0d5]">
                  24.133
                </p>
                <p className="mt-1 text-xs text-[#8fa4c5]">
                  District-wise Random Forest
                </p>
              </div>

              <div className="rounded-[15px] border border-[#29415f] bg-[#14213b] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#91aacb]">
                  Best R² Score
                </p>
                <p className="mt-2 font-display text-2xl font-bold text-[#55f0d5]">
                  0.240
                </p>
                <p className="mt-1 text-xs text-[#8fa4c5]">
                  District-wise Random Forest
                </p>
              </div>
            </div>

            <p className="text-xs text-[#8fa4c5]">
              Lower MAE and RMSE indicate smaller prediction errors.
              Higher R² indicates better explanatory performance.
              The comparison above represents the final common test set,
              not the currently selected district.
            </p>
          </section>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="w-full max-w-xs">
              <label
                htmlFor="forecast-district-select"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.11em] text-[#91aacb]"
              >
                Select district
              </label>

              <select
                id="forecast-district-select"
                value={data.selected_district}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full rounded-lg border border-[#42e8f5]/70 bg-[#14213b] px-3 py-2 text-sm text-[#edf5ff] focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/40"
              >
                {data.districts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-[#8fa4c5]">
              {data.is_aggregated
                ? 'Showing combined monthly cases across all districts.'
                : `Showing forecast results for ${data.selected_district}.`}
            </p>
          </div>

          <ChartCard
            title="Actual vs predicted dengue cases"
            ariaLabel="Actual versus Random Forest and baseline prediction line chart"
          >
            {chartData.length === 0 ? (
              <EmptyState
                title="No forecast records"
                description="Forecast prediction outputs are empty for this selection."
              />
            ) : (
              <div className="h-[370px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 14,
                      right: 16,
                      left: 0,
                      bottom: 4,
                    }}
                  >
                    <CartesianGrid
                      stroke={CHART_GRID_STROKE}
                      vertical={false}
                    />

                    <XAxis
                      dataKey="monthLabel"
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => formatNumber(v)}
                    />

                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      formatter={(value: number, name: string) => [
                        formatDecimal(value, 2),
                        name,
                      ]}
                    />

                    <Legend
                      verticalAlign="top"
                      height={34}
                      wrapperStyle={{
                        color: '#dceaff',
                        fontSize: '12px',
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="actual_cases"
                      name="Actual Cases"
                      stroke="#42e8f5"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#42e8f5' }}
                      activeDot={{ r: 5 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="predicted_cases"
                      name="Random Forest Prediction"
                      stroke="#38d9bd"
                      strokeWidth={2.2}
                      dot={{ r: 3.5, fill: '#38d9bd' }}
                      activeDot={{ r: 5 }}
                    />

                    <Line
                      type="monotone"
                      dataKey="baseline_predictions"
                      name="Baseline Prediction"
                      stroke="#9b8cff"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={{ r: 3, fill: '#9b8cff' }}
                      activeDot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </ChartCard>

          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#f3f8ff]">
              Prediction records
            </h3>

            <DataTable
              data={data.series}
              columns={columns}
              pageSize={18}
            />
          </section>

          <div
            role="note"
            className="flex items-start gap-3 rounded-[15px] border border-amber-400/35 bg-amber-500/10 px-5 py-4 text-sm text-amber-100"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />

            <span>
              These are experimental predictions based on historical data
              and should not be treated as reliable live outbreak warnings.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
