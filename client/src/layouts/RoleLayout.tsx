import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPinned,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuthStore } from "../store/authStore";
import { dashboardPath } from "../utils/auth";
import type { AuthUser, UserRole } from "../types/auth";

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

interface RoleStyle {
  label: string;
  badge: string;
  avatar: string;
  active: string;
  accent: string;
}

const roleStyles: Record<UserRole, RoleStyle> = {
  ADMIN: {
    label: "Admin",
    badge: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    avatar: "bg-violet-700 text-white",
    active: "bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200",
    accent: "text-violet-700 dark:text-violet-300",
  },
  AGENT: {
    label: "Agent",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    avatar: "bg-emerald-700 text-white",
    active: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
    accent: "text-emerald-700 dark:text-emerald-300",
  },
  CUSTOMER: {
    label: "Customer",
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    avatar: "bg-blue-700 text-white",
    active: "bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200",
    accent: "text-blue-700 dark:text-blue-300",
  },
};

const navigation: Record<UserRole, NavigationItem[]> = {
  ADMIN: [
    { label: "Overview", path: "/admin", icon: LayoutDashboard },
    { label: "All orders", path: "/admin/orders", icon: ClipboardList },
    { label: "Agents", path: "/admin/agents", icon: Users },
  ],
  AGENT: [
    { label: "Overview", path: "/agent", icon: LayoutDashboard },
    { label: "My deliveries", path: "/agent/orders", icon: ClipboardList },
    { label: "Location", path: "/agent/tracking", icon: MapPinned },
  ],
  CUSTOMER: [
    { label: "Overview", path: "/customer", icon: LayoutDashboard },
    { label: "My orders", path: "/customer/orders", icon: ClipboardList },
    { label: "Live tracking", path: "/customer/tracking", icon: MapPinned },
  ],
};

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function RoleHeader({ role, user }: { role: UserRole; user: AuthUser }) {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const style = roleStyles[role];

  function signOut() {
    clearAuth();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-blue-700 text-sm font-bold text-white">S</span>
        <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">Shramii</span>
        <span className={`hidden rounded-full px-2.5 py-1 text-xs font-bold sm:inline-flex ${style.badge}`}>
          {style.label} workspace
        </span>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <span className="hidden text-right sm:block">
          <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">{user.name}</span>
          <span className={`text-xs font-semibold ${style.accent}`}>{style.label}</span>
        </span>
        <span aria-label={`${user.name} avatar`} className={`grid size-10 place-items-center rounded-full text-sm font-bold ${style.avatar}`}>
          {initials(user.name)}
        </span>
        <button
          aria-label="Sign out"
          className="grid size-10 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800"
          onClick={signOut}
          type="button"
        >
          <LogOut aria-hidden="true" size={18} />
        </button>
      </div>
    </header>
  );
}

function navItemClass(active: boolean, style: RoleStyle): string {
  const base = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition";
  return active
    ? `${base} ${style.active}`
    : `${base} text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800`;
}

function DesktopSidebar({ role, style }: { role: UserRole; style: RoleStyle }) {
  const Icon = role === "ADMIN" ? ShieldCheck : role === "AGENT" ? Truck : ClipboardList;
  return (
    <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 md:block">
      <div className="mb-5 rounded-2xl bg-slate-50 p-4 dark:bg-slate-900">
        <div className={`grid size-10 place-items-center rounded-xl ${style.avatar}`}><Icon size={20} /></div>
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Your workspace</p>
        <p className="mt-1 font-bold text-slate-900 dark:text-white">{style.label} portal</p>
      </div>
      <nav aria-label={`${style.label} navigation`} className="space-y-1">
        {navigation[role].map((item) => {
          const ItemIcon = item.icon;
          return (
            <NavLink className={({ isActive }) => navItemClass(isActive, style)} end={item.path === dashboardPath(role)} key={item.path} to={item.path}>
              <ItemIcon aria-hidden="true" size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

function MobileNavigation({ role, style }: { role: UserRole; style: RoleStyle }) {
  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 md:hidden">
      {navigation[role].map((item) => {
        const ItemIcon = item.icon;
        return (
          <NavLink className={({ isActive }) => `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold ${isActive ? style.accent : "text-slate-500 dark:text-slate-400"}`} end={item.path === dashboardPath(role)} key={item.path} to={item.path}>
            <ItemIcon aria-hidden="true" size={19} />
            <span className="truncate">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export function RoleLayout({ role }: { role: UserRole }) {
  const user = useAuthStore((state) => state.user);

  if (!user) return <Navigate replace to="/login" />;
  const style = roleStyles[role];
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <RoleHeader role={role} user={user} />
      <div className="flex min-h-[calc(100vh-4rem)]">
        <DesktopSidebar role={role} style={style} />
        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-8 md:pt-8">
          <div className="mx-auto max-w-6xl">
            <div className="mb-6">
              <p className={`text-xs font-bold uppercase tracking-[0.16em] ${style.accent}`}>{style.label} workspace</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Good to have you back, {user.name.split(" ")[0]}.</p>
            </div>
            <Outlet />
          </div>
        </main>
      </div>
      <MobileNavigation role={role} style={style} />
    </div>
  );
}
