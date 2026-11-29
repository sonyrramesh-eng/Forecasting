import type { ReactNode } from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  ariaLabel: string;
  children: ReactNode;
  className?: string;
}

export function ChartCard({ title, subtitle, ariaLabel, children, className = '' }: ChartCardProps) {
  return (
    <div className={`flex flex-col ${className}`}>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-[#f3f8ff]">{title}</h3>
        {subtitle && <span className="text-xs text-[#8fa4c5]">{subtitle}</span>}
      </div>
      <div
        role="region"
        aria-label={ariaLabel}
        className="flex-1 rounded-[15px] border border-[rgba(99,183,255,0.13)] bg-[rgba(14,25,45,0.7)] p-3 sm:p-4"
      >
        {children}
      </div>
    </div>
  );
}
