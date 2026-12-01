import { RefreshCw } from "lucide-react";

export function LoadingState({ label }: { label: string }) {
  return (
    <div aria-label={`Loading ${label}`} aria-live="polite" className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div className="h-28 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800" key={item} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/40" role="alert">
      <p className="font-semibold text-red-800 dark:text-red-200">Could not load this information</p>
      <p className="mt-1 text-sm text-red-700 dark:text-red-300">{message}</p>
      <button
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-800 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 dark:border-red-800 dark:text-red-200 dark:hover:bg-red-900"
        onClick={onRetry}
        type="button"
      >
        <RefreshCw aria-hidden="true" size={15} /> Retry
      </button>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
      <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>
    </div>
  );
}
