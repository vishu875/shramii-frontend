import { createBrowserRouter, Link, Outlet } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { ThemeToggle } from "../components/ThemeToggle";
import { LandingPage } from "../pages/LandingPage";
import { RoleLayout } from "../layouts/RoleLayout";
import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";
import { AdminOrdersPage } from "../features/orders/AdminOrdersPage";
import { AgentOrdersPage } from "../features/orders/AgentOrdersPage";
import { CustomerOrdersPage } from "../features/orders/CustomerOrdersPage";
import { CustomerTrackingPage } from "../features/tracking/CustomerTrackingPage";

function PublicLayout() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-blue-700 dark:text-blue-400" to="/">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-sm text-white">S</span>
            Shramii
          </Link>
          <div className="flex items-center gap-3 text-sm font-semibold sm:gap-6">
            <a className="hidden text-slate-600 hover:text-blue-700 dark:text-slate-300 sm:block" href="/#how-it-works">How it works</a>
            <ThemeToggle />
            <Link className="hidden text-slate-700 hover:text-blue-700 dark:text-slate-200 sm:block" to="/login">Sign in</Link>
            <Link className="rounded-xl bg-blue-700 px-4 py-2.5 text-white shadow-sm transition hover:bg-blue-800" to="/signup">
              Get started
            </Link>
          </div>
        </nav>
      </header>
      <Outlet />
    </main>
  );
}

function PagePlaceholder({ title }: { title: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">This workspace will be ready for the next feature phase.</p>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
    ],
  },
  ...(["ADMIN", "AGENT", "CUSTOMER"] as const).map((role) => {
    const root = `/${role.toLowerCase()}`;
    return {
      path: root,
      element: <ProtectedRoute allowedRoles={[role]} />,
      children: [
        {
          element: <RoleLayout role={role} />,
          children: [
            {
              index: true,
              element: role === "ADMIN"
                ? <AdminOrdersPage />
                : role === "AGENT"
                  ? <AgentOrdersPage />
                  : <CustomerOrdersPage />,
            },
            {
              path: "orders",
              element: role === "ADMIN"
                ? <AdminOrdersPage />
                : role === "AGENT"
                  ? <AgentOrdersPage />
                  : <CustomerOrdersPage showOrderForm={false} />,
            },
            {
              path: "tracking",
              element: role === "CUSTOMER"
                ? <CustomerTrackingPage />
                : role === "AGENT"
                  ? <AgentOrdersPage />
                  : <PagePlaceholder title="Live tracking" />,
            },
            { path: "agents", element: <PagePlaceholder title="Delivery agents" /> },
          ],
        },
      ],
    };
  }),
]);
