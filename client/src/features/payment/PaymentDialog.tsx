import { CheckCircle2, CreditCard, XCircle } from "lucide-react";

type PaymentScreen = "checkout" | "processing" | "success" | "failure";

interface PaymentDialogProps {
  screen: PaymentScreen;
  message: string;
  onSuccess: () => void;
  onFailure: () => void;
  onRetry: () => void;
  onClose: () => void;
}

function DialogContent({ screen, message }: Pick<PaymentDialogProps, "screen" | "message">) {
  if (screen === "processing") {
    return <><span className="mx-auto block size-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-700" /><p className="mt-4 font-semibold">Verifying payment securely…</p></>;
  }
  if (screen === "success") {
    return <><CheckCircle2 className="mx-auto text-emerald-600" size={42} /><h3 className="mt-3 text-xl font-bold">Payment successful</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Your order is now marked as paid.</p></>;
  }
  if (screen === "failure") {
    return <><XCircle className="mx-auto text-red-600" size={42} /><h3 className="mt-3 text-xl font-bold">Payment not completed</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p></>;
  }
  return <><CreditCard className="mx-auto text-blue-700 dark:text-blue-400" size={38} /><h3 className="mt-3 text-xl font-bold">Test checkout</h3><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Choose a simulated result. The backend verifies successful test payments before updating the order.</p></>;
}

export function PaymentDialog(props: PaymentDialogProps) {
  const { screen, onSuccess, onFailure, onRetry, onClose } = props;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4" onClick={screen === "checkout" ? onClose : undefined}>
      <section
        aria-labelledby="payment-dialog-title"
        aria-modal="true"
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div id="payment-dialog-title"><DialogContent message={props.message} screen={screen} /></div>
        {screen === "checkout" && (
          <div className="mt-6 grid gap-2">
            <button className="rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white hover:bg-blue-800" onClick={onSuccess} type="button">Pay successfully (test)</button>
            <button className="rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800" onClick={onFailure} type="button">Simulate failure</button>
          </div>
        )}
        {screen === "failure" && (
          <div className="mt-6 flex justify-center gap-2">
            <button className="rounded-xl bg-blue-700 px-4 py-2.5 font-semibold text-white hover:bg-blue-800" onClick={onRetry} type="button">Try again</button>
            <button className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold dark:border-slate-700" onClick={onClose} type="button">Close</button>
          </div>
        )}
        {screen === "success" && <button className="mt-6 rounded-xl bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800" onClick={onClose} type="button">Done</button>}
      </section>
    </div>
  );
}
