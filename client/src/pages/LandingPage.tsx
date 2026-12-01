import {
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "../types/auth";

interface RoleCardContent {
  role: UserRole;
  title: string;
  description: string;
  icon: LucideIcon;
  colors: string;
  iconColors: string;
}

const roleCards: RoleCardContent[] = [
  {
    role: "CUSTOMER",
    title: "Customer",
    description: "Place an order, pay securely, and follow your delivery live.",
    icon: ShoppingBag,
    colors: "border-blue-100 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/40",
    iconColors: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  {
    role: "AGENT",
    title: "Delivery agent",
    description: "See assigned deliveries, share your live location, and mark drop-offs complete.",
    icon: Truck,
    colors: "border-emerald-100 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/40",
    iconColors: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  },
  {
    role: "ADMIN",
    title: "Admin",
    description: "See all orders and assign each delivery to an agent.",
    icon: ShieldCheck,
    colors: "border-violet-100 bg-violet-50/70 dark:border-violet-900 dark:bg-violet-950/40",
    iconColors: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
  },
];

function DeliveryIllustration() {
  return (
    <svg
      aria-label="Delivery rider carrying a parcel to a customer"
      className="h-auto w-full max-w-lg drop-shadow-xl"
      role="img"
      viewBox="0 0 520 390"
    >
      <defs>
        <linearGradient id="delivery-sky" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id="delivery-box" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect fill="url(#delivery-sky)" height="350" rx="42" width="460" x="30" y="20" />
      <circle cx="390" cy="93" fill="#fff" opacity=".8" r="37" />
      <path d="M56 291h405" stroke="#93c5fd" strokeLinecap="round" strokeWidth="8" />
      <path d="M115 153h66v138h-66z" fill="#fff" opacity=".78" />
      <path d="M129 176h15v19h-15zm28 0h15v19h-15zm-28 37h15v19h-15zm28 0h15v19h-15z" fill="#93c5fd" />
      <path d="M362 182h64v109h-64z" fill="#fff" opacity=".9" />
      <path d="M377 201h13v17h-13zm24 0h13v17h-13zm-24 31h13v17h-13zm24 0h13v17h-13z" fill="#c4b5fd" />
      <circle cx="219" cy="284" fill="#1e3a8a" r="36" />
      <circle cx="344" cy="284" fill="#1e3a8a" r="36" />
      <circle cx="219" cy="284" fill="#dbeafe" r="19" />
      <circle cx="344" cy="284" fill="#dbeafe" r="19" />
      <path d="m219 284 47-79 45 79h-92l41-45 38 45" fill="none" stroke="#2563eb" strokeLinecap="round" strokeLinejoin="round" strokeWidth="10" />
      <path d="m250 186 31 16 26-9" fill="none" stroke="#2563eb" strokeLinecap="round" strokeWidth="10" />
      <circle cx="284" cy="137" fill="#f3b58f" r="23" />
      <path d="M263 130c5-25 43-27 49-2l-4 8h-38z" fill="#1e3a8a" />
      <path d="m281 162-31 45 28 15 33-50" fill="#2563eb" />
      <path d="m276 209-30 30m54-22 21 24" stroke="#f3b58f" strokeLinecap="round" strokeWidth="11" />
      <path d="m297 187 42-19 18 42-43 19z" fill="url(#delivery-box)" stroke="#d97706" strokeWidth="3" />
      <path d="m335 177 6 40" stroke="#fff7ed" strokeWidth="5" />
      <path d="M187 133c-25-25-54-25-69-2m73 12c-15-13-31-13-41-2" fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="8" />
      <path d="m385 128 9 10 18-21" fill="none" stroke="#22c55e" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" />
    </svg>
  );
}

function LandingHero() {
  return (
    <section className="overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-white dark:from-slate-900 dark:via-blue-950 dark:to-slate-950">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-sm font-semibold text-blue-700 shadow-sm dark:border-blue-900 dark:bg-slate-900/80 dark:text-blue-300">
            <PackageCheck size={16} /> A better way to deliver
          </span>
          <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            Your delivery, <span className="text-blue-700 dark:text-blue-400">in good hands.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600 dark:text-slate-300">
            From pickup to doorstep, Shramii brings customers, delivery agents, and admins together in one simple place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 font-semibold text-white shadow-lg shadow-blue-700/20 transition hover:-translate-y-0.5 hover:bg-blue-800" to="/signup">
              Get started <ArrowRight size={18} />
            </Link>
            <Link className="rounded-xl border border-slate-300 bg-white/80 px-5 py-3.5 font-semibold text-slate-800 transition hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100" to="/login">
              Sign in
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" size={17} />
            One connected experience for every delivery
          </div>
        </div>
        <div className="flex justify-center lg:justify-end">
          <DeliveryIllustration />
        </div>
      </div>
    </section>
  );
}

function RoleCard({ content }: { content: RoleCardContent }) {
  const Icon = content.icon;
  return (
    <article className={`rounded-2xl border p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg ${content.colors}`}>
      <div className={`grid size-12 place-items-center rounded-xl ${content.iconColors}`}>
        <Icon aria-hidden="true" size={23} />
      </div>
      <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">{content.title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{content.description}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {content.role.charAt(0) + content.role.slice(1).toLowerCase()} <ArrowRight size={15} />
      </span>
    </article>
  );
}

function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:py-20" id="how-it-works">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">How it works</p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          The right tools for every role
        </h2>
        <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
          Everyone stays in sync from the moment an order is created to the moment it arrives.
        </p>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {roleCards.map((content) => <RoleCard content={content} key={content.role} />)}
      </div>
    </section>
  );
}

export function LandingPage() {
  return (
    <>
      <LandingHero />
      <HowItWorks />
    </>
  );
}
