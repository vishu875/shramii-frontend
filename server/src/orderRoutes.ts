import { Router } from "express";
import type { RequestHandler } from "express";
import { readDatabase, writeDatabase } from "./database.js";
import { requireAuth, requireRole } from "./auth.js";
import type { OrderRecord } from "./types.js";

const orderRoutes = Router();

function asyncHandler(handler: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

const listOrders: RequestHandler = async (req, res) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const database = await readDatabase();
  const orders = database.orders.filter((order) => {
    if (user.role === "ADMIN") return true;
    if (user.role === "AGENT") return order.agentId === user.id;
    return order.customerId === user.id;
  });
  res.json(orders);
};

const listAgents: RequestHandler = async (_req, res) => {
  const database = await readDatabase();
  res.json(database.users.filter((user) => user.role === "AGENT").map(({ id, name, email }) => ({
    id,
    name,
    email,
  })));
};

const createOrder: RequestHandler = async (req, res) => {
  const user = req.user;
  const input = readNewOrderInput(req.body);
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (!input) {
    res.status(400).json({ error: "Pickup address, drop address, and item description are required" });
    return;
  }
  const database = await readDatabase();
  const order: OrderRecord = {
    ...input,
    id: `order-${crypto.randomUUID()}`,
    customerId: user.id,
    status: "CREATED",
    agentId: null,
  };
  database.orders.unshift(order);
  await writeDatabase(database);
  res.status(201).json(order);
};

const assignOrder: RequestHandler = async (req, res) => {
  const { agentId } = isRecord(req.body) ? req.body : {};
  if (typeof agentId !== "string" || !agentId) {
    res.status(400).json({ error: "A delivery agent is required" });
    return;
  }
  const database = await readDatabase();
  const order = database.orders.find((candidate) => candidate.id === req.params.orderId);
  const agent = database.users.find((candidate) => candidate.id === agentId && candidate.role === "AGENT");
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  if (!agent) {
    res.status(404).json({ error: "Delivery agent not found" });
    return;
  }
  if (order.status !== "PAID") {
    res.status(409).json({ error: "Only paid orders can be assigned" });
    return;
  }
  order.agentId = agent.id;
  order.status = "ASSIGNED";
  await writeDatabase(database);
  res.json(order);
};

const deliverOrder: RequestHandler = async (req, res) => {
  const user = req.user;
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const database = await readDatabase();
  const order = database.orders.find((candidate) => candidate.id === req.params.orderId);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  if (order.agentId !== user.id) {
    res.status(403).json({ error: "This order is not assigned to you" });
    return;
  }
  if (order.status !== "ASSIGNED") {
    res.status(409).json({ error: "Only assigned orders can be delivered" });
    return;
  }
  order.status = "DELIVERED";
  await writeDatabase(database);
  res.json(order);
};

function readNewOrderInput(value: unknown): Pick<OrderRecord, "pickupAddress" | "dropAddress" | "itemDescription"> | null {
  if (!isRecord(value)) return null;
  const { pickupAddress, dropAddress, itemDescription } = value;
  if (
    typeof pickupAddress !== "string" || !pickupAddress.trim() ||
    typeof dropAddress !== "string" || !dropAddress.trim() ||
    typeof itemDescription !== "string" || !itemDescription.trim()
  ) return null;
  return {
    pickupAddress: pickupAddress.trim(),
    dropAddress: dropAddress.trim(),
    itemDescription: itemDescription.trim(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

orderRoutes.get("/orders", requireAuth, asyncHandler(listOrders));
orderRoutes.get("/agents", requireAuth, requireRole("ADMIN"), asyncHandler(listAgents));
orderRoutes.post("/orders", requireAuth, requireRole("CUSTOMER"), asyncHandler(createOrder));
orderRoutes.patch("/orders/:orderId/assign", requireAuth, requireRole("ADMIN"), asyncHandler(assignOrder));
orderRoutes.patch("/orders/:orderId/deliver", requireAuth, requireRole("AGENT"), asyncHandler(deliverOrder));

export { orderRoutes };
