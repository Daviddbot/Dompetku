"use client";

// Halaman rekap pengeluaran dikelompokkan per kategori (klik untuk rincian).

import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { TransactionTable } from "@/components/TransactionTable";
import { CategoryAvatar, PageHeader, PageSkeleton, PeriodSelect } from "@/components/ui";
import { EXPENSE_CATEGORIES, categoryColor, categoryIcon } from "@/lib/types";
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
  const top = groups[0]?.total > 0 ? groups[0] : null;

  const toggle = (name: string) => setExpanded((cur) => (cur === name ? null : name));

  if (!loaded) return <PageSkeleton />;

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Analisis"
        title="Pengeluaran per Kategori"
        description={`Periode: ${periodLabel}`}
        actions={<PeriodSelect value={period} onChange={setPeriod} months={months} />}
      />

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="col-span-2 rounded-2xl border border-slate-200/80 bg-white p-4 sm:col-span-1">
          <p className="text-xs font-medium text-slate-500">Total Pengeluaran</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-rose-600 sm:text-2xl">{formatRupiah(totalExpense)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Jumlah Transaksi</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">{expenses.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Terbesar</p>
          <p className="mt-1.5 truncate text-base font-bold text-slate-900 sm:mt-1 sm:text-2xl">
            {top ? (
              <>
                <span aria-hidden>{categoryIcon(top.name)}</span> {top.name}
              </>
            ) : (
              "-"
            )}
          </p>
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
            <div key={g.name} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
              <button
                type="button"
                onClick={() => !empty && toggle(g.name)}
                aria-expanded={empty ? undefined : isOpen}
                disabled={empty}
                className={`flex w-full items-center gap-3 p-4 text-left transition sm:gap-4 ${
                  empty ? "cursor-default opacity-55" : "hover:bg-slate-50 active:bg-slate-50"
                }`}
              >
                <CategoryAvatar category={g.name} size="lg" />

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold text-slate-800">{g.name}</p>
                    <p className="shrink-0 font-bold tabular-nums text-slate-900">{formatRupiah(g.total)}</p>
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
                    aria-hidden
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  >
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              {isOpen && !empty && (
                <div className="border-t border-slate-100 bg-slate-50/60 p-3 sm:p-4">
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
