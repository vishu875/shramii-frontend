import type { TrackingStatus } from "./useLiveTracking";

const connectionStyles: Record<TrackingStatus, string> = {
  live: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  reconnecting: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  offline: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const labels: Record<TrackingStatus, string> = {
  live: "Live",
  reconnecting: "Reconnecting",
  offline: "Offline",
};

export function TrackingConnectionBadge({ status }: { status: TrackingStatus }) {
  return (
    <span aria-live="polite" className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${connectionStyles[status]}`}>
      <span className={`size-2 rounded-full ${status === "live" ? "animate-pulse bg-emerald-600" : "bg-current opacity-60"}`} />
      {labels[status]}
    </span>
  );
}
