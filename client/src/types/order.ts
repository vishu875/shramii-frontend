export type OrderStatus = "CREATED" | "PAID" | "ASSIGNED" | "DELIVERED";

export interface Order {
  id: string;
  customerId: string;
  pickupAddress: string;
  dropAddress: string;
  itemDescription: string;
  status: OrderStatus;
  agentId: string | null;
}

export interface Agent {
  id: string;
  name: string;
  email: string;
}

export interface NewOrderInput {
  pickupAddress: string;
  dropAddress: string;
  itemDescription: string;
}
