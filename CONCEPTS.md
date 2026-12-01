# Concepts

## 1. Authentication vs. authorization

Authentication checks who a person is, usually with a login.
Authorization checks what that signed-in person may do.
Shramii authenticates with a token and protects routes and API actions by role.

## 2. JWT and token storage

A JWT is a signed token containing claims such as a user ID and role.
The API verifies its signature and expiry; a JWT is signed, not encrypted.
This app keeps it in memory, so refresh logs out; browser storage survives refresh but is more exposed to script-based theft.

## 3. WebSocket vs. REST polling

REST polling makes repeated requests and may wait until the next poll to show a change.
A WebSocket stays open so the server can push each location update when it is available.
REST remains a good fit for ordinary order reads and writes.

## 4. SQL, MongoDB, and SQLite

Orders have structured relationships and status transitions, so a relational SQL database is a natural production choice.
High-volume location pings can fit a time-series or document store such as MongoDB when flexible event storage is useful.
SQLite is a simple embedded SQL option for a local demo or a small single-instance app; this project uses JSON instead.

## 5. Verifying a real payment

The client must not mark an order paid just because checkout says it succeeded.
The server checks Razorpay's HMAC signature and confirms the captured payment, amount, currency, and provider order.
The no-key demo uses a server-stored one-time test token; it is only a simulation, not a real payment.

## 6. Three security risks

Cross-site scripting (XSS) can steal or misuse data; escape rendered content and use a strong Content Security Policy.
Broken access control can expose another user's order; enforce role and ownership checks on every server route.
Injection can change database queries; validate input and use parameterized database operations.

## 7. Microservices

Microservices let teams deploy and scale separate parts independently.
They add network failures, monitoring, deployment, and data-consistency work.
For a small delivery demo, a single service is simpler; split only when the need is clear.

## 8. Three AWS services

EC2 runs virtual machines for application compute.
RDS manages relational databases such as PostgreSQL.
S3 stores files and static assets as objects.

## 9. Unit vs. integration tests

A unit test checks a small piece in isolation, such as login validation in `client/src/tests/auth.test.tsx`.
An integration test checks parts working together, such as an authenticated order request passing through Express middleware into the JSON store.
The order and payment API flows were verified with local smoke checks; the committed Vitest suite focuses on UI and hook behavior.

## 10. Unnecessary re-renders

A re-render is unnecessary when unrelated parts redraw after state changes.
Live location changes are throttled, the route layers are memoized, and the agent marker alone receives changing coordinates.
Admin search waits for a short quiet period before filtering.

## 11. AI-generated code I changed

I used GitHub Copilot to generate the first version of this project, and I reviewed it
before submitting. One piece I checked and measured was the route-level code splitting
(React.lazy + Suspense) that Copilot added for the dashboard pages. Before this change,
the production build showed a bundle-size warning (over 500 kB) because every page was in
one file. I ran `npm run build` myself and confirmed the result: the main bundle is now
459.21 kB (150.06 kB gzip), and each dashboard is a small separate chunk (for example,
AdminOrdersPage is about 6 kB). So a user only downloads the code for the page they open.
