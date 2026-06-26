"use client";

// Halaman tambah transaksi: form + daftar transaksi terbaru.

import Link from "next/link";
import { useFinance } from "@/context/FinanceContext";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionTable } from "@/components/TransactionTable";

export default function TransaksiPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();
  const recent = transactions.slice(0, 5);

  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Input</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Tambah Transaksi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Catat pemasukan atau pengeluaran harianmu di sini.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(360px,420px)_minmax(0,1fr)] lg:items-start">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <TransactionForm />
        </section>

        <section className="min-w-0 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Baru Ditambahkan</h2>
            <Link href="/rekap" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              Rekap →
            </Link>
          </div>
          {loaded ? (
            <TransactionTable
              rows={recent}
              onDelete={deleteTransaction}
              emptyText="Belum ada transaksi. Tambahkan lewat form di samping."
            />
          ) : (
            <p className="text-sm text-slate-400">Memuat…</p>
          )}
        </section>
      </div>
    </div>
  );
}
