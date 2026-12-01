import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import { config } from "./config.js";
import { readDatabase } from "./database.js";
import { requireAuth, requireRole } from "./auth.js";

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());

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

    const token = jwt.sign({ role: user.role }, config.jwtSecret, {
      subject: user.id,
      expiresIn: config.jwtExpiresIn as jwt.SignOptions["expiresIn"],
    });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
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

app.listen(config.port, () => {
  process.stdout.write(`Shramii API listening on http://localhost:${config.port}\n`);
});

export { app };
