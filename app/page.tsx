"use client";

// Halaman Dashboard utama.

import Link from "next/link";
import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { StatCard } from "@/components/StatCard";
import { CategoryDonut } from "@/components/CategoryDonut";
import { TransactionTable } from "@/components/TransactionTable";
import { formatMonthLabel, formatRupiah, monthKey } from "@/lib/format";

export default function DashboardPage() {
  const { transactions, loaded } = useFinance();
  const [period, setPeriod] = useState("all"); // "all" | "YYYY-MM"

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.date)));
    return [...set].sort().reverse();
  }, [transactions]);

  const filtered = useMemo(
    () => (period === "all" ? transactions : transactions.filter((t) => monthKey(t.date) === period)),
    [transactions, period],
  );

  const { income, expense, balance, byCategory } = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory: Record<string, number> = {};
    for (const t of filtered) {
      if (t.type === "pemasukan") {
        income += t.amount;
      } else {
        expense += t.amount;
        byCategory[t.category] = (byCategory[t.category] ?? 0) + t.amount;
      }
    }
    return { income, expense, balance: income - expense, byCategory };
  }, [filtered]);

  const donutData = Object.entries(byCategory).map(([label, value]) => ({ label, value }));
  const recent = filtered.slice(0, 6);
  const periodLabel = period === "all" ? "Semua waktu" : formatMonthLabel(period);
  const maxBar = Math.max(income, expense, 1);

  if (!loaded) {
    return <p className="py-20 text-center text-sm text-slate-400">Memuat data…</p>;
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Ringkasan Keuangan
          </h1>
          <p className="mt-1 text-sm text-slate-500">Periode: {periodLabel}</p>
        </div>
        <div className="flex items-center gap-3">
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
          <Link
            href="/transaksi"
            className="hidden rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 sm:inline-flex"
          >
            + Tambah
          </Link>
        </div>
      </div>

      {/* Kartu ringkasan */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Pemasukan" value={income} tone="income" hint={`${filtered.filter((t) => t.type === "pemasukan").length} transaksi`} />
        <StatCard label="Total Pengeluaran" value={expense} tone="expense" hint={`${filtered.filter((t) => t.type === "pengeluaran").length} transaksi`} />
        <StatCard label="Saldo Akhir" value={balance} tone="balance" hint={balance < 0 ? "Pengeluaran melebihi pemasukan" : "Sisa dana periode ini"} />
      </div>

      {/* Grafik + perbandingan */}
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Pengeluaran per Kategori</h2>
          <p className="mt-0.5 text-sm text-slate-500">Komposisi pengeluaran pada periode terpilih.</p>
          <div className="mt-6">
            <CategoryDonut data={donutData} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Pemasukan vs Pengeluaran</h2>
          <div className="mt-6 space-y-5">
            <div>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-600">Pemasukan</span>
                <span className="font-semibold text-emerald-600">{formatRupiah(income)}</span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(income / maxBar) * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-600">Pengeluaran</span>
                <span className="font-semibold text-rose-600">{formatRupiah(expense)}</span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-rose-500" style={{ width: `${(expense / maxBar) * 100}%` }} />
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 px-4 py-3">
              <p className="text-xs text-slate-500">Selisih (saldo)</p>
              <p className={`text-lg font-bold ${balance < 0 ? "text-rose-600" : "text-slate-900"}`}>
                {formatRupiah(balance)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Transaksi terbaru */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Transaksi Terbaru</h2>
          <Link href="/rekap" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
            Lihat semua →
          </Link>
        </div>
        <TransactionTable rows={recent} emptyText="Belum ada transaksi pada periode ini." />
      </section>
    </div>
  );
}
