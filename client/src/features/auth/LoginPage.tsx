import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { login } from "../../api/authApi";
import { useAuthStore } from "../../store/authStore";
import { dashboardPath } from "../../utils/auth";
import { errorMessage } from "../../utils/errorMessage";
import { AuthCard } from "./AuthCard";
import { loginSchema, type LoginFormValues } from "./schemas";

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

export function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [requestError, setRequestError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginFormValues) {
    setRequestError("");
    try {
      const session = await login(values);
      setAuth(session.token, session.user);
      navigate(dashboardPath(session.user.role), { replace: true });
    } catch (error) {
      setRequestError(errorMessage(error));
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to manage your Shramii deliveries."
      footerText="New to Shramii?"
      footerLink="/signup"
      footerLabel="Create an account"
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="block text-sm font-medium" htmlFor="email">
          Email address
          <input
            className={fieldClass}
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email && <span className="mt-1 block text-sm text-red-600">{errors.email.message}</span>}
        </label>
        <label className="block text-sm font-medium" htmlFor="password">
          Password
          <input
            className={fieldClass}
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password && <span className="mt-1 block text-sm text-red-600">{errors.password.message}</span>}
        </label>
        {requestError && <p className="text-sm text-red-600" role="alert">{requestError}</p>}
        <button
          className="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthCard>
  );
}
