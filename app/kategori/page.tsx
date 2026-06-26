"use client";

// Halaman rekap pengeluaran dikelompokkan per kategori (klik untuk rincian).

import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { TransactionTable } from "@/components/TransactionTable";
import { EXPENSE_CATEGORIES, categoryColor } from "@/lib/types";
import { formatMonthLabel, formatRupiah, monthKey } from "@/lib/format";

export default function KategoriPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();
  const [period, setPeriod] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    return [...set].sort().reverse();
  }, [transactions]);

  const expenses = useMemo(
    () =>
      transactions.filter(
        (t) => t.type === "pengeluaran" && (period === "all" || monthKey(t.date) === period),
      ),
    [transactions, period],
  );

  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  const groups = useMemo(() => {
    const map: Record<string, typeof expenses> = {};
    // pastikan semua kategori pengeluaran tampil walau kosong
    for (const cat of EXPENSE_CATEGORIES) map[cat] = [];
    for (const t of expenses) {
      (map[t.category] ??= []).push(t);
    }
    return Object.entries(map)
      .map(([name, items]) => ({
        name,
        items,
        total: items.reduce((sum, t) => sum + t.amount, 0),
        count: items.length,
      }))
      .sort((a, b) => b.total - a.total);
  }, [expenses]);

  const maxTotal = Math.max(...groups.map((g) => g.total), 1);
  const periodLabel = period === "all" ? "Semua waktu" : formatMonthLabel(period);

  const toggle = (name: string) => setExpanded((cur) => (cur === name ? null : name));

  if (!loaded) {
    return <p className="py-20 text-center text-sm text-slate-400">Memuat data…</p>;
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Analisis</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pengeluaran per Kategori
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Rekap pengeluaran dikelompokkan per kategori — periode: {periodLabel}
          </p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        >
          <option value="all">Semua waktu</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {formatMonthLabel(m)}
            </option>
          ))}
        </select>
      </div>

      {/* Ringkasan */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Total Pengeluaran</p>
            <p className="mt-0.5 text-2xl font-bold text-rose-600">{formatRupiah(totalExpense)}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm text-slate-500">Jumlah Transaksi</p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900">{expenses.length}</p>
          </div>
        </div>
      </div>

      {/* Daftar kategori */}
      <div className="space-y-3">
        {groups.map((g) => {
          const pct = totalExpense ? Math.round((g.total / totalExpense) * 100) : 0;
          const color = categoryColor(g.name);
          const isOpen = expanded === g.name;
          const empty = g.count === 0;

          return (
            <div key={g.name} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => !empty && toggle(g.name)}
                aria-expanded={isOpen}
                className={`flex w-full items-center gap-4 p-4 text-left transition ${
                  empty ? "cursor-default opacity-60" : "hover:bg-slate-50"
                }`}
              >
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  style={{ backgroundColor: `${color}1a` }}
                >
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: color }} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-800">{g.name}</p>
                    <p className="font-bold text-slate-900">{formatRupiah(g.total)}</p>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(g.total / maxTotal) * 100}%`, backgroundColor: color }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                    <span>{g.count} transaksi</span>
                    <span>{pct}% dari total</span>
                  </div>
                </div>

                {!empty && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  >
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              {isOpen && !empty && (
                <div className="border-t border-slate-100 bg-slate-50/50 p-4">
                  <TransactionTable rows={g.items} onDelete={deleteTransaction} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
