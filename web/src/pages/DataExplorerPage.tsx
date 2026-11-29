import { useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Search } from 'lucide-react';
import { getRecordsExportUrl, useRecordsQuery } from '../api/client';
import { DataTable } from '../components/DataTable';
import { Hero } from '../components/Hero';
import { ChartSkeleton, ErrorState } from '../components/StatusStates';
import { useFilterStore } from '../store/filterStore';
import type { RecordRow } from '../types/api';
import { formatDecimal, formatNumber } from '../utils/format';

export function DataExplorerPage() {
  const { district, start, end } = useFilterStore();
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [district, start, end]);

  const { data, isLoading, isError, error, refetch } = useRecordsQuery({
    district,
    start,
    end,
    q: debouncedQuery,
    page,
    pageSize,
    sortBy,
    sortDir,
  });

  const handleSortChange = (columnId: string) => {
    if (sortBy === columnId) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(columnId);
      setSortDir('desc');
    }
    setPage(1);
  };

  const columns = useMemo<ColumnDef<RecordRow, unknown>[]>(
    () => [
      {
        accessorKey: 'district',
        header: 'District',
        cell: ({ row }) => (
          <span className="font-medium text-[#edf5ff]">{row.original.district}</span>
        ),
      },
      {
        accessorKey: 'date',
        header: 'Date',
      },
      {
        accessorKey: 'daily_cases',
        header: 'Daily Cases',
        cell: ({ row }) => (
          <span className="font-display font-semibold text-[#42e8f5]">
            {formatNumber(row.original.daily_cases)}
          </span>
        ),
      },
      {
        accessorKey: 'daily_suspected',
        header: 'Suspected',
        cell: ({ row }) => formatNumber(row.original.daily_suspected),
      },
      {
        accessorKey: 'daily_deaths',
        header: 'Deaths',
        cell: ({ row }) => formatNumber(row.original.daily_deaths),
      },
      {
        accessorKey: 'average_rainfall_mm',
        header: 'Avg Rainfall (mm)',
        cell: ({ row }) => formatDecimal(row.original.average_rainfall_mm, 2),
      },
      {
        accessorKey: 'reporting_stations',
        header: 'Stations',
        cell: ({ row }) => formatNumber(row.original.reporting_stations),
      },
    ],
    [],
  );

  const exportUrl = getRecordsExportUrl(district, start, end, debouncedQuery);

  return (
    <div className="space-y-6">
      <Hero
        eyebrow="TRANSPARENT DATA ACCESS"
        title="Data Explorer"
        subtitle="Filter, inspect and export the underlying combined dengue-rainfall records."
      />

      <div className="flex flex-col gap-4 rounded-[17px] border border-[rgba(99,183,255,0.16)] bg-[rgba(15,27,49,0.78)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm text-[#dceaff]">
            <strong className="font-display text-base text-[#42e8f5]">
              {formatNumber(data?.total ?? 0)}
            </strong>{' '}
            records match the current filters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-72 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#8fa4c5]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter district name or value..."
              aria-label="Search within visible records"
              className="w-full rounded-[10px] border border-[#294362] bg-[#14213b] py-2 pl-9 pr-3 text-sm text-[#edf5ff] placeholder:text-[#8fa4c5] focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/40"
            />
          </div>

          <a
            href={exportUrl}
            download="denguewatch_filtered_data.csv"
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#2d718b] px-4 py-2 text-sm font-medium text-[#eaffff] transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/60"
            style={{
              background: 'linear-gradient(90deg, #123e59, #174b61)',
            }}
          >
            <Download className="h-4 w-4" />
            Download filtered CSV
          </a>
        </div>
      </div>

      {isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load data explorer rows.'}
          onRetry={() => refetch()}
        />
      ) : isLoading && !data ? (
        <ChartSkeleton heightClass="h-[460px]" />
      ) : (
        <DataTable
          mode="server"
          data={data?.rows ?? []}
          columns={columns}
          page={data?.page ?? page}
          pageSize={pageSize}
          totalRows={data?.total ?? 0}
          totalPages={data?.total_pages ?? 1}
          sortBy={sortBy}
          sortDir={sortDir}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          onSortChange={handleSortChange}
        />
      )}
    </div>
  );
}
