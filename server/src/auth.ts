import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "./config.js";
import type { AuthenticatedUser, UserRole } from "./types.js";

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = readBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  let user: AuthenticatedUser;
  try {
    user = readTokenUser(token);
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
    return;
  }
  req.user = user;
  next();
};

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "You do not have permission to access this resource" });
      return;
    }
    next();
  };
}

function readBearerToken(req: Request): string | undefined {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  return scheme === "Bearer" && token ? token : undefined;
}

function readTokenUser(token: string): AuthenticatedUser {
  const payload = jwt.verify(token, config.jwtSecret);
  if (typeof payload === "string" || !isAuthenticatedPayload(payload)) {
    throw new Error("Invalid token payload");
  }
  return { id: payload.sub, role: payload.role };
}

function isAuthenticatedPayload(
  payload: JwtPayload,
): payload is JwtPayload & { sub: string; role: UserRole } {
  return typeof payload.sub === "string" && isUserRole(payload.role);
}

function isUserRole(role: unknown): role is UserRole {
  return role === "ADMIN" || role === "AGENT" || role === "CUSTOMER";
}
