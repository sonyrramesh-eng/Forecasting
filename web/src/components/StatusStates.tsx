import { AlertCircle, Database } from 'lucide-react';

export function KpiGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-[116px] animate-pulse rounded-[17px] border border-[rgba(100,174,230,0.15)] bg-[#101a30]/80 p-5"
        >
          <div className="h-3 w-28 rounded bg-[#1b2b4a]" />
          <div className="mt-4 h-7 w-24 rounded bg-[#1b2b4a]" />
          <div className="mt-3 h-2.5 w-36 rounded bg-[#1b2b4a]" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ heightClass = 'h-[360px]' }: { heightClass?: string }) {
  return (
    <div
      className={`${heightClass} w-full animate-pulse rounded-[15px] border border-[rgba(99,183,255,0.13)] bg-[rgba(14,25,45,0.7)] p-4`}
    >
      <div className="flex h-full flex-col justify-between">
        <div className="h-4 w-40 rounded bg-[#1b2b4a]" />
        <div className="h-48 w-full rounded bg-[#16233e]/80" />
        <div className="h-3 w-full rounded bg-[#1b2b4a]" />
      </div>
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load dashboard data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-[17px] border border-rose-400/35 bg-rose-950/30 p-5 text-rose-100"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
        <div className="flex-1">
          <h3 className="font-display text-base font-semibold text-white">{title}</h3>
          <p className="mt-1 text-sm text-rose-200/90">{message}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 rounded-[10px] border border-rose-300/40 bg-rose-500/20 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-rose-500/30 focus:outline-none focus:ring-2 focus:ring-rose-300/60"
            >
              Retry request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[17px] border border-[rgba(99,183,255,0.18)] bg-[rgba(15,27,49,0.65)] px-6 py-10 text-center">
      <Database className="h-8 w-8 text-[#42e8f5]/75" />
      <h3 className="mt-3 font-display text-base font-semibold text-[#edf5ff]">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-[#8fa4c5]">{description}</p>
    </div>
  );
}
