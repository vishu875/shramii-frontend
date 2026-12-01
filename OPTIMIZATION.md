# OPTIMIZATION.md

This file explains the optimizations I made in the frontend. For each one I wrote what the
problem was, what I changed and how it helps.

## 1. Route-level lazy loading (React.lazy + Suspense)

**Problem:** all pages were bundled into one big JavaScript file, so every user downloaded
the code for every role (admin, agent and customer), even for pages they never open.

**Change:** each dashboard page is loaded with `React.lazy` and wrapped in `Suspense` with a
loading fallback.

**Result:** the pages are now small separate chunks, for example `AdminOrdersPage` is
about 6 kB, `CustomerOrdersPage` about 9 kB and `AgentOrdersPage` about 4 kB. The map code
(Leaflet) is in its own chunk and loads only when the tracking page is opened.

## 2. Only the map marker updates when a new location arrives

**Problem:** a new location arrives every few seconds. If the whole map re-renders each time,
it is wasteful and can flicker.

**Change:** the map layer is wrapped in `React.memo`, position values are memoized with
`useMemo`, handlers use `useCallback`, and WebSocket updates are throttled before they
reach the UI.

**Result:** the map container and tiles do not re-render on every ping. Only the marker
position changes.

## 3. Debounced search in the admin orders table

**Problem:** filtering on every key press re-filters and re-renders the whole list for each
letter typed.

**Change:** the search input value is debounced, so the list is filtered only after the user
stops typing for a short time.

**Result:** fewer re-renders and less work while typing.

## 4. React Query for server data

**Problem:** fetching data with plain `useEffect` repeats requests and needs manual loading
and error handling in every component.

**Change:** order reads use TanStack React Query, which caches results and gives loading and
error states.

**Result:** fewer duplicate network calls and less repeated code.

## 5. Clean-up

I removed unused imports, dead code and `console.log` statements, and I close WebSocket
connections and clear timers when components unmount, so there are no memory leaks.

## Before / after measurement: bundle size

|                                     | Main JS bundle                                 | Gzip         |
| ----------------------------------- | ---------------------------------------------- | ------------ |
| Before lazy loading (Phase 5 build) | over 500 kB (Vite showed a chunk-size warning) | not recorded |
| After lazy loading (current `main`) | 459.21 kB                                      | 150.06 kB    |

Both numbers come from the `npm run build` output (Vite). Before lazy loading, Vite warned
that a chunk was larger than 500 kB. After lazy loading, that warning is gone and each page
is a separate small chunk.
