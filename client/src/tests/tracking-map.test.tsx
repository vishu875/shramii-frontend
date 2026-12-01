// Runtime validation coverage for map-layer memoization during live updates.
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import type { Order } from "../types/order";
import { LiveMap } from "../features/tracking/LiveMap";

const layerCounts = vi.hoisted(() => ({
  map: 0,
  tiles: 0,
  route: 0,
  circles: 0,
  marker: 0,
  popup: 0,
}));

vi.mock("react-leaflet", async () => {
  const React = await import("react");
  function layer(counter: keyof typeof layerCounts) {
    return React.memo(({ children }: { children?: ReactNode }) => {
      layerCounts[counter] += 1;
      return React.createElement("div", null, children);
    });
  }
  return {
    MapContainer: layer("map"),
    TileLayer: layer("tiles"),
    Polyline: layer("route"),
    CircleMarker: layer("circles"),
    Marker: layer("marker"),
    Popup: layer("popup"),
  };
});

const order: Order = {
  id: "order-map",
  customerId: "customer-1",
  pickupAddress: "1 Pickup Road",
  dropAddress: "2 Drop Street",
  itemDescription: "Parcel",
  status: "ASSIGNED",
  agentId: "agent-1",
};

describe("live map updates", () => {
  it("rerenders the location marker without rebuilding static map layers", () => {
    const firstPoint = { lat: 28.61, lng: 77.2, updatedAt: "first" };
    const view = render(<LiveMap location={firstPoint} order={order} />);
    view.rerender(<LiveMap location={{ lat: 28.62, lng: 77.21, updatedAt: "second" }} order={order} />);

    expect(layerCounts.marker).toBe(2);
    expect(layerCounts.tiles).toBe(1);
    expect(layerCounts.route).toBe(1);
    expect(layerCounts.circles).toBe(2);
  });
});
