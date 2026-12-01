// Runtime validation coverage for authentication and role-based routing.
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LoginPage } from "../features/auth/LoginPage";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { useAuthStore } from "../store/authStore";

afterEach(() => {
  cleanup();
  useAuthStore.getState().clearAuth();
});

describe("authentication", () => {
  it("shows login validation errors for invalid email and short password", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><LoginPage /></MemoryRouter>);

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument();
    expect(await screen.findByText("Password must be at least 8 characters")).toBeInTheDocument();
  });

  it("redirects an authenticated customer away from the admin route", () => {
    useAuthStore.getState().setAuth("test-token", {
      id: "customer-1",
      name: "Test Customer",
      email: "customer@example.test",
      role: "CUSTOMER",
    });
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route element={<p>Admin private page</p>} path="/admin" />
          </Route>
          <Route element={<p>Customer dashboard</p>} path="/customer" />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Customer dashboard")).toBeInTheDocument();
    expect(screen.queryByText("Admin private page")).not.toBeInTheDocument();
  });
});
