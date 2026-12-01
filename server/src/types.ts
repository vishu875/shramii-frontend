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

export interface Database {
  users: UserRecord[];
  orders: OrderRecord[];
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}
