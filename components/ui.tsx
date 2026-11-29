// Komponen tampilan kecil yang dipakai bersama oleh semua halaman.

import type { ReactNode } from "react";
import { categoryColor, categoryIcon } from "@/lib/types";
import { formatMonthLabel } from "@/lib/format";

// Kelas input standar. text-base (16px) di HP mencegah iPhone otomatis
// zoom saat input disentuh; di layar lebar kembali ke text-sm.
export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:text-sm";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-[1.6rem] font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 ${className}`}
    >
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Notice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const styles =
    tone === "error"
      ? "bg-rose-50 text-rose-700 ring-rose-200/60"
      : "bg-emerald-50 text-emerald-700 ring-emerald-200/60";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 ${styles}`}>
      {children}
    </p>
  );
}

export function CategoryAvatar({
  category,
  size = "md",
}: {
  category: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "sm"
      ? "h-9 w-9 rounded-xl text-base"
      : size === "lg"
        ? "h-12 w-12 rounded-2xl text-2xl"
        : "h-10 w-10 rounded-xl text-lg";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center ${dims}`}
      style={{ backgroundColor: `${categoryColor(category)}1f` }}
    >
      {categoryIcon(category)}
    </span>
  );
}

export function Avatar({ email, size = "md" }: { email?: string | null; size?: "md" | "lg" }) {
  const dims = size === "lg" ? "h-12 w-12 text-lg" : "h-9 w-9 text-sm";
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white ${dims}`}
    >
      {(email?.[0] ?? "?").toUpperCase()}
    </span>
  );
}

// Pilihan periode (Semua waktu / per bulan) dengan ikon kalender.
export function PeriodSelect({
  value,
  onChange,
  months,
}: {
  value: string;
  onChange: (value: string) => void;
  months: string[];
}) {
  return (
    <label className="relative inline-flex w-full items-center sm:w-auto">
      <span className="sr-only">Periode</span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400"
        aria-hidden
      >
        <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-base font-semibold text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:w-auto sm:text-sm"
      >
        <option value="all">Semua waktu</option>
        {months.map((m) => (
          <option key={m} value={m}>
            {formatMonthLabel(m)}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute right-3.5 h-4 w-4 text-slate-400"
        aria-hidden
      >
        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

// Kerangka abu-abu berdenyut selama data dimuat.
export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-label="Memuat data" role="status">
      <div className="space-y-2">
        <div className="h-3 w-24 rounded-full bg-slate-200" />
        <div className="h-7 w-56 rounded-full bg-slate-200" />
      </div>
      <div className="h-44 rounded-3xl bg-slate-200/80" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-slate-200/70" />
        <div className="h-64 rounded-2xl bg-slate-200/70" />
      </div>
    </div>
  );
}
