import { Check } from "lucide-react";
import type { OrderStatus } from "../../types/order";

const steps: OrderStatus[] = ["CREATED", "PAID", "ASSIGNED", "DELIVERED"];

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  const currentStep = steps.indexOf(status);
  return (
    <ol aria-label={`Order progress: ${status.toLowerCase()}`} className="grid grid-cols-4">
      {steps.map((step, index) => {
        const complete = index <= currentStep;
        return (
          <li className="relative flex flex-col items-center text-center" key={step}>
            {index > 0 && <span aria-hidden="true" className={`absolute right-1/2 top-3 h-0.5 w-full ${index <= currentStep ? "bg-blue-500" : "bg-slate-200 dark:bg-slate-700"}`} />}
            <span className={`relative z-10 grid size-6 place-items-center rounded-full text-[10px] font-bold ${complete ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-300"}`}>
              {index < currentStep ? <Check aria-hidden="true" size={13} /> : index + 1}
            </span>
            <span className={`mt-2 text-[10px] font-semibold sm:text-xs ${complete ? "text-slate-800 dark:text-slate-200" : "text-slate-400"}`}>
              {step.charAt(0) + step.slice(1).toLowerCase()}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
