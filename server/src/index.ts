import { createServer } from "node:http";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { config } from "./config.js";
import { readDatabase, writeDatabase } from "./database.js";
import { requireAuth, requireRole } from "./auth.js";
import type { UserRecord, UserRole } from "./types.js";
import { orderRoutes } from "./orderRoutes.js";
import { paymentRoutes } from "./paymentRoutes.js";
import { attachTracking } from "./tracking.js";

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());
app.use("/api", orderRoutes);
app.use("/api", paymentRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "shramii-api" });
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body as { email?: unknown; password?: unknown };
    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const database = await readDatabase();
    const user = database.users.find(
      (candidate) => candidate.email.toLowerCase() === email.toLowerCase(),
    );
    if (!user || user.password !== password) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    sendSession(res, user);
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/signup", async (req, res, next) => {
  try {
    const input = readSignupInput(req.body);
    if (!input) {
      res.status(400).json({ error: "Name, valid email, password (8+ characters), and role are required" });
      return;
    }

    const database = await readDatabase();
    if (database.users.some((user) => user.email.toLowerCase() === input.email.toLowerCase())) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    const user: UserRecord = { ...input, id: `user-${crypto.randomUUID()}` };
    database.users.push(user);
    await writeDatabase(database);
    sendSession(res, user, 201);
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin", requireAuth, requireRole("ADMIN"), (_req, res) => {
  res.json({ message: "Admin access granted" });
});
app.get("/api/agent", requireAuth, requireRole("AGENT"), (_req, res) => {
  res.json({ message: "Agent access granted" });
});
app.get("/api/customer", requireAuth, requireRole("CUSTOMER"), (_req, res) => {
  res.json({ message: "Customer access granted" });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = error instanceof Error ? error.message : "Unexpected server error";
  res.status(500).json({ error: message });
});

const server = createServer(app);
attachTracking(server);

server.listen(config.port, () => {
  process.stdout.write(`Shramii API listening on http://localhost:${config.port}\n`);
});

function sendSession(res: express.Response, user: UserRecord, status = 200) {
  const token = jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: user.id,
    expiresIn: config.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
  res.status(status).json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

function readSignupInput(body: unknown): Omit<UserRecord, "id"> | null {
  if (!isRecord(body)) return null;
  const { name, email, password, role } = body;
  if (
    typeof name !== "string" || !name.trim() ||
    typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" || password.length < 8 ||
    !isSignupRole(role)
  ) return null;
  return { name: name.trim(), email: email.trim(), password, role };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSignupRole(role: unknown): role is Extract<UserRole, "AGENT" | "CUSTOMER"> {
  return role === "AGENT" || role === "CUSTOMER";
}

export { app };
