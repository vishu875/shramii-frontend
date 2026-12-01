import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import type { RequestHandler } from "express";
import { config } from "./config.js";
import { readDatabase, writeDatabase } from "./database.js";
import { requireAuth, requireRole } from "./auth.js";
import type { PaymentIntentRecord } from "./types.js";

const paymentRoutes = Router();
const deliveryFeePaise = 19_900;

interface VerifyInput {
  orderId: string;
  providerOrderId: string;
  verificationToken?: string;
  paymentId?: string;
  signature?: string;
}

function asyncHandler(handler: RequestHandler): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

const createPaymentIntent: RequestHandler = async (req, res) => {
  const user = req.user;
  if (!user || typeof req.body?.orderId !== "string") {
    res.status(400).json({ error: "An order ID is required" });
    return;
  }
  const database = await readDatabase();
  const order = database.orders.find((item) => item.id === req.body.orderId && item.customerId === user.id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  if (order.status !== "CREATED") {
    res.status(409).json({ error: "Only created orders can be paid" });
    return;
  }

  const mode = config.razorpayKeyId ? "razorpay" : "simulated";
  const providerOrderId = mode === "razorpay"
    ? await createRazorpayOrder(order.id)
    : `sim_${crypto.randomUUID()}`;
  const verificationToken = mode === "simulated" ? randomBytes(32).toString("hex") : null;
  const intent: PaymentIntentRecord = {
    id: `payment-${crypto.randomUUID()}`,
    orderId: order.id,
    customerId: user.id,
    providerOrderId,
    amount: deliveryFeePaise,
    currency: "INR",
    mode,
    verificationToken,
    status: "CREATED",
  };
  database.paymentIntents.push(intent);
  await writeDatabase(database);
  res.status(201).json({
    mode: intent.mode,
    providerOrderId: intent.providerOrderId,
    amount: intent.amount,
    currency: intent.currency,
    ...(intent.mode === "razorpay" && config.razorpayKeyId ? { keyId: config.razorpayKeyId } : {}),
    ...(verificationToken ? { verificationToken } : {}),
  });
};

const verifyPayment: RequestHandler = async (req, res) => {
  const user = req.user;
  const input = readVerifyInput(req.body);
  if (!user || !input) {
    res.status(400).json({ error: "Valid payment verification details are required" });
    return;
  }
  const database = await readDatabase();
  const intent = database.paymentIntents.find((item) =>
    item.orderId === input.orderId &&
    item.providerOrderId === input.providerOrderId &&
    item.customerId === user.id,
  );
  if (!intent) {
    res.status(404).json({ error: "Payment session not found" });
    return;
  }
  const order = database.orders.find((item) => item.id === intent.orderId && item.customerId === user.id);
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  if (intent.status === "PAID" && order.status === "PAID") {
    res.json({ status: "PAID" });
    return;
  }
  const verified = intent.mode === "simulated"
    ? verifySimulatedPayment(intent, input)
    : await verifyRazorpayPayment(intent, input);
  if (!verified) {
    res.status(402).json({ error: "Payment could not be verified" });
    return;
  }
  intent.status = "PAID";
  order.status = "PAID";
  await writeDatabase(database);
  res.json({ status: order.status });
};

async function createRazorpayOrder(receipt: string): Promise<string> {
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: razorpayHeaders(),
    body: JSON.stringify({ amount: deliveryFeePaise, currency: "INR", receipt }),
  });
  const result: unknown = await response.json();
  if (!response.ok || !isRecord(result) || typeof result.id !== "string") {
    throw new Error("Could not create a Razorpay payment order");
  }
  return result.id;
}

function verifySimulatedPayment(intent: PaymentIntentRecord, input: VerifyInput): boolean {
  if (!intent.verificationToken || !input.verificationToken) return false;
  return constantTimeEqual(intent.verificationToken, input.verificationToken);
}

async function verifyRazorpayPayment(
  intent: PaymentIntentRecord,
  input: VerifyInput,
): Promise<boolean> {
  const secret = config.razorpayKeySecret;
  if (!secret || !input.paymentId || !input.signature) return false;
  const expected = createHmac("sha256", secret)
    .update(`${intent.providerOrderId}|${input.paymentId}`)
    .digest("hex");
  if (!constantTimeEqual(expected, input.signature)) return false;
  return verifyCapturedPayment(intent, input.paymentId);
}

async function verifyCapturedPayment(intent: PaymentIntentRecord, paymentId: string): Promise<boolean> {
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: razorpayHeaders(),
  });
  const payment: unknown = await response.json();
  return response.ok &&
    isRecord(payment) &&
    payment.order_id === intent.providerOrderId &&
    payment.amount === intent.amount &&
    payment.currency === intent.currency &&
    payment.status === "captured";
}

function razorpayHeaders(): HeadersInit {
  const keyId = config.razorpayKeyId;
  const secret = config.razorpayKeySecret;
  if (!keyId || !secret) throw new Error("Razorpay test credentials are not configured");
  const credentials = Buffer.from(`${keyId}:${secret}`).toString("base64");
  return {
    Authorization: `Basic ${credentials}`,
    "Content-Type": "application/json",
  };
}

function readVerifyInput(value: unknown): VerifyInput | null {
  if (!isRecord(value)) return null;
  const { orderId, providerOrderId, verificationToken, paymentId, signature } = value;
  if (typeof orderId !== "string" || typeof providerOrderId !== "string") return null;
  return {
    orderId,
    providerOrderId,
    ...(typeof verificationToken === "string" ? { verificationToken } : {}),
    ...(typeof paymentId === "string" ? { paymentId } : {}),
    ...(typeof signature === "string" ? { signature } : {}),
  };
}

function constantTimeEqual(expected: string, received: string): boolean {
  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(received);
  return expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

paymentRoutes.post("/payments/intent", requireAuth, requireRole("CUSTOMER"), asyncHandler(createPaymentIntent));
paymentRoutes.post("/payments/verify", requireAuth, requireRole("CUSTOMER"), asyncHandler(verifyPayment));

export { paymentRoutes };
