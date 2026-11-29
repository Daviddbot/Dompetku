"use client";

// Halaman tambah transaksi: scan nota / ucapkan, form, dan transaksi terbaru.

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { TransactionForm } from "@/components/TransactionForm";
import { TransactionTable } from "@/components/TransactionTable";
import { QuickCapture } from "@/components/QuickCapture";
import { Card, Notice, PageHeader } from "@/components/ui";
import { clearDraft, useDraft } from "@/lib/draft";

export default function TransaksiPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();
  const draft = useDraft();
  const [saved, setSaved] = useState("");
  const recent = transactions.slice(0, 5);

  // Pesan sukses hilang sendiri setelah beberapa detik.
  useEffect(() => {
    if (!saved) return;
    const id = setTimeout(() => setSaved(""), 4000);
    return () => clearTimeout(id);
  }, [saved]);

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Input"
        title="Tambah Transaksi"
        description="Scan nota, ucapkan, atau tulis manual."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(380px,440px)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-4">
          <QuickCapture />
          {saved && <Notice tone="success">✓ {saved}</Notice>}
          <Card>
            {/* key: form diisi ulang setiap ada draf baru dari scan / suara */}
            <TransactionForm
              key={draft?.id ?? "manual"}
              draft={draft}
              onSaved={(message) => {
                setSaved(message);
                clearDraft();
              }}
            />
          </Card>
        </div>

        <section className="min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-ink sm:text-lg">Baru Ditambahkan</h2>
            <Link href="/rekap" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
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
            <div className="h-40 animate-pulse rounded-2xl bg-line/70" />
          )}
        </section>
      </div>
    </div>
  );
}
