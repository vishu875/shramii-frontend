import { apiClient } from "./client";
import type { PaymentIntent, PaymentVerification } from "../types/payment";

export interface PaymentResult {
  status: "PAID";
}

export async function createPaymentIntent(orderId: string): Promise<PaymentIntent> {
  const response = await apiClient.post<PaymentIntent>("/payments/intent", { orderId });
  return response.data;
}

export async function verifyPayment(input: PaymentVerification): Promise<PaymentResult> {
  const response = await apiClient.post<PaymentResult>("/payments/verify", input);
  return response.data;
}
