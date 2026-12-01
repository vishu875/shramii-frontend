# Shramii – Delivery App (Track B: Frontend)

Shramii is a delivery app where customers place orders, admins assign them to delivery
agents, and customers watch the agent move live on a map. This repo contains the React +
TypeScript frontend and a small mock backend I wrote for it.

## Roles

| Role     | Can do                                                       |
| -------- | ------------------------------------------------------------ |
| ADMIN    | See all orders, assign an order to an agent                  |
| AGENT    | See own assigned orders, share live location, mark delivered |
| CUSTOMER | Place an order, pay, track own order live                    |

Order status flow: `CREATED → PAID → ASSIGNED → DELIVERED`

## Tech stack

- **Frontend:** Vite, React 18, TypeScript (strict), Tailwind CSS, React Router v6
- **Forms and validation:** React Hook Form + Zod
- **State:** Zustand (auth, theme) and TanStack React Query (server data)
- **Map and live tracking:** Leaflet + react-leaflet, WebSocket with auto-reconnect
- **HTTP:** Axios with an interceptor (a 401 response logs the user out)
- **Tests:** Vitest + React Testing Library
- **Mock backend (`/server`):** Express + TypeScript, JSON file data, JWT auth, `ws` WebSocket

## Setup

You need Node.js 18 or newer.

### 1. Server

```bash
cd server
cp .env.example .env        # on Windows: copy .env.example .env
```

Open `server/.env` and set `JWT_SECRET` to any long random text. Then:

```bash
npm install
npm run dev
```

The API runs on `http://localhost:3001`.

### 2. Client

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The app runs on `http://localhost:5173`.

### 3. Optional: Razorpay test key

Copy `client/.env.example` to `client/.env` and set `VITE_RAZORPAY_KEY_ID` to a Razorpay
**test** key. If no key is set, the app uses a simulated test checkout instead. Never put a
secret key in the frontend and never commit a `.env` file.

## Test logins

| Role     | Email                | Password  |
| -------- | -------------------- | --------- |
| Admin    | admin@shramii.com    | Admin@123 |
| Agent    | agent@shramii.com    | Agent@123 |
| Customer | customer@shramii.com | Cust@1234 |

You can also create a new account on the Sign up page.

## How to try the full flow

1. Log in as **Customer**, create an order and pay (test checkout). Status becomes `PAID`.
2. Log in as **Admin** (use a second browser or a private window) and assign the order to the agent.
3. Log in as **Agent**, open the order and click **Start sharing location**.
4. As **Customer**, open **Track live**. The marker moves on the map. If the server stops,
   the badge shows "Reconnecting" and recovers when the server is back.
5. As **Agent**, click **Mark Delivered**.

## Scripts

Run these inside `client`:

```bash
npm run dev      # start the dev server
npm test         # run the unit and component tests
npm run build    # production build
```

## What is done

- Login and signup with validation (React Hook Form + Zod)
- Token kept in memory/Zustand, automatic logout on a 401 response
- Three role-based dashboards with protected routes and redirects for the wrong role
- Orders: customer creates and lists, admin assigns, agent marks delivered
- Live tracking over WebSocket with a moving Leaflet marker and reconnect
- Agent location sharing (simulated moving point)
- Payment UI with loading, success and failure states; the mock backend verifies the
  payment before the order becomes `PAID`
- Responsive layout (mobile bottom navigation), dark mode, loading, error and empty states
- Tests: 7 tests passing (login form validation, protected route, order list and more)
- Optimizations (see `OPTIMIZATION.md`) and concept answers (see `CONCEPTS.md`)

## What is not done (and why)

- **Real Razorpay or Stripe payment:** the default is a simulated test checkout because it
  needs a test account and key. The code path for a real test key is there.
- **Real database and real backend:** the server is a mock that stores data in a JSON file,
  because this is the frontend track.
- **Playwright end-to-end test:** TODO – write here if it is done or not done.

## AI usage

I used GitHub Copilot (agent mode) to generate most of the first version of the project,
working phase by phase from a detailed prompt I wrote: project setup, auth, layouts,
orders, live tracking, payment UI, tests and documentation drafts. I used Claude to help
plan the phases and to draft the first version of `CONCEPTS.md`.

What I did myself: ran and tested every phase in the browser, ran the tests and builds,
measured the bundle size before and after lazy loading, set up the repo and commits, and
rewrote and reviewed the documentation. TODO – add one or two real things you changed in
the code.

## Documentation

- `CONCEPTS.md` – answers to the concept questions
- `OPTIMIZATION.md` – optimizations with a before/after measurement

## Demo video

TODO – add your video link here.
