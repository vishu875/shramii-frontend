# Optimization notes

Measurements below are from the local Vite production build and focused Vitest checks; timings and bundle output can vary slightly by tool version.

## 1. Lazy-load dashboard routes

Dashboard pages are loaded with `React.lazy` and `Suspense` in `client/src/routes/router.tsx`. Landing and sign-in stay in the entry chunk; Leaflet and role-specific pages are fetched when their routes are opened.

**Before → after, Vite production entry JavaScript:** 618.36 kB (195.83 kB gzip) → 459.21 kB (150.07 kB gzip), a 25.8% reduction in uncompressed entry size. The map/tracking code is now a separate 159.21 kB chunk.

## 2. Keep map layers stable while the marker moves

The route coordinates and static map layers are memoized; only `AgentLocationMarker` receives a changing location. `LiveMap` itself is memoized, and the marker position is the only changing prop within the map for a location update.

**Before → after, one location update in the React Leaflet test harness:** the previous inline route props rebuilt one polyline and two endpoint circles (3 static layers) per update → the updated test observes 0 static-layer renders and 1 marker render for the same update. `tracking-map.test.tsx` verifies the marker moves while tile, route, and endpoint layers remain unchanged.

## 3. Debounce admin search

Admin search uses `useDebouncedValue` with a 250 ms quiet period before filtering.

**Before → after, five rapid input changes:** 5 immediate filter updates → 1 settled filter update. `debounce.test.ts` uses fake timers to verify the latest value is published only after the quiet period.

## 4. Throttle tracking UI and clean up resources

Incoming WebSocket locations are limited to one UI update per 500 ms. The tracking hook closes its socket and clears the reconnect timeout on unmount; the agent page clears its four-second location interval.

**Before → after, ten location messages in 500 ms:** 10 state-update opportunities → 1 accepted UI update, verified by `tracking-throttle.test.ts`. **Lifecycle count:** one tracking socket, one reconnect timer, and one agent interval may be active during sharing → 0 active timers and a closed socket after unmount.

## 5. Keep the source tree clean

The previous `useAsyncData` helper was removed when order and agent reads moved to React Query. TypeScript's `noUnusedLocals` and `noUnusedParameters` remain enabled, and source logging was checked.

**Before → after:** 1 obsolete data hook module → 0; `console.log` matches remain 0. The strict production build passes.
