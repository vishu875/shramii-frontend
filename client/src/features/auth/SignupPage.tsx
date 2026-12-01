import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { signup } from "../../api/authApi";
import { useAuthStore } from "../../store/authStore";
import { dashboardPath } from "../../utils/auth";
import { errorMessage } from "../../utils/errorMessage";
import { AuthCard } from "./AuthCard";
import { signupSchema, type SignupFormValues } from "./schemas";

const fieldClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

export function SignupPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [requestError, setRequestError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) });

  async function onSubmit(values: SignupFormValues) {
    setRequestError("");
    try {
      const session = await signup(values);
      setAuth(session.token, session.user);
      navigate(dashboardPath(session.user.role), { replace: true });
    } catch (error) {
      setRequestError(errorMessage(error));
    }
  }

  return (
    <AuthCard
      title="Create your account"
      description="Choose a role and start using Shramii."
      footerText="Already registered?"
      footerLink="/login"
      footerLabel="Sign in"
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="block text-sm font-medium" htmlFor="name">
          Full name
          <input className={fieldClass} id="name" autoComplete="name" {...register("name")} />
          {errors.name && <span className="mt-1 block text-sm text-red-600">{errors.name.message}</span>}
        </label>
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
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password && <span className="mt-1 block text-sm text-red-600">{errors.password.message}</span>}
        </label>
        <label className="block text-sm font-medium" htmlFor="role">
          Account role
          <select className={fieldClass} id="role" {...register("role")}>
            <option value="CUSTOMER">Customer</option>
            <option value="AGENT">Delivery agent</option>
          </select>
          {errors.role && <span className="mt-1 block text-sm text-red-600">{errors.role.message}</span>}
        </label>
        {requestError && <p className="text-sm text-red-600" role="alert">{requestError}</p>}
        <button
          className="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>
    </AuthCard>
  );
}
