"use client";

// Halaman tambah transaksi: form + daftar transaksi terbaru.

import Link from "next/link";
import { useFinance } from "@/context/FinanceContext";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionTable } from "@/components/TransactionTable";
import { Card, PageHeader } from "@/components/ui";

export default function TransaksiPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();
  const recent = transactions.slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Input"
        title="Tambah Transaksi"
        description="Catat pemasukan atau pengeluaran harianmu di sini."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(380px,440px)_minmax(0,1fr)] lg:items-start">
        <Card>
          <TransactionForm />
        </Card>

        <section className="min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">Baru Ditambahkan</h2>
            <Link href="/rekap" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              Rekap →
            </Link>
          </div>
          {loaded ? (
            <TransactionTable
              rows={recent}
              onDelete={deleteTransaction}
              emptyText="Belum ada transaksi. Catat lewat form di atas."
            />
          ) : (
            <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70" />
          )}
        </section>
      </div>
    </div>
  );
}
