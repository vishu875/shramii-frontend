import type { OrderStatus } from "../../types/order";

const statusStyles: Record<OrderStatus, string> = {
  CREATED: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  PAID: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  ASSIGNED: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  DELIVERED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      aria-label={`Order status: ${status}`}
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[status]}`}
      role="status"
    >
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
