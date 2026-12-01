import { apiClient } from "./client";
import type { Agent, NewOrderInput, Order } from "../types/order";

export async function fetchOrders(): Promise<Order[]> {
  const response = await apiClient.get<Order[]>("/orders");
  return response.data;
}

export async function fetchAgents(): Promise<Agent[]> {
  const response = await apiClient.get<Agent[]>("/agents");
  return response.data;
}

export async function createOrder(input: NewOrderInput): Promise<Order> {
  const response = await apiClient.post<Order>("/orders", input);
  return response.data;
}

export async function assignOrder(orderId: string, agentId: string): Promise<Order> {
  const response = await apiClient.patch<Order>(`/orders/${orderId}/assign`, { agentId });
  return response.data;
}

export async function markOrderDelivered(orderId: string): Promise<Order> {
  const response = await apiClient.patch<Order>(`/orders/${orderId}/deliver`);
  return response.data;
}
