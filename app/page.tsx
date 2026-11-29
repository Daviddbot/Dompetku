"use client";

// Halaman Dashboard utama.

import Link from "next/link";
import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { BalanceHero } from "@/components/BalanceHero";
import { CategoryDonut } from "@/components/CategoryDonut";
import { TransactionTable } from "@/components/TransactionTable";
import { Card, Notice, PageHeader, PageSkeleton, PeriodSelect } from "@/components/ui";
import { formatMonthLabel, formatRupiah, monthKey } from "@/lib/format";

function Bar({
  label,
  value,
  ratio,
  barClass,
  textClass,
}: {
  label: string;
  value: number;
  ratio: number;
  barClass: string;
  textClass: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-slate-600">{label}</span>
        <span className={`font-bold tabular-nums ${textClass}`}>{formatRupiah(value)}</span>
      </div>
      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

function Cashflow({ income, expense }: { income: number; expense: number }) {
  const max = Math.max(income, expense, 1);
  const spent = income > 0 ? Math.round((expense / income) * 100) : null;

  const status =
    spent === null
      ? null
      : spent > 100
        ? { bar: "bg-rose-500", text: "Pengeluaran melebihi pemasukan." }
        : spent > 80
          ? { bar: "bg-amber-500", text: "Hampir seluruh pemasukan sudah terpakai." }
          : { bar: "bg-emerald-500", text: "Keuangan periode ini masih sehat." };

  return (
    <Card title="Arus Kas" subtitle="Perbandingan uang masuk dan keluar.">
      <div className="space-y-5">
        <Bar label="Pemasukan" value={income} ratio={income / max} barClass="bg-emerald-500" textClass="text-emerald-600" />
        <Bar label="Pengeluaran" value={expense} ratio={expense / max} barClass="bg-rose-500" textClass="text-rose-600" />

        <div className="rounded-xl bg-slate-50 p-4">
          {spent === null || !status ? (
            <p className="text-sm text-slate-500">Belum ada pemasukan pada periode ini.</p>
          ) : (
            <>
              <p className="text-sm text-slate-600">
                Terpakai <span className="font-bold text-slate-900">{spent}%</span> dari pemasukan
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className={`h-full rounded-full ${status.bar}`} style={{ width: `${Math.min(spent, 100)}%` }} />
              </div>
              <p className="mt-2 text-xs text-slate-500">{status.text}</p>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { transactions, loaded, error } = useFinance();
  const [period, setPeriod] = useState("all"); // "all" | "YYYY-MM"

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    return [...set].sort().reverse();
  }, [transactions]);

  const filtered = useMemo(
    () => (period === "all" ? transactions : transactions.filter((t) => monthKey(t.date) === period)),
    [transactions, period],
  );

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    const byCategory: Record<string, number> = {};
    for (const t of filtered) {
      if (t.type === "pemasukan") {
        income += t.amount;
        incomeCount += 1;
      } else {
        expense += t.amount;
        expenseCount += 1;
        byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount;
      }
    }
    return { income, expense, incomeCount, expenseCount, byCategory };
  }, [filtered]);

  const donutData = Object.entries(stats.byCategory).map(([label, value]) => ({ label, value }));
  const recent = filtered.slice(0, 6);
  const periodLabel = period === "all" ? "Semua waktu" : formatMonthLabel(period);

  if (!loaded) return <PageSkeleton />;

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Dashboard"
        title="Ringkasan Keuangan"
        description={`Periode: ${periodLabel}`}
        actions={
          <>
            <PeriodSelect value={period} onChange={setPeriod} months={months} />
            <Link
              href="/transaksi"
              className="hidden shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 lg:inline-flex"
            >
              <span aria-hidden className="text-base leading-none">+</span> Tambah
            </Link>
          </>
        }
      />

      {error && <Notice tone="error">Gagal memuat data: {error}</Notice>}

      <BalanceHero
        income={stats.income}
        expense={stats.expense}
        incomeCount={stats.incomeCount}
        expenseCount={stats.expenseCount}
        periodLabel={periodLabel}
      />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Card title="Pengeluaran per Kategori" subtitle="Ke mana saja uangmu keluar.">
          <CategoryDonut data={donutData} />
        </Card>
        <Cashflow income={stats.income} expense={stats.expense} />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">Transaksi Terbaru</h2>
          <Link href="/rekap" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            Lihat semua →
          </Link>
        </div>
        <TransactionTable
          rows={recent}
          emptyText="Belum ada transaksi pada periode ini."
          emptyAction={
            <Link
              href="/transaksi"
              className="inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25"
            >
              + Catat transaksi pertama
            </Link>
          }
        />
      </section>
    </div>
  );
}
