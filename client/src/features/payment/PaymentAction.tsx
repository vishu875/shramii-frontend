import { useState } from "react";
import { toast } from "react-hot-toast";
import { createPaymentIntent, verifyPayment } from "../../api/paymentApi";
import type { OrderStatus } from "../../types/order";
import type { PaymentIntent, RazorpayPaymentResponse } from "../../types/payment";
import { errorMessage } from "../../utils/errorMessage";
import { loadRazorpayScript } from "./loadRazorpayScript";
import { PaymentDialog } from "./PaymentDialog";

type PaymentScreen = "checkout" | "processing" | "success" | "failure";

interface PaymentActionProps {
  orderId: string;
  status: OrderStatus;
  onPaid: () => Promise<void>;
}

export function PaymentAction({ orderId, status, onPaid }: PaymentActionProps) {
  const [screen, setScreen] = useState<PaymentScreen | null>(null);
  const [intent, setIntent] = useState<PaymentIntent | null>(null);
  const [message, setMessage] = useState("");
  const [starting, setStarting] = useState(false);

  async function beginCheckout() {
    setStarting(true);
    setMessage("");
    setScreen("processing");
    try {
      const newIntent = await createPaymentIntent(orderId);
      setIntent(newIntent);
      if (newIntent.mode === "simulated") {
        setScreen("checkout");
        return;
      }
      await openRazorpayCheckout(newIntent);
    } catch (error) {
      showFailure(errorMessage(error));
    } finally {
      setStarting(false);
    }
  }

  async function openRazorpayCheckout(newIntent: PaymentIntent) {
    const key = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!key) throw new Error("Set VITE_RAZORPAY_KEY_ID to use Razorpay checkout.");
    if (!key.startsWith("rzp_test_") || newIntent.keyId !== key) {
      throw new Error("Use the matching Razorpay test key from the server and client environment files.");
    }
    if (!(await loadRazorpayScript()) || !window.Razorpay) {
      throw new Error("Razorpay checkout could not be loaded. Check your connection and try again.");
    }
    const checkout = new window.Razorpay({
      key,
      amount: newIntent.amount,
      currency: newIntent.currency,
      name: "Shramii",
      description: "Delivery order payment",
      order_id: newIntent.providerOrderId,
      handler: (response) => { void verifyGatewayPayment(newIntent, response); },
      modal: { ondismiss: () => showFailure("Checkout was closed before payment completed.") },
    });
    setScreen(null);
    checkout.open();
  }

  async function completeSimulatedPayment() {
    if (!intent?.verificationToken) {
      showFailure("The test payment session is invalid. Please try again.");
      return;
    }
    setScreen("processing");
    try {
      await markOrderPaid({
        orderId,
        providerOrderId: intent.providerOrderId,
        verificationToken: intent.verificationToken,
      });
    } catch (error) {
      showFailure(errorMessage(error));
    }
  }

  async function verifyGatewayPayment(
    paymentIntent: PaymentIntent,
    response: RazorpayPaymentResponse,
  ) {
    setScreen("processing");
    try {
      if (paymentIntent.providerOrderId !== response.razorpay_order_id) {
        throw new Error("Payment order did not match this delivery.");
      }
      await markOrderPaid({
        orderId,
        providerOrderId: response.razorpay_order_id,
        paymentId: response.razorpay_payment_id,
        signature: response.razorpay_signature,
      });
    } catch (error) {
      showFailure(errorMessage(error));
    }
  }

  async function markOrderPaid(input: Parameters<typeof verifyPayment>[0]) {
    const result = await verifyPayment(input);
    if (result.status !== "PAID") throw new Error("Payment verification was not successful.");
    toast.success("Payment confirmed by the server.");
    setScreen("success");
    await onPaid();
  }

  function showFailure(reason: string) {
    setMessage(reason);
    setScreen("failure");
    toast.error(reason);
  }

  function simulateFailure() {
    showFailure("The test checkout was declined. Your order is still unpaid.");
  }

  if (!screen && status !== "CREATED" && status !== "PAID") return null;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {status === "CREATED" && (
        <button
          className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
          disabled={starting}
          onClick={() => void beginCheckout()}
          type="button"
        >
          {starting ? "Starting checkout..." : "Pay ₹199"}
        </button>
      )}
      {status === "PAID" && <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">Payment confirmed</span>}
      {screen && (
        <PaymentDialog
          message={message}
          onClose={() => setScreen(null)}
          onFailure={simulateFailure}
          onRetry={() => void beginCheckout()}
          onSuccess={() => void completeSimulatedPayment()}
          screen={screen}
        />
      )}
    </div>
  );
}
