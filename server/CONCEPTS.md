# CONCEPTS.md – Shramii (Track B: Frontend)

## 1. Authentication vs Authorization

Authentication answers "who are you?". Authorization answers "what are you allowed to do?".
In my project, authentication happens on the login/signup forms, where the mock server checks the email and password and returns a JWT. Authorization happens in two places: the `ProtectedRoute` component in React (it checks the user's role and redirects to their own dashboard), and the mock server middleware (it returns `403` if a CUSTOMER calls an ADMIN API). The frontend check is only for good UX; the real protection is always on the server.

## 2. How does a JWT work? Where should the frontend store it?

A JWT is a signed string with 3 parts: header, payload (user id, role, expiry) and signature. The server creates it at login, and the client sends it in the `Authorization: Bearer <token>` header on every request. The server checks the signature and expiry, so it does not need to store a session.
Storage options: **localStorage** is easy but any XSS attack can steal the token. **sessionStorage** is similar, but it is cleared when the tab closes. **In-memory (Zustand)** is safest against XSS but the user is logged out on refresh. **HttpOnly cookie** is the safest against XSS but needs CSRF protection. In my project I keep the token in memory/Zustand, and if I persist it I use sessionStorage (trade-off noted in code comments). On a `401`, the Axios interceptor clears the token and logs the user out.

## 3. Why WebSocket for live tracking instead of calling a REST API every few seconds?

With REST polling, the client has to ask again and again, and every request carries headers, opens a new round trip and wastes bandwidth, even when nothing changed. A WebSocket keeps one connection open, so the server can push a new location the moment it arrives. This gives lower delay, less network use and less server load. In my app the customer's map marker moves as soon as a new point is pushed, and I added auto-reconnect for when the connection drops.

## 4. Why SQL for users/orders/payments, and MongoDB for location pings? When would I use SQLite?

Users, orders and payments are related data (a customer has many orders, an order has one payment) and need strict rules and transactions, so SQL fits well. Location pings are many small, fast, write-heavy records with no complex relations, and old ones can expire, so MongoDB with a TTL index fits better. SQLite is a small file-based database that needs no server, so it is good for tests, prototypes and small apps. In this frontend track my mock server uses a JSON file/SQLite just to imitate the real backend.

## 5. How do I make sure a payment is real and not faked from the browser?

The browser can never be trusted, because a user can edit JavaScript or fake a "success" response. After checkout, Razorpay/Stripe sends back a payment id and a signature. The **backend** must verify that signature using the secret key (HMAC) or receive a verified webhook, and only then mark the order PAID. In my project the frontend only shows the success screen after the (mock) backend verifies the payment. The secret key never goes into frontend code; only the public test key is in `.env`.

## 6. Three security risks and how I reduced them

- **XSS (Cross-Site Scripting):** React escapes output by default, I never use `dangerouslySetInnerHTML`, and I keep the token in memory instead of localStorage.
- **Broken access control:** `ProtectedRoute` checks roles on the UI, and the server returns `403` for the wrong role and filters orders so a customer only sees their own.
- **Leaked secrets / insecure input:** keys are kept in `.env` (not committed, with `.env.example` provided), and all form input is validated with Zod before it is sent.

## 7. What is a microservice? One advantage and one disadvantage

A microservice is a small, independent service that does one job (for example Auth or Order/Tracking) and talks to other services over the network. **Advantage:** each service can be developed, deployed and scaled separately. **Disadvantage:** it is more complex; you need network calls, service-to-service security, more deployment work and harder debugging than in a single monolith app.

## 8. Three AWS services to host Shramii

- **EC2 or ECS:** runs the backend application (servers or containers).
- **RDS:** a managed SQL database (PostgreSQL/MySQL) for users, orders and payments.
- **S3 (with CloudFront):** stores files and can host the built React frontend as static files.
  (Secrets Manager can also keep API keys safely.)

## 9. Unit test vs integration test

A unit test checks one small piece alone. An integration test checks that several pieces work together.

- **Unit example (my code):** the login form test, which checks that invalid email and a short password show validation errors.
- **Integration example (my code):** the `ProtectedRoute` test with a router, which renders the route with a logged-in user of the wrong role and checks that they are redirected to their own dashboard.

## 10. Unnecessary re-render and how I avoided it

In React, when state changes, a component and all its children re-render by default. If the map re-rendered every time a new location arrived (every 3 seconds), it would be slow. To avoid this, I keep the map component wrapped in `React.memo`, only pass the changing lat/lng to the marker, use `useMemo`/`useCallback` for stable values and functions, and throttle WebSocket updates before they reach the UI. I checked the result with the React DevTools Profiler (before/after numbers are in OPTIMIZATION.md).

## 11. AI-generated code that I changed or optimized

I used GitHub Copilot to generate the first version of this project, and I reviewed it
before submitting. One piece I checked and measured was the route-level code splitting
(React.lazy + Suspense) that Copilot added for the dashboard pages. Before this change,
the production build showed a bundle-size warning (over 500 kB) because every page was in
one file. I ran `npm run build` myself and confirmed the result: the main bundle is now
459.21 kB (150.06 kB gzip), and each dashboard is a small separate chunk (for example,
AdminOrdersPage is about 6 kB). So a user only downloads the code for the page they open.
