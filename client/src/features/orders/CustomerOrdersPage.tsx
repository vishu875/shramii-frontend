import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { createOrder, fetchOrders } from "../../api/orderApi";
import { EmptyState, ErrorState, LoadingState } from "../../components/RequestState";
import { useServerData } from "../../hooks/useServerData";
import { errorMessage } from "../../utils/errorMessage";
import { PaymentAction } from "../payment/PaymentAction";
import type { OrderFormValues } from "./orderSchema";
import { orderSchema } from "./orderSchema";
import { OrderCard } from "./OrderCard";

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

function OrderForm({ onCreated }: { onCreated: () => Promise<void> }) {
  const [requestError, setRequestError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormValues>({ resolver: zodResolver(orderSchema) });

  async function submitOrder(values: OrderFormValues) {
    setRequestError("");
    try {
      await createOrder(values);
      reset();
      toast.success("Your order was created.");
      await onCreated();
    } catch (error) {
      const message = errorMessage(error);
      setRequestError(message);
      toast.error(message);
    }
  }

  return (
    <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
      <div>
        <p className="text-sm font-bold text-blue-700 dark:text-blue-400">Start a delivery</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Create a new order</h2>
      </div>
      <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(submitOrder)} noValidate>
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="pickupAddress">
          Pickup address
          <input className={fieldClass} id="pickupAddress" placeholder="Street, building, area" {...register("pickupAddress")} />
          {errors.pickupAddress && <span className="mt-1 block text-xs text-red-600">{errors.pickupAddress.message}</span>}
        </label>
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200" htmlFor="dropAddress">
          Drop-off address
          <input className={fieldClass} id="dropAddress" placeholder="Street, building, area" {...register("dropAddress")} />
          {errors.dropAddress && <span className="mt-1 block text-xs text-red-600">{errors.dropAddress.message}</span>}
        </label>
        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200 sm:col-span-2" htmlFor="itemDescription">
          What are you sending?
          <input className={fieldClass} id="itemDescription" placeholder="Brief item description" {...register("itemDescription")} />
          {errors.itemDescription && <span className="mt-1 block text-xs text-red-600">{errors.itemDescription.message}</span>}
        </label>
        {requestError && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{requestError}</p>}
        <button className="rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 sm:col-span-2 sm:justify-self-start" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Creating order..." : "Create order"}
        </button>
      </form>
    </section>
  );
}

export function CustomerOrderList({ orders, loading, error, onRetry, onPaid }: {
  orders: Awaited<ReturnType<typeof fetchOrders>> | null;
  loading: boolean;
  error: string | null;
  onRetry: () => Promise<void>;
  onPaid: () => Promise<void>;
}) {
  if (loading) return <LoadingState label="your orders" />;
  if (error) return <ErrorState message={error} onRetry={() => void onRetry()} />;
  if (!orders?.length) {
    return <EmptyState title="No orders yet" description="Create your first delivery above. Your order updates will appear here." />;
  }
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order}>
          {order.status === "CREATED" || order.status === "PAID"
            ? <PaymentAction onPaid={onPaid} orderId={order.id} status={order.status} />
            : order.status === "ASSIGNED" && (
            <Link className="inline-flex rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800" to={`/customer/tracking?orderId=${encodeURIComponent(order.id)}`}>
              Track live
            </Link>
          )}
        </OrderCard>
      ))}
    </div>
  );
}

export function CustomerOrdersPage({ showOrderForm = true }: { showOrderForm?: boolean }) {
  const { data, loading, error, reload } = useServerData("orders", fetchOrders);
  return (
    <div className="space-y-7">
      {showOrderForm && <OrderForm onCreated={reload} />}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Your deliveries</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">Your orders</h2>
          </div>
          {data && <span className="text-sm text-slate-500 dark:text-slate-400">{data.length} total</span>}
        </div>
        <CustomerOrderList error={error} loading={loading} onPaid={reload} onRetry={reload} orders={data} />
      </section>
    </div>
  );
}
