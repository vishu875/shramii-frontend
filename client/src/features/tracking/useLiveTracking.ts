import { useCallback, useEffect, useRef, useState } from "react";
import { useAuthStore } from "../../store/authStore";

export type TrackingStatus = "live" | "reconnecting" | "offline";

export interface LocationPoint {
  lat: number;
  lng: number;
  updatedAt: string;
}

interface ServerMessage {
  type: "authenticated" | "location" | "error";
  orderId?: string;
  lat?: number;
  lng?: number;
  updatedAt?: string;
  message?: string;
}

function trackingUrl(): string {
  const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";
  return `${apiUrl.replace(/^http/, "ws").replace(/\/api\/?$/, "")}/api/tracking`;
}

function parseServerMessage(raw: string): ServerMessage | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(value) || typeof value.type !== "string") return null;
  if (value.type === "authenticated" || value.type === "error") {
    return { type: value.type, message: typeof value.message === "string" ? value.message : undefined };
  }
  if (
    value.type === "location" &&
    typeof value.orderId === "string" &&
    typeof value.lat === "number" &&
    typeof value.lng === "number" &&
    typeof value.updatedAt === "string"
  ) {
    return { type: "location", orderId: value.orderId, lat: value.lat, lng: value.lng, updatedAt: value.updatedAt };
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function shouldUpdateLocation(now: number, previous: number): boolean {
  return now - previous >= 500;
}

export function useLiveTracking(
  mode: "CUSTOMER" | "AGENT",
  orderId: string | null,
) {
  const token = useAuthStore((state) => state.token);
  const socketRef = useRef<WebSocket | null>(null);
  const authenticatedRef = useRef(false);
  const lastUpdateRef = useRef(0);
  const reconnectAttemptRef = useRef(0);
  const [status, setStatus] = useState<TrackingStatus>("offline");
  const [location, setLocation] = useState<LocationPoint | null>(null);

  const sendLocation = useCallback((point: Pick<LocationPoint, "lat" | "lng">) => {
    const socket = socketRef.current;
    if (!socket || !authenticatedRef.current || socket.readyState !== WebSocket.OPEN || !orderId) return;
    socket.send(JSON.stringify({ type: "location", orderId, ...point }));
  }, [orderId]);

  useEffect(() => {
    if (!orderId || !token) {
      setStatus("offline");
      setLocation(null);
      return;
    }

    let cancelled = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    setStatus("reconnecting");
    setLocation(null);

    function connect() {
      if (cancelled) return;
      const socket = new WebSocket(trackingUrl());
      socketRef.current = socket;
      socket.onopen = () => socket.send(JSON.stringify({ type: "authenticate", token }));
      socket.onmessage = (event: MessageEvent<string>) => handleServerMessage(event, socket);
      socket.onclose = (event) => scheduleReconnect(event);
      socket.onerror = () => socket.close();
    }

    function handleServerMessage(event: MessageEvent<string>, socket: WebSocket) {
      const message = parseServerMessage(event.data);
      if (!message) return;
      if (message.type === "authenticated") {
        authenticatedRef.current = true;
        reconnectAttemptRef.current = 0;
        setStatus("live");
        if (mode === "CUSTOMER") {
          socket.send(JSON.stringify({ type: "subscribe", orderId }));
        }
      } else if (message.type === "location" && message.orderId === orderId) {
        updateLocation(message);
      } else if (message.type === "error") {
        setStatus("offline");
      }
    }

    function updateLocation(message: ServerMessage) {
      const now = Date.now();
      if (!shouldUpdateLocation(now, lastUpdateRef.current)) return;
      lastUpdateRef.current = now;
      if (message.lat !== undefined && message.lng !== undefined && message.updatedAt) {
        setLocation({ lat: message.lat, lng: message.lng, updatedAt: message.updatedAt });
      }
    }

    function scheduleReconnect(event: CloseEvent) {
      authenticatedRef.current = false;
      if (cancelled) return;
      socketRef.current = null;
      if (event.code === 1008) {
        setStatus("offline");
        return;
      }
      setStatus("reconnecting");
      const delay = Math.min(1000 * 2 ** reconnectAttemptRef.current, 30_000);
      reconnectAttemptRef.current += 1;
      reconnectTimer = setTimeout(connect, delay);
    }

    connect();
    return () => {
      cancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      authenticatedRef.current = false;
      socketRef.current?.close(1000, "Tracking view closed");
      socketRef.current = null;
    };
  }, [mode, orderId, token]);

  return { status, location, sendLocation };
}
