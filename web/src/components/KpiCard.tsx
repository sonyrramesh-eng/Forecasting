import { Info } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string;
  note?: string;
  tooltip?: string;
  highlight?: boolean;
}

export function KpiCard({ label, value, note, tooltip, highlight = false }: KpiCardProps) {
  return (
    <div
      className={`min-h-[116px] rounded-[17px] border p-5 transition-colors duration-200 ${
        highlight
          ? 'border-[rgba(66,232,245,0.42)] shadow-[0_10px_28px_rgba(0,0,0,0.22)]'
          : 'border-[rgba(100,174,230,0.22)] shadow-[0_12px_30px_rgba(0,0,0,0.16)]'
      }`}
      style={{
        background: highlight
          ? 'linear-gradient(145deg, rgba(20, 48, 75, 0.98), rgba(13, 31, 55, 0.98))'
          : 'linear-gradient(145deg, rgba(20, 36, 63, 0.98), rgba(13, 24, 44, 0.98))',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.11em] ${
            highlight ? 'text-[#a9d9f5]' : 'text-[#91aacb]'
          }`}
        >
          {label}
        </span>
        {tooltip && (
          <span className="group relative inline-flex">
            <button
              type="button"
              aria-label={`About ${label}`}
              className="rounded-full p-0.5 text-[#8fa4c5] transition-colors hover:text-[#42e8f5] focus:outline-none focus:ring-2 focus:ring-[#42e8f5]/60"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
            <span
              role="tooltip"
              className="pointer-events-none absolute right-0 top-6 z-30 w-56 rounded-lg border border-[rgba(66,232,245,0.3)] bg-[#0b1528] p-2.5 text-[11px] font-normal normal-case tracking-normal text-[#dceaff] opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              {tooltip}
            </span>
          </span>
        )}
      </div>
      <div
        className={`mt-2 font-display text-[29px] font-bold leading-none ${
          highlight ? 'text-[#55f0f5]' : 'text-[#47e5f1]'
        }`}
      >
        {value}
      </div>
      {note && <p className="mt-2 text-[11px] text-[#8199bb]">{note}</p>}
    </div>
  );
}
