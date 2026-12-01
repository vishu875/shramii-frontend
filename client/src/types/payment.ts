export interface PaymentIntent {
  mode: "simulated" | "razorpay";
  keyId?: string;
  providerOrderId: string;
  amount: number;
  currency: "INR";
  verificationToken?: string;
}

export interface PaymentVerification {
  orderId: string;
  providerOrderId: string;
  verificationToken?: string;
  paymentId?: string;
  signature?: string;
}

export interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayPaymentResponse) => void;
  modal: { ondismiss: () => void };
}

export interface RazorpayCheckout {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}
