import { useState } from "react";
import { toast } from "react-hot-toast";
import { fetchOrders, markOrderDelivered } from "../../api/orderApi";
import { EmptyState, ErrorState, LoadingState } from "../../components/RequestState";
import { useAsyncData } from "../../hooks/useAsyncData";
import { errorMessage } from "../../utils/errorMessage";
import { OrderCard } from "./OrderCard";

function DeliveryAction({ orderId, onDelivered }: { orderId: string; onDelivered: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function deliverOrder() {
    setSaving(true);
    try {
      await markOrderDelivered(orderId);
      toast.success("Delivery marked as complete.");
      await onDelivered();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <button className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60" disabled={saving} onClick={() => void deliverOrder()} type="button">
      {saving ? "Updating..." : "Mark delivered"}
    </button>
  );
}

export function AgentOrdersPage() {
  const { data, loading, error, reload } = useAsyncData(fetchOrders);
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">My deliveries</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Orders assigned to you appear here.</p>
      </div>
      {loading && <LoadingState label="assigned orders" />}
      {error && <ErrorState message={error} onRetry={() => void reload()} />}
      {!loading && !error && !data?.length && <EmptyState title="No assigned deliveries" description="When an order is assigned to you, you’ll find it here." />}
      {!loading && !error && Boolean(data?.length) && (
        <div className="grid gap-4 lg:grid-cols-2">
          {data?.map((order) => (
            <OrderCard key={order.id} order={order}>
              {order.status === "ASSIGNED"
                ? <DeliveryAction onDelivered={reload} orderId={order.id} />
                : <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Delivery completed</p>}
            </OrderCard>
          ))}
        </div>
      )}
    </section>
  );
}
