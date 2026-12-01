import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { fetchOrders, markOrderDelivered } from "../../api/orderApi";
import { EmptyState, ErrorState, LoadingState } from "../../components/RequestState";
import { useServerData } from "../../hooks/useServerData";
import type { Order } from "../../types/order";
import { errorMessage } from "../../utils/errorMessage";
import { LiveMap, routePoints } from "../tracking/LiveMap";
import { TrackingConnectionBadge } from "../tracking/TrackingConnectionBadge";
import { useLiveTracking, type LocationPoint, type TrackingStatus } from "../tracking/useLiveTracking";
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

function AgentLocationPanel({
  orders,
  activeOrder,
  location,
  sharing,
  status,
  onSelect,
  onToggle,
}: {
  orders: Order[];
  activeOrder: Order;
  location: LocationPoint | null;
  sharing: boolean;
  status: TrackingStatus;
  onSelect: (orderId: string) => void;
  onToggle: () => void;
}) {
  return (
    <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Live location</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">Share your delivery route</h2>
        </div>
        <TrackingConnectionBadge status={sharing ? status : "offline"} />
      </div>
      {orders.length > 1 && (
        <label className="mt-4 block max-w-sm text-sm font-semibold text-slate-700 dark:text-slate-300" htmlFor="active-delivery">
          Active delivery
          <select className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-950" id="active-delivery" onChange={(event) => onSelect(event.target.value)} value={activeOrder.id}>
            {orders.map((order) => <option key={order.id} value={order.id}>{order.itemDescription} · {order.id.slice(-8)}</option>)}
          </select>
        </label>
      )}
      <div className="mt-4"><LiveMap compact location={location} order={activeOrder} /></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {location ? `Current point: ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : "Choose a delivery to share your route."}
        </p>
        <button className={`rounded-xl px-4 py-2.5 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 ${sharing ? "bg-slate-700 hover:bg-slate-800 focus:ring-slate-500" : "bg-emerald-700 hover:bg-emerald-800 focus:ring-emerald-500"}`} onClick={onToggle} type="button">
          {sharing ? "Stop sharing location" : "Start sharing location"}
        </button>
      </div>
    </section>
  );
}

function AgentDeliveryList({ orders, onDelivered }: { orders: Order[]; onDelivered: () => Promise<void> }) {
  return (
    <section>
      <div className="mb-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">My deliveries</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Orders assigned to you appear here.</p>
      </div>
      {orders.length === 0
        ? <EmptyState title="No assigned deliveries" description="When an order is assigned to you, you’ll find it here." />
        : <div className="grid gap-4 lg:grid-cols-2">{orders.map((order) => (
          <OrderCard key={order.id} order={order}>
            {order.status === "ASSIGNED"
              ? <DeliveryAction onDelivered={onDelivered} orderId={order.id} />
              : <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Delivery completed</p>}
          </OrderCard>
        ))}</div>}
    </section>
  );
}

export function AgentOrdersPage() {
  const { data, loading, error, reload } = useServerData("orders", fetchOrders);
  const [selectedId, setSelectedId] = useState("");
  const [sharing, setSharing] = useState(false);
  const [location, setLocation] = useState<LocationPoint | null>(null);
  const assignedOrders = (data ?? []).filter((order) => order.status === "ASSIGNED");
  const activeOrder = assignedOrders.find((order) => order.id === selectedId) ?? assignedOrders[0] ?? null;
  const tracking = useLiveTracking("AGENT", sharing ? activeOrder?.id ?? null : null);

  useEffect(() => {
    if (activeOrder) {
      const [lat, lng] = routePoints(activeOrder.id).pickup;
      setLocation({ lat, lng, updatedAt: new Date().toISOString() });
    } else {
      setSharing(false);
    }
  }, [activeOrder?.id]);

  useEffect(() => {
    if (!sharing || !activeOrder) return;
    let point = routePoints(activeOrder.id).pickup;
    const timer = setInterval(() => {
      point = [point[0] + 0.0004, point[1] + 0.0006];
      const next = { lat: point[0], lng: point[1], updatedAt: new Date().toISOString() };
      setLocation(next);
      tracking.sendLocation(next);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeOrder?.id, sharing, tracking.sendLocation]);

  if (loading) return <LoadingState label="assigned orders" />;
  if (error) return <ErrorState message={error} onRetry={() => void reload()} />;
  return (
    <div className="space-y-7">
      {activeOrder && (
        <AgentLocationPanel
          activeOrder={activeOrder}
          location={location}
          onSelect={setSelectedId}
          onToggle={() => setSharing((current) => !current)}
          orders={assignedOrders}
          sharing={sharing}
          status={tracking.status}
        />
      )}
      <AgentDeliveryList onDelivered={reload} orders={data ?? []} />
    </div>
  );
}
