import { useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';

interface ClientDataTableProps<TData> {
  mode?: 'client';
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  pageSize?: number;
  emptyMessage?: string;
}

interface ServerDataTableProps<TData> {
  mode: 'server';
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  page: number;
  pageSize: number;
  totalRows: number;
  totalPages: number;
  sortBy: string;
  sortDir: 'asc' | 'desc';
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSortChange: (columnId: string) => void;
  emptyMessage?: string;
}

type DataTableProps<TData> = ClientDataTableProps<TData> | ServerDataTableProps<TData>;

export function DataTable<TData>(props: DataTableProps<TData>) {
  const [clientSorting, setClientSorting] = useState<SortingState>([]);
  const isServer = props.mode === 'server';

  const table = useReactTable({
    data: props.data,
    columns: props.columns,
    state: isServer
      ? {
          sorting: [{ id: props.sortBy, desc: props.sortDir === 'desc' }],
        }
      : {
          sorting: clientSorting,
        },
    manualSorting: isServer,
    manualPagination: isServer,
    onSortingChange: isServer ? undefined : setClientSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: isServer ? undefined : getSortedRowModel(),
    getPaginationRowModel: isServer ? undefined : getPaginationRowModel(),
    initialState: isServer
      ? undefined
      : {
          pagination: { pageSize: props.pageSize ?? 12 },
        },
  });

  const emptyMessage = props.emptyMessage ?? 'No records match the current filters.';
  const rows = table.getRowModel().rows;

  const currentPage = isServer ? props.page : table.getState().pagination.pageIndex + 1;
  const totalPages = isServer ? Math.max(1, props.totalPages) : Math.max(1, table.getPageCount());

  return (
    <div className="overflow-hidden rounded-[14px] border border-[rgba(99,183,255,0.18)] bg-[rgba(14,25,45,0.75)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-[rgba(99,183,255,0.16)] bg-[#101a30]/95 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#91aacb]">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const colId = header.column.id;
                  const sortState = isServer
                    ? props.sortBy === colId
                      ? props.sortDir
                      : false
                    : header.column.getIsSorted();

                  return (
                    <th key={header.id} className="whitespace-nowrap px-4 py-3">
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (isServer) {
                              props.onSortChange(colId);
                            } else {
                              header.column.toggleSorting(sortState === 'asc');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded text-left transition-colors hover:text-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/50"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sortState === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[#42e8f5]" />
                          ) : sortState === 'desc' ? (
                            <ArrowDown className="h-3.5 w-3.5 text-[#42e8f5]" />
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-50" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-[rgba(99,183,255,0.1)] text-[#dceaff]">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={props.columns.length}
                  className="px-4 py-8 text-center text-sm text-[#8fa4c5]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[rgba(66,232,245,0.05)]"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="whitespace-nowrap px-4 py-2.5 text-[13px]">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {(totalPages > 1 || isServer) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(99,183,255,0.14)] bg-[#0f1b31]/90 px-4 py-2.5 text-xs text-[#8fa4c5]">
          <div className="flex items-center gap-3">
            <span>
              Page <strong className="text-[#edf5ff]">{currentPage}</strong> of{' '}
              <strong className="text-[#edf5ff]">{totalPages}</strong>
            </span>
            {isServer && props.onPageSizeChange && (
              <label className="inline-flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={props.pageSize}
                  onChange={(e) => props.onPageSizeChange?.(Number(e.target.value))}
                  className="rounded border border-[#294362] bg-[#14213b] px-2 py-1 text-xs text-[#edf5ff] focus:border-[#42e8f5] focus:outline-none"
                >
                  {[25, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() =>
                isServer ? props.onPageChange(currentPage - 1) : table.previousPage()
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[rgba(99,183,255,0.2)] bg-[#14213b] px-2.5 py-1.5 text-xs font-medium text-[#dceaff] transition-colors hover:border-[#42e8f5]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                isServer ? props.onPageChange(currentPage + 1) : table.nextPage()
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[rgba(99,183,255,0.2)] bg-[#14213b] px-2.5 py-1.5 text-xs font-medium text-[#dceaff] transition-colors hover:border-[#42e8f5]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
