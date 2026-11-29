import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  CloudRain,
  Database,
  LayoutDashboard,
  Map as MapIcon,
  RotateCcw,
  TrendingUp,
  X,
} from 'lucide-react';
import { useFilterStore } from '../store/filterStore';

const NAV_ITEMS = [
  { to: '/', label: 'Command Center', icon: LayoutDashboard },
  { to: '/trends', label: 'Dengue Trends', icon: TrendingUp },
  { to: '/districts', label: 'District Intelligence', icon: MapIcon },
  { to: '/rainfall', label: 'Rainfall Signals', icon: CloudRain },
  { to: '/forecast', label: 'Forecast Lab', icon: Activity },
  { to: '/explorer', label: 'Data Explorer', icon: Database },
];

interface FilterSidebarProps {
  districts: string[];
  isLoadingMeta: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function FilterSidebar({
  districts,
  isLoadingMeta,
  mobileOpen,
  onCloseMobile,
}: FilterSidebarProps) {
  const { district, start, end, minDate, maxDate, setDistrict, setDateRange, resetFilters } =
    useFilterStore();

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  const isFiltered =
    district !== 'All Districts' || (minDate && start !== minDate) || (maxDate && end !== maxDate);

  const sidebarContent = (
    <div
      className="flex h-full w-72 flex-col justify-between border-r border-[rgba(99,183,255,0.18)] px-5 py-6 text-[#dceaff]"
      style={{
        background: 'linear-gradient(180deg, #0d1830 0%, #091224 100%)',
      }}
    >
      <div className="space-y-6 overflow-y-auto pr-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-display text-xl font-bold tracking-tight text-white">
              <span aria-hidden="true" className="mr-1.5">
                🦟
              </span>
              DengueWATCH
            </div>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8fa4c5]">
              KARNATAKA · DISEASE INTELLIGENCE
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="rounded-lg p-1.5 text-[#8fa4c5] hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#42e8f5] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <hr className="border-[rgba(99,183,255,0.15)]" />

        <nav aria-label="Workspace navigation">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8fa4c5]">
            WORKSPACE
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/70 ${
                      isActive
                        ? 'border border-[rgba(66,232,245,0.35)] bg-[rgba(66,232,245,0.12)] text-[#42e8f5]'
                        : 'border border-transparent text-[#dceaff] hover:bg-[#14213b]/80 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <hr className="border-[rgba(99,183,255,0.15)]" />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#dceaff]">
              GLOBAL FILTERS
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[#42e8f5] transition-colors hover:bg-[#42e8f5]/10 focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/60"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          <div>
            <label
              htmlFor="global-district-select"
              className="mb-1.5 block text-xs font-medium text-[#a9c5e6]"
            >
              District
            </label>
            <select
              id="global-district-select"
              value={district}
              disabled={isLoadingMeta}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-lg border border-[#42e8f5]/80 bg-white px-3 py-2 text-sm font-medium text-[#14243b] shadow-sm transition-colors focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/50 disabled:opacity-60"
            >
              <option value="All Districts">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label
                htmlFor="global-start-date"
                className="mb-1.5 block text-xs font-medium text-[#a9c5e6]"
              >
                Start date
              </label>
              <input
                id="global-start-date"
                type="date"
                value={start}
                min={minDate}
                max={end || maxDate}
                disabled={isLoadingMeta || !minDate}
                onChange={(e) => {
                  if (e.target.value) setDateRange(e.target.value, end || maxDate);
                }}
                className="w-full rounded-lg border border-[#294362] bg-[#152440] px-3 py-2 text-sm text-[#edf5ff] focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/50 disabled:opacity-60"
              />
            </div>
            <div>
              <label
                htmlFor="global-end-date"
                className="mb-1.5 block text-xs font-medium text-[#a9c5e6]"
              >
                End date
              </label>
              <input
                id="global-end-date"
                type="date"
                value={end}
                min={start || minDate}
                max={maxDate}
                disabled={isLoadingMeta || !maxDate}
                onChange={(e) => {
                  if (e.target.value) setDateRange(start || minDate, e.target.value);
                }}
                className="w-full rounded-lg border border-[#294362] bg-[#152440] px-3 py-2 text-sm text-[#edf5ff] focus:border-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/50 disabled:opacity-60"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-[rgba(99,183,255,0.15)] pt-4">
        <p className="text-[11px] text-[#8fa4c5]">Data view · Existing project datasets</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
