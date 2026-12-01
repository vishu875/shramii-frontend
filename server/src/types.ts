export type UserRole = "ADMIN" | "AGENT" | "CUSTOMER";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface OrderRecord {
  id: string;
  customerId: string;
  pickupAddress: string;
  dropAddress: string;
  itemDescription: string;
  status: "CREATED" | "PAID" | "ASSIGNED" | "DELIVERED";
  agentId: string | null;
}

export interface PaymentIntentRecord {
  id: string;
  orderId: string;
  customerId: string;
  providerOrderId: string;
  amount: number;
  currency: "INR";
  mode: "simulated" | "razorpay";
  verificationToken: string | null;
  status: "CREATED" | "PAID";
}

export interface Database {
  users: UserRecord[];
  orders: OrderRecord[];
  paymentIntents: PaymentIntentRecord[];
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}
