import { MapPin } from "lucide-react";
import type { ReactNode } from "react";
import type { Order } from "../../types/order";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { OrderStatusStepper } from "./OrderStatusStepper";

export function OrderCard({ order, children }: { order: Order; children?: ReactNode }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Order {order.id.slice(-8)}</p>
          <h3 className="mt-1 font-bold text-slate-900 dark:text-white">{order.itemDescription}</h3>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <div className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <p className="flex gap-2 text-slate-600 dark:text-slate-300"><MapPin aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-600" size={16} /><span><b className="text-slate-800 dark:text-slate-100">Pickup</b><br />{order.pickupAddress}</span></p>
        <p className="flex gap-2 text-slate-600 dark:text-slate-300"><MapPin aria-hidden="true" className="mt-0.5 shrink-0 text-blue-600" size={16} /><span><b className="text-slate-800 dark:text-slate-100">Drop-off</b><br />{order.dropAddress}</span></p>
      </div>
      <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
        <OrderStatusStepper status={order.status} />
      </div>
      {children && <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">{children}</div>}
    </article>
  );
}
