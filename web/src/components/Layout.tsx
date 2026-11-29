import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { useMetaQuery } from '../api/client';
import { useFilterStore } from '../store/filterStore';
import { FilterSidebar } from './FilterSidebar';
import { ErrorState } from './StatusStates';

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: meta, isLoading, isError, error, refetch } = useMetaQuery();
  const initBounds = useFilterStore((s) => s.initBounds);

  useEffect(() => {
    if (meta?.min_date && meta?.max_date) {
      initBounds(meta.min_date, meta.max_date);
    }
  }, [meta, initBounds]);

  return (
    <div className="min-h-screen lg:pl-72">
      <FilterSidebar
        districts={meta?.districts ?? []}
        isLoadingMeta={isLoading}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[rgba(99,183,255,0.18)] bg-[#091224]/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg border border-[rgba(99,183,255,0.2)] bg-[#101a30] p-2 text-[#edf5ff] hover:border-[#42e8f5]/50 focus:outline-none focus:ring-2 focus:ring-[#42e8f5]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <span className="font-display text-base font-bold text-white">🦟 DengueWATCH</span>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#8fa4c5]">
              Karnataka · Disease Intelligence
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex min-h-screen max-w-[1500px] flex-col px-4 pb-10 pt-6 sm:px-8">
        <main className="flex-1">
          {isError ? (
            <ErrorState
              title="Cannot connect to DengueWATCH API"
              message={
                error instanceof Error
                  ? error.message
                  : 'Ensure the FastAPI server is running on port 8000.'
              }
              onRetry={() => refetch()}
            />
          ) : (
            <Outlet />
          )}
        </main>

        <footer className="mt-10 border-t border-[rgba(99,183,255,0.15)] pt-4">
          <div className="flex flex-col justify-between gap-2 text-[11px] text-[#7188a9] sm:flex-row sm:items-center">
            <span>DENGUEWATCH · KARNATAKA</span>
            <span>Research dashboard · Historical project data</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
