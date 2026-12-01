# Shramii

Shramii is a responsive delivery-order demo with separate customer, agent, and admin workspaces. The client is a React 18 + TypeScript app; the Express mock API stores demo data in `server/data/db.json`.

## Setup

Requirements: Node.js 20+ and npm.

1. Install from the repository root:

   ```powershell
   npm install
   ```

2. Copy the environment examples:

   ```powershell
   Copy-Item client\.env.example client\.env
   Copy-Item server\.env.example server\.env
   ```

3. Set a local `JWT_SECRET` in `server\.env`. Leave Razorpay keys empty to use simulated checkout. For Razorpay, configure matching test-mode keys in both environment files; the server secret must never go in the client file.
4. Start both apps from the repository root:

   ```powershell
   npm run dev
   ```

   The client is at `http://localhost:5173`; the API is at `http://localhost:3001`.

Alternatively, run `npm run dev --workspace server` and `npm run dev --workspace client` in separate terminals.

## Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shramii.com` | `Admin@123` |
| Delivery agent | `agent@shramii.com` | `Agent@123` |
| Customer | `customer@shramii.com` | `Cust@1234` |

These are local demo credentials only. Do not reuse them or put real customer data in the JSON file.

## Features

- Signup/login with validation, in-memory auth state, role-protected routes, and automatic logout on API 401.
- Customer order creation and status progress; admin order search, status filters, and agent assignment; agent delivery completion.
- Authenticated WebSocket location sharing and live customer map with automatic exponential-backoff reconnect.
- Payment test UI. With no Razorpay keys it uses a server-verified simulated checkout. Optional real checkout accepts matching Razorpay test keys only.
- Light/dark theme, responsive role layouts, accessible loading/error/empty states, and toast notifications.
- React Query caches order and agent reads by signed-in user; Vite splits dashboard routes into lazy chunks.

## Commands

```powershell
npm run build
npm test
```

`npm test` runs Vitest and React Testing Library. A browser-recorded Playwright flow was not added because the required `JSTS Playwright Spec Author` child tool was unavailable in this environment; the runtime validation uses an HTTP-probe fallback instead. API and WebSocket behavior was also exercised with local smoke checks.

## What is not production-ready

- The API uses a JSON file and demo passwords, not a transactional database or password hashing. It is not safe for concurrent or production workloads.
- Map routes and agent positions are simulated. Addresses are not geocoded, and the app does not use a device's real GPS.
- Razorpay's external checkout requires valid test credentials and was not exercised here; the simulated path was tested.
- Production deployment, TLS, refresh-token/session management, rate limiting, and operational monitoring are outside this demo.

## AI usage

GitHub Copilot was used to scaffold and assist with the client, mock API, and tests. In this implementation, strict builds and tests were run; generated code was adjusted for React 18-compatible Leaflet packages, role/ownership checks, payment verification, WebSocket cleanup, and retryable UI states. These checks do not replace a human security and code review. Before submission, personally review the code and add any changes you make yourself; do not claim changes you did not make.
