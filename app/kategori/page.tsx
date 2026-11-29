"use client";

// Halaman rekap pengeluaran dikelompokkan per kategori (klik untuk rincian).

import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { TransactionTable } from "@/components/TransactionTable";
import { CategoryAvatar, PageHeader, PageSkeleton, PeriodSelect } from "@/components/ui";
import { CategoryManager } from "@/components/CategoryManager";
import { useCategories } from "@/context/CategoriesContext";
import { formatMonthLabel, formatRupiah, monthKey } from "@/lib/format";
import { useCurrentMonth } from "@/lib/useCurrentMonth";

export default function KategoriPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();
  const { categoriesFor, meta } = useCategories();
  const currentMonth = useCurrentMonth();
  const [period, setPeriod] = useState("current");
  const activeMonth = period === "current" ? currentMonth : period;
  const [expanded, setExpanded] = useState<string | null>(null);

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    return [...set].sort().reverse();
  }, [transactions]);

  const expenses = useMemo(
    () =>
      transactions.filter(
        (t) => t.type === "pengeluaran" && (activeMonth === "all" || monthKey(t.date) === activeMonth),
      ),
    [transactions, activeMonth],
  );

  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  const groups = useMemo(() => {
    const map: Record<string, typeof expenses> = {};
    // pastikan semua kategori pengeluaran (bawaan + buatan sendiri) tampil walau kosong
    for (const cat of categoriesFor("pengeluaran")) map[cat] = [];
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
  }, [expenses, categoriesFor]);

  const maxTotal = Math.max(...groups.map((g) => g.total), 1);
  const periodLabel =
    period === "current"
      ? `Bulan ini (${formatMonthLabel(currentMonth)})`
      : period === "all"
        ? "Semua waktu"
        : formatMonthLabel(period);
  const top = groups[0]?.total > 0 ? groups[0] : null;

  const toggle = (name: string) => setExpanded((cur) => (cur === name ? null : name));

  if (!loaded) return <PageSkeleton />;

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Analisis"
        title="Pengeluaran per Kategori"
        description={`Periode: ${periodLabel}`}
        actions={<PeriodSelect value={period} onChange={setPeriod} months={months} currentMonth={currentMonth} />}
      />

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="col-span-2 rounded-2xl border border-line/80 bg-card p-4 sm:col-span-1">
          <p className="text-xs font-medium text-muted">Total Pengeluaran</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-rose-600 dark:text-rose-400 sm:text-2xl">{formatRupiah(totalExpense)}</p>
        </div>
        <div className="rounded-2xl border border-line/80 bg-card p-4">
          <p className="text-xs font-medium text-muted">Jumlah Transaksi</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">{expenses.length}</p>
        </div>
        <div className="rounded-2xl border border-line/80 bg-card p-4">
          <p className="text-xs font-medium text-muted">Terbesar</p>
          <p className="mt-1.5 truncate text-base font-bold text-ink sm:mt-1 sm:text-2xl">
            {top ? (
              <>
                <span aria-hidden>{meta(top.name).icon}</span> {top.name}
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
          const color = meta(g.name).color;
          const isOpen = expanded === g.name;
          const empty = g.count === 0;

          return (
            <div key={g.name} className="overflow-hidden rounded-2xl border border-line/80 bg-card">
              <button
                type="button"
                onClick={() => !empty && toggle(g.name)}
                aria-expanded={empty ? undefined : isOpen}
                disabled={empty}
                className={`flex w-full items-center gap-3 p-4 text-left transition sm:gap-4 ${
                  empty ? "cursor-default opacity-55" : "hover:bg-subtle active:bg-subtle"
                }`}
              >
                <CategoryAvatar category={g.name} size="lg" />

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold text-ink">{g.name}</p>
                    <p className="shrink-0 font-bold tabular-nums text-ink">{formatRupiah(g.total)}</p>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-subtle-2">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(g.total / maxTotal) * 100}%`, backgroundColor: color }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-faint">
                    <span>{g.count} transaksi</span>
                    <span>{pct}% dari total</span>
                  </div>
                </div>

                {!empty && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                    className={`h-5 w-5 shrink-0 text-faint transition-transform ${isOpen ? "rotate-180" : ""}`}
                  >
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              {isOpen && !empty && (
                <div className="border-t border-line-soft bg-subtle/60 p-3 sm:p-4">
                  <TransactionTable rows={g.items} onDelete={deleteTransaction} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <CategoryManager />
    </div>
  );
}
