"use client";

// Halaman rekap: filter (tanggal/bulan/kategori/jenis) + daftar + export CSV.

import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { TransactionTable } from "@/components/TransactionTable";
import { PageHeader, inputClass } from "@/components/ui";
import { downloadCsv } from "@/lib/export";
import { formatMonthLabel, formatRupiah, monthKey, todayISO } from "@/lib/format";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type TransactionType } from "@/lib/types";

type TypeFilter = "all" | TransactionType;

const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pemasukan", label: "Pemasukan" },
  { value: "pengeluaran", label: "Pengeluaran" },
];

function SummaryTile({
  label,
  value,
  tone,
  className = "",
}: {
  label: string;
  value: number;
  tone: "in" | "out" | "net";
  className?: string;
}) {
  const color =
    tone === "in" ? "text-emerald-600" : tone === "out" ? "text-rose-600" : value < 0 ? "text-rose-600" : "text-slate-900";
  return (
    <div className={`rounded-2xl border border-slate-200/80 bg-white p-4 ${className}`}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-base font-bold tabular-nums sm:text-lg ${color}`}>{formatRupiah(value)}</p>
    </div>
  );
}

export default function RekapPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();

  const [type, setType] = useState<TypeFilter>("all");
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    return [...set].sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (category !== "all" && t.category !== category) return false;
      if (month !== "all" && monthKey(t.date) !== month) return false;
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      if (q && !`${t.note} ${t.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [transactions, type, category, month, from, to, search]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of filtered) {
      if (t.type === "pemasukan") income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, balance: income - expense };
  }, [filtered]);

  // Jumlah filter lanjutan yang aktif (ditampilkan sebagai badge di HP).
  const activeFilters = [type !== "all", category !== "all", month !== "all", from !== "", to !== ""].filter(
    Boolean,
  ).length;

  const resetFilters = () => {
    setType("all");
    setCategory("all");
    setMonth("all");
    setFrom("");
    setTo("");
    setSearch("");
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    downloadCsv(`rekap-keuangan-${todayISO()}.csv`, filtered);
  };

  const labelClass = "text-xs font-semibold text-slate-500";

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Laporan"
        title="Rekap & Export"
        description="Saring transaksi, lalu ekspor ke Excel / Google Sheets."
        actions={
          <button
            type="button"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none sm:w-auto"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden>
              <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Export CSV ({filtered.length})
          </button>
        }
      />

      {/* Pencarian + filter */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Cari keterangan atau kategori</span>
            <svg viewBox="0 0 24 24" fill="none" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden>
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari transaksi…"
              className={`pl-10 ${inputClass}`}
            />
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-controls="filter-panel"
            className={`relative inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition lg:hidden ${
              filtersOpen ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600"
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden>
              <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Filter
            {activeFilters > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-indigo-600 px-1 text-[11px] font-bold text-white">
                {activeFilters}
              </span>
            )}
          </button>
        </div>

        <div id="filter-panel" className={`${filtersOpen ? "block" : "hidden"} mt-4 space-y-4 lg:block`}>
          <div>
            <p className={labelClass}>Jenis</p>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 sm:inline-grid">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={type === opt.value}
                  onClick={() => setType(opt.value)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                    type === opt.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="f-category" className={labelClass}>
                Kategori
              </label>
              <select id="f-category" value={category} onChange={(e) => setCategory(e.target.value)} className={`mt-1.5 ${inputClass}`}>
                <option value="all">Semua kategori</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-month" className={labelClass}>
                Bulan
              </label>
              <select id="f-month" value={month} onChange={(e) => setMonth(e.target.value)} className={`mt-1.5 ${inputClass}`}>
                <option value="all">Semua bulan</option>
                {months.map((m) => (
                  <option key={m} value={m}>
                    {formatMonthLabel(m)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="f-from" className={labelClass}>
                Dari tanggal
              </label>
              <input id="f-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`mt-1.5 ${inputClass}`} />
            </div>
            <div>
              <label htmlFor="f-to" className={labelClass}>
                Sampai tanggal
              </label>
              <input id="f-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`mt-1.5 ${inputClass}`} />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={resetFilters} className="text-sm font-semibold text-slate-500 hover:text-slate-700">
              Reset filter
            </button>
          </div>
        </div>
      </section>

      {/* Ringkasan hasil filter */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <SummaryTile label="Pemasukan" value={totals.income} tone="in" />
        <SummaryTile label="Pengeluaran" value={totals.expense} tone="out" />
        <SummaryTile label="Saldo" value={totals.balance} tone="net" className="col-span-2 sm:col-span-1" />
      </div>

      {/* Daftar */}
      <section className="space-y-3">
        <p className="text-sm text-slate-500">
          Menampilkan <span className="font-semibold text-slate-700">{filtered.length}</span> transaksi
        </p>
        {loaded ? (
          <TransactionTable
            rows={filtered}
            onDelete={deleteTransaction}
            emptyText="Tidak ada transaksi yang cocok dengan filter."
          />
        ) : (
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70" />
        )}
      </section>
    </div>
  );
}
