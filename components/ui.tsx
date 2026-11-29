// Komponen tampilan kecil yang dipakai bersama oleh semua halaman.

import type { ReactNode } from "react";
import { useCategories } from "@/context/CategoriesContext";
import { formatMonthLabel, formatThousands } from "@/lib/format";

// Kelas input standar. text-base (16px) di HP mencegah iPhone otomatis
// zoom saat input disentuh; di layar lebar kembali ke text-sm.
export const inputClass =
  "w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-base text-ink outline-none dark:bg-subtle transition placeholder:text-faint focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:text-sm";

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
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1 text-[1.6rem] font-bold leading-tight tracking-tight text-ink sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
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
      className={`rounded-2xl border border-line/80 bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-6 ${className}`}
    >
      {(title || action) && (
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="text-base font-bold text-ink sm:text-lg">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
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
      ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-200/60 dark:ring-rose-500/25"
      : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-200/60 dark:ring-emerald-500/25";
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
  const { icon, color } = useCategories().meta(category);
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
      style={{ backgroundColor: `${color}1f` }}
    >
      {icon}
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
// Nilai "current" = bulan berjalan (otomatis pindah saat bulan berganti).
export function PeriodSelect({
  value,
  onChange,
  months,
  currentMonth,
}: {
  value: string;
  onChange: (value: string) => void;
  months: string[];
  currentMonth?: string;
}) {
  return (
    <label className="relative inline-flex w-full items-center sm:w-auto">
      <span className="sr-only">Periode</span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute left-3.5 h-4 w-4 text-faint"
        aria-hidden
      >
        <rect x="3.5" y="5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-line bg-card py-2.5 pl-10 pr-10 text-base font-semibold text-ink-2 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 sm:w-auto sm:text-sm"
      >
        {currentMonth && <option value="current">Bulan ini ({formatMonthLabel(currentMonth)})</option>}
        <option value="all">Semua waktu</option>
        {months
          .filter((m) => m !== currentMonth)
          .map((m) => (
            <option key={m} value={m}>
              {formatMonthLabel(m)}
            </option>
          ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="pointer-events-none absolute right-3.5 h-4 w-4 text-faint"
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
        <div className="h-3 w-24 rounded-full bg-line" />
        <div className="h-7 w-56 rounded-full bg-line" />
      </div>
      <div className="h-44 rounded-3xl bg-line/80" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-64 rounded-2xl bg-line/70" />
        <div className="h-64 rounded-2xl bg-line/70" />
      </div>
    </div>
  );
}

// Input nominal rupiah dengan pemisah ribuan otomatis ("1.500.000").
export function MoneyInput({
  id,
  value,
  onChange,
  placeholder = "0",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-faint">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(formatThousands(e.target.value))}
        placeholder={placeholder}
        className={`pl-10 font-semibold tabular-nums ${inputClass}`}
      />
    </div>
  );
}

// Pilihan bersebelahan (segmented control).
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid gap-1 rounded-xl bg-subtle-2 p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`truncate rounded-lg px-2 py-2 text-xs font-semibold transition sm:text-sm ${
              active ? "bg-raised text-ink shadow-sm" : "text-muted hover:text-ink-2"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// Pemilih ikon emoji sederhana.
export function EmojiPicker({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="grid grid-cols-8 gap-1.5">
      {options.map((emoji) => (
        <button
          key={emoji}
          type="button"
          aria-label={`Ikon ${emoji}`}
          aria-pressed={value === emoji}
          onClick={() => onChange(emoji)}
          className={`grid aspect-square place-items-center rounded-lg text-lg transition ${
            value === emoji ? "bg-indigo-100 ring-2 ring-indigo-500 dark:bg-indigo-500/20" : "bg-subtle hover:bg-subtle-2"
          }`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

// Peringatan bila tabel fitur baru belum dibuat di Supabase.
export function MissingTableNotice() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
      <p className="font-semibold">Fitur ini butuh tabel baru di Supabase</p>
      <p className="mt-1">
        Buka Supabase → <b>SQL Editor</b> → New query, tempel isi file{" "}
        <code className="rounded bg-amber-100 px-1 dark:bg-amber-500/20">supabase/fitur-tambahan.sql</code>, lalu klik{" "}
        <b>Run</b>. Setelah itu muat ulang halaman ini.
      </p>
    </div>
  );
}
