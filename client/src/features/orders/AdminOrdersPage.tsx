import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { assignOrder, fetchAgents, fetchOrders } from "../../api/orderApi";
import { EmptyState, ErrorState, LoadingState } from "../../components/RequestState";
import { useServerData } from "../../hooks/useServerData";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import type { OrderStatus } from "../../types/order";
import { errorMessage } from "../../utils/errorMessage";
import { OrderStatusBadge } from "./OrderStatusBadge";

const statuses: Array<"ALL" | OrderStatus> = ["ALL", "CREATED", "PAID", "ASSIGNED", "DELIVERED"];

function OrderStats({ counts }: { counts: Record<string, number> }) {
  const cards = [
    { label: "Total orders", value: counts.ALL, color: "text-violet-700 dark:text-violet-300" },
    { label: "Paid", value: counts.PAID, color: "text-blue-700 dark:text-blue-300" },
    { label: "Assigned", value: counts.ASSIGNED, color: "text-orange-700 dark:text-orange-300" },
    { label: "Delivered", value: counts.DELIVERED, color: "text-emerald-700 dark:text-emerald-300" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map((card) => (
        <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900" key={card.label}>
          <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
          <p className={`mt-2 text-3xl font-extrabold ${card.color}`}>{card.value}</p>
        </article>
      ))}
    </div>
  );
}

function OrderTable({ orders, agents, onAssigned }: {
  orders: Awaited<ReturnType<typeof fetchOrders>>;
  agents: Awaited<ReturnType<typeof fetchAgents>> | null;
  onAssigned: () => Promise<void>;
}) {
  const [selectedAgents, setSelectedAgents] = useState<Record<string, string>>({});
  const [savingOrder, setSavingOrder] = useState<string | null>(null);

  async function submitAssignment(orderId: string) {
    const agentId = selectedAgents[orderId];
    if (!agentId) return;
    setSavingOrder(orderId);
    try {
      await assignOrder(orderId, agentId);
      toast.success("Order assigned to the delivery agent.");
      await onAssigned();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSavingOrder(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
          <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Assign agent</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="px-4 py-4"><p className="font-semibold text-slate-900 dark:text-white">{order.itemDescription}</p><p className="mt-1 text-xs text-slate-500">{order.id.slice(-8)}</p></td>
              <td className="max-w-xs px-4 py-4 text-slate-600 dark:text-slate-300"><p className="truncate">{order.pickupAddress}</p><p className="mt-1 truncate text-slate-400">to {order.dropAddress}</p></td>
              <td className="px-4 py-4"><OrderStatusBadge status={order.status} /></td>
              <td className="px-4 py-4">
                {order.status === "PAID" ? (
                  <div className="flex items-center gap-2">
                    <select aria-label={`Assign agent to order ${order.id}`} className="max-w-40 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm dark:border-slate-700 dark:bg-slate-950" disabled={!agents?.length || savingOrder === order.id} onChange={(event) => setSelectedAgents((current) => ({ ...current, [order.id]: event.target.value }))} value={selectedAgents[order.id] ?? ""}>
                      <option value="">Select agent</option>
                      {agents?.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                    </select>
                    <button className="rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50" disabled={!selectedAgents[order.id] || savingOrder === order.id} onClick={() => void submitAssignment(order.id)} type="button">
                      {savingOrder === order.id ? "Assigning..." : "Assign"}
                    </button>
                  </div>
                ) : <span className="text-xs text-slate-500 dark:text-slate-400">{order.agentId ? "Agent assigned" : "Awaiting payment"}</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AdminOrdersPage() {
  const ordersQuery = useServerData("orders", fetchOrders);
  const agentsQuery = useServerData("agents", fetchAgents);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const debouncedSearch = useDebouncedValue(search, 250);
  const counts = useMemo(() => {
    const orders = ordersQuery.data ?? [];
    return {
      ALL: orders.length,
      CREATED: orders.filter((order) => order.status === "CREATED").length,
      PAID: orders.filter((order) => order.status === "PAID").length,
      ASSIGNED: orders.filter((order) => order.status === "ASSIGNED").length,
      DELIVERED: orders.filter((order) => order.status === "DELIVERED").length,
    };
  }, [ordersQuery.data]);
  const filteredOrders = (ordersQuery.data ?? []).filter((order) => {
    const matchesStatus = statusFilter === "ALL" || order.status === statusFilter;
    const query = debouncedSearch.trim().toLowerCase();
    const matchesSearch = [order.id, order.itemDescription, order.pickupAddress, order.dropAddress]
      .some((value) => value.toLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Order operations</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review delivery activity and assign paid orders to agents.</p>
      </div>
      {ordersQuery.error ? <ErrorState message={ordersQuery.error} onRetry={() => void ordersQuery.reload()} /> : ordersQuery.loading ? <LoadingState label="order statistics" /> : <OrderStats counts={counts} />}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex-1 text-sm font-semibold text-slate-700 dark:text-slate-300" htmlFor="order-search">
            Search orders
            <input className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white" id="order-search" onChange={(event) => setSearch(event.target.value)} placeholder="Order, item, or address" value={search} />
          </label>
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300" htmlFor="status-filter">
            Status
            <select className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white sm:min-w-44" id="status-filter" onChange={(event) => setStatusFilter(event.target.value as "ALL" | OrderStatus)} value={statusFilter}>
              {statuses.map((status) => <option key={status} value={status}>{status === "ALL" ? "All statuses" : status}</option>)}
            </select>
          </label>
        </div>
        {agentsQuery.error && <ErrorState message={agentsQuery.error} onRetry={() => void agentsQuery.reload()} />}
        {agentsQuery.loading && <p className="text-sm text-slate-500 dark:text-slate-400">Loading delivery agents…</p>}
        {!agentsQuery.loading && !agentsQuery.error && agentsQuery.data?.length === 0 && (
          <EmptyState title="No delivery agents yet" description="Create an agent account before assigning paid orders." />
        )}
        {!ordersQuery.error && !ordersQuery.loading && (filteredOrders.length
          ? <OrderTable agents={agentsQuery.data} onAssigned={ordersQuery.reload} orders={filteredOrders} />
          : <EmptyState title="No matching orders" description="Try changing the search or status filter." />)}
      </section>
    </div>
  );
}
