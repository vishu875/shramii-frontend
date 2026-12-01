import { useSearchParams } from "react-router-dom";
import { fetchOrders } from "../../api/orderApi";
import { EmptyState, ErrorState, LoadingState } from "../../components/RequestState";
import { useServerData } from "../../hooks/useServerData";
import { LiveMap } from "./LiveMap";
import { TrackingConnectionBadge } from "./TrackingConnectionBadge";
import { useLiveTracking } from "./useLiveTracking";

export function CustomerTrackingPage() {
  const { data, loading, error, reload } = useServerData("orders", fetchOrders);
  const [searchParams, setSearchParams] = useSearchParams();
  const assignedOrders = (data ?? []).filter((order) => order.status === "ASSIGNED");
  const selectedOrder = assignedOrders.find((order) => order.id === searchParams.get("orderId"))
    ?? assignedOrders[0]
    ?? null;
  const tracking = useLiveTracking("CUSTOMER", selectedOrder?.id ?? null);

  if (loading) return <LoadingState label="trackable orders" />;
  if (error) return <ErrorState message={error} onRetry={() => void reload()} />;
  if (!selectedOrder) {
    return <EmptyState title="No live deliveries yet" description="Once an agent is assigned to one of your orders, live tracking will appear here." />;
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Live delivery tracking</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Follow your assigned delivery on the map.</p>
        </div>
        <TrackingConnectionBadge status={tracking.status} />
      </div>
      {assignedOrders.length > 1 && (
        <label className="block max-w-sm text-sm font-semibold text-slate-700 dark:text-slate-300" htmlFor="tracked-order">
          Select an order
          <select
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900"
            id="tracked-order"
            onChange={(event) => setSearchParams({ orderId: event.target.value })}
            value={selectedOrder.id}
          >
            {assignedOrders.map((order) => <option key={order.id} value={order.id}>{order.itemDescription} · {order.id.slice(-8)}</option>)}
          </select>
        </label>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)]">
        <LiveMap location={tracking.location} order={selectedOrder} />
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-400">On the way</p>
          <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{selectedOrder.itemDescription}</h2>
          <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">Pickup</p>
          <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">{selectedOrder.pickupAddress}</p>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Drop-off</p>
          <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">{selectedOrder.dropAddress}</p>
          <p className="mt-5 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {tracking.location ? `Last location update: ${new Date(tracking.location.updatedAt).toLocaleTimeString()}` : "Waiting for the first location update."}
          </p>
        </aside>
      </div>
    </section>
  );
}
