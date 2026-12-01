import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface AuthCardProps {
  title: string;
  description: string;
  footerText: string;
  footerLink: string;
  footerLabel: string;
  children: ReactNode;
}

export function AuthCard({
  title,
  description,
  footerText,
  footerLink,
  footerLabel,
  children,
}: AuthCardProps) {
  return (
    <section className="mx-auto max-w-md px-5 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-lg shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Shramii</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{description}</p>
        <div className="mt-7">{children}</div>
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          {footerText}{" "}
          <Link className="font-semibold text-blue-700 hover:text-blue-800" to={footerLink}>
            {footerLabel}
          </Link>
        </p>
      </div>
    </section>
  );
}
