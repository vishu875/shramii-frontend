// Runtime validation coverage for order status presentation.
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CustomerOrderList } from "../features/orders/CustomerOrdersPage";
import type { Order } from "../types/order";

const orders: Order[] = [
  {
    id: "order-paid",
    customerId: "customer-1",
    pickupAddress: "1 Pickup Road",
    dropAddress: "2 Drop Street",
    itemDescription: "Books",
    status: "PAID",
    agentId: null,
  },
  {
    id: "order-assigned",
    customerId: "customer-1",
    pickupAddress: "3 Pickup Road",
    dropAddress: "4 Drop Street",
    itemDescription: "Flowers",
    status: "ASSIGNED",
    agentId: "agent-1",
  },
];

describe("customer order list", () => {
  it("renders orders with the matching status badges", () => {
    render(
      <MemoryRouter>
        <CustomerOrderList
          error={null}
          loading={false}
          onPaid={vi.fn(async () => undefined)}
          onRetry={vi.fn(async () => undefined)}
          orders={orders}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText("Books")).toBeInTheDocument();
    expect(screen.getByText("Flowers")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "Order status: PAID" })).toHaveTextContent("Paid");
    expect(screen.getByRole("status", { name: "Order status: ASSIGNED" })).toHaveTextContent("Assigned");
    expect(screen.getByRole("link", { name: "Track live" })).toHaveAttribute(
      "href",
      "/customer/tracking?orderId=order-assigned",
    );
  });
});
