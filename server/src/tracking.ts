import type { Server as HttpServer } from "node:http";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { WebSocket, WebSocketServer } from "ws";
import { config } from "./config.js";
import { readDatabase } from "./database.js";
import type { AuthenticatedUser, UserRole } from "./types.js";

interface LocationPoint {
  orderId: string;
  lat: number;
  lng: number;
  updatedAt: string;
}

interface StoredLocation extends LocationPoint {
  source: "AGENT" | "MOCK";
  timestamp: number;
}

interface ConnectionContext {
  user: AuthenticatedUser | null;
  subscriptions: Set<string>;
  authTimer: NodeJS.Timeout;
}

type ClientMessage =
  | { type: "authenticate"; token: string }
  | { type: "subscribe"; orderId: string }
  | { type: "location"; orderId: string; lat: number; lng: number };

const startLat = 28.6139;
const startLng = 77.209;

export function attachTracking(server: HttpServer): void {
  const webSocketServer = new WebSocketServer({ noServer: true });
  const subscribers = new Map<string, Set<WebSocket>>();
  const locations = new Map<string, StoredLocation>();

  server.on("upgrade", (request, socket, head) => {
    const requestUrl = new URL(request.url ?? "/", "http://localhost");
    if (requestUrl.pathname !== "/api/tracking") {
      socket.destroy();
      return;
    }
    webSocketServer.handleUpgrade(request, socket, head, (client) => {
      webSocketServer.emit("connection", client, request);
    });
  });

  webSocketServer.on("connection", (client) => {
    const context: ConnectionContext = {
      user: null,
      subscriptions: new Set(),
      authTimer: setTimeout(() => client.close(1008, "Authentication timeout"), 5000),
    };
    client.on("message", (data) => {
      void handleMessage(client, data.toString(), context, subscribers, locations);
    });
    client.on("close", () => removeSubscriptions(client, context, subscribers));
  });

  const simulationTimer = setInterval(() => {
    void simulateAssignedOrders(subscribers, locations);
  }, 3000);
  server.on("close", () => clearInterval(simulationTimer));
}

async function handleMessage(
  client: WebSocket,
  rawMessage: string,
  context: ConnectionContext,
  subscribers: Map<string, Set<WebSocket>>,
  locations: Map<string, StoredLocation>,
): Promise<void> {
  const message = parseMessage(rawMessage);
  if (!message) {
    sendError(client, "Invalid tracking message");
    client.close(1008, "Invalid message");
    return;
  }
  try {
    if (!context.user) {
      await authenticateClient(client, message, context);
      return;
    }
    await processAuthenticatedMessage(client, message, context, subscribers, locations);
  } catch {
    sendError(client, "Tracking service could not process the request");
    client.close(1011, "Tracking service error");
  }
}

async function authenticateClient(
  client: WebSocket,
  message: ClientMessage,
  context: ConnectionContext,
): Promise<void> {
  if (message.type !== "authenticate") {
    sendError(client, "Authenticate before using tracking");
    client.close(1008, "Authentication required");
    return;
  }
  const user = await resolveUser(message.token);
  if (!user) {
    sendError(client, "Invalid or expired token");
    client.close(1008, "Invalid token");
    return;
  }
  context.user = user;
  clearTimeout(context.authTimer);
  client.send(JSON.stringify({ type: "authenticated" }));
}

async function processAuthenticatedMessage(
  client: WebSocket,
  message: ClientMessage,
  context: ConnectionContext,
  subscribers: Map<string, Set<WebSocket>>,
  locations: Map<string, StoredLocation>,
): Promise<void> {
  if (!context.user) return;
  if (message.type === "subscribe") {
    await subscribeCustomer(client, message.orderId, context, subscribers, locations);
  } else if (message.type === "location") {
    await publishAgentLocation(client, message, context, subscribers, locations);
  } else {
    sendError(client, "Tracking client is already authenticated");
  }
}

async function subscribeCustomer(
  client: WebSocket,
  orderId: string,
  context: ConnectionContext,
  subscribers: Map<string, Set<WebSocket>>,
  locations: Map<string, StoredLocation>,
): Promise<void> {
  const user = context.user;
  if (!user || user.role !== "CUSTOMER") {
    sendError(client, "Only customers can subscribe to order tracking");
    return;
  }
  const database = await readDatabase();
  const order = database.orders.find((candidate) => candidate.id === orderId);
  if (!order || order.customerId !== user.id || order.status !== "ASSIGNED") {
    sendError(client, "This assigned order is not available to your account");
    return;
  }
  addSubscriber(orderId, client, context, subscribers);
  const location = getInitialLocation(orderId, locations);
  sendLocation(client, location);
}

async function publishAgentLocation(
  client: WebSocket,
  message: Extract<ClientMessage, { type: "location" }>,
  context: ConnectionContext,
  subscribers: Map<string, Set<WebSocket>>,
  locations: Map<string, StoredLocation>,
): Promise<void> {
  const user = context.user;
  if (!user || user.role !== "AGENT" || !validCoordinates(message.lat, message.lng)) {
    sendError(client, "A valid delivery-agent location is required");
    return;
  }
  const database = await readDatabase();
  const order = database.orders.find((candidate) =>
    candidate.id === message.orderId && candidate.agentId === user.id && candidate.status === "ASSIGNED",
  );
  if (!order) {
    sendError(client, "This active delivery is not assigned to your account");
    return;
  }
  const location = createLocation(order.id, message.lat, message.lng, "AGENT");
  locations.set(order.id, location);
  broadcastLocation(location, subscribers);
}

async function simulateAssignedOrders(
  subscribers: Map<string, Set<WebSocket>>,
  locations: Map<string, StoredLocation>,
): Promise<void> {
  try {
    const database = await readDatabase();
    for (const order of database.orders.filter((item) => item.status === "ASSIGNED")) {
      const current = locations.get(order.id);
      if (current?.source === "AGENT" && Date.now() - current.timestamp < 10_000) continue;
      const next = nextMockLocation(order.id, current);
      locations.set(order.id, next);
      broadcastLocation(next, subscribers);
    }
  } catch {
    for (const clients of subscribers.values()) {
      for (const client of clients) sendError(client, "Could not read live order data");
    }
  }
}

function nextMockLocation(orderId: string, previous?: StoredLocation): StoredLocation {
  const offset = [...orderId].reduce((sum, character) => sum + character.charCodeAt(0), 0) % 25;
  return createLocation(
    orderId,
    previous?.lat ?? startLat + offset * 0.0002,
    (previous?.lng ?? startLng) + 0.00025,
    "MOCK",
  );
}

function createLocation(
  orderId: string,
  lat: number,
  lng: number,
  source: StoredLocation["source"],
): StoredLocation {
  return { orderId, lat, lng, source, timestamp: Date.now(), updatedAt: new Date().toISOString() };
}

function getInitialLocation(orderId: string, locations: Map<string, StoredLocation>): StoredLocation {
  const saved = locations.get(orderId);
  if (saved) return saved;
  const initial = nextMockLocation(orderId);
  locations.set(orderId, initial);
  return initial;
}

function addSubscriber(
  orderId: string,
  client: WebSocket,
  context: ConnectionContext,
  subscribers: Map<string, Set<WebSocket>>,
): void {
  const orderSubscribers = subscribers.get(orderId) ?? new Set<WebSocket>();
  orderSubscribers.add(client);
  subscribers.set(orderId, orderSubscribers);
  context.subscriptions.add(orderId);
}

function broadcastLocation(
  location: StoredLocation,
  subscribers: Map<string, Set<WebSocket>>,
): void {
  for (const client of subscribers.get(location.orderId) ?? []) {
    if (client.readyState === WebSocket.OPEN) sendLocation(client, location);
  }
}

function sendLocation(client: WebSocket, location: LocationPoint): void {
  if (client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify({ type: "location", ...location }));
  }
}

function sendError(client: WebSocket, message: string): void {
  if (client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify({ type: "error", message }));
  }
}

function removeSubscriptions(
  client: WebSocket,
  context: ConnectionContext,
  subscribers: Map<string, Set<WebSocket>>,
): void {
  clearTimeout(context.authTimer);
  for (const orderId of context.subscriptions) {
    const orderSubscribers = subscribers.get(orderId);
    orderSubscribers?.delete(client);
    if (orderSubscribers?.size === 0) subscribers.delete(orderId);
  }
}

function parseMessage(rawMessage: string): ClientMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(rawMessage);
  } catch {
    return null;
  }
  if (!isRecord(value) || typeof value.type !== "string") return null;
  if (value.type === "authenticate" && typeof value.token === "string") {
    return { type: "authenticate", token: value.token };
  }
  if (value.type === "subscribe" && typeof value.orderId === "string") {
    return { type: "subscribe", orderId: value.orderId };
  }
  if (
    value.type === "location" &&
    typeof value.orderId === "string" &&
    typeof value.lat === "number" &&
    typeof value.lng === "number"
  ) {
    return { type: "location", orderId: value.orderId, lat: value.lat, lng: value.lng };
  }
  return null;
}

async function resolveUser(token: string): Promise<AuthenticatedUser | null> {
  let payload: string | JwtPayload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return null;
  }
  if (typeof payload === "string" || !isAuthenticatedPayload(payload)) return null;
  const database = await readDatabase();
  const user = database.users.find((candidate) => candidate.id === payload.sub);
  return user?.role === payload.role ? { id: user.id, role: user.role } : null;
}

function isAuthenticatedPayload(
  payload: JwtPayload,
): payload is JwtPayload & { sub: string; role: UserRole } {
  return typeof payload.sub === "string" && isUserRole(payload.role);
}

function isUserRole(role: unknown): role is UserRole {
  return role === "ADMIN" || role === "AGENT" || role === "CUSTOMER";
}

function validCoordinates(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) &&
    lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
