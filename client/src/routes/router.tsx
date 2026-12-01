import { createBrowserRouter, Link, Outlet } from "react-router-dom";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { LoginPage } from "../features/auth/LoginPage";
import { SignupPage } from "../features/auth/SignupPage";

function RouteShell() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link className="text-xl font-bold text-blue-700" to="/">
            Shramii
          </Link>
          <div className="flex gap-4 text-sm font-medium">
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign up</Link>
          </div>
        </nav>
      </header>
      <Outlet />
    </main>
  );
}

function PagePlaceholder({ title }: { title: string }) {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-slate-600">This page is part of the Phase 1 routing skeleton.</p>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    element: <RouteShell />,
    children: [
      { path: "/", element: <PagePlaceholder title="Deliveries, made simpler" /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
      {
        element: <ProtectedRoute allowedRoles={["ADMIN"]} />,
        children: [{ path: "/admin", element: <PagePlaceholder title="Admin dashboard" /> }],
      },
      {
        element: <ProtectedRoute allowedRoles={["AGENT"]} />,
        children: [{ path: "/agent", element: <PagePlaceholder title="Agent dashboard" /> }],
      },
      {
        element: <ProtectedRoute allowedRoles={["CUSTOMER"]} />,
        children: [{ path: "/customer", element: <PagePlaceholder title="Customer dashboard" /> }],
      },
    ],
  },
]);
