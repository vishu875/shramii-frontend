import type { UserRole } from "../types/auth";

export function dashboardPath(role: UserRole): string {
  const paths: Record<UserRole, string> = {
    ADMIN: "/admin",
    AGENT: "/agent",
    CUSTOMER: "/customer",
  };
  return paths[role];
}
