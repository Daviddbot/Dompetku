"use client";

// Halaman rekap: filter (tanggal/bulan/kategori/jenis) + tabel + export Excel/CSV.

import { useMemo, useState } from "react";
import { useFinance } from "@/context/FinanceContext";
import { TransactionTable } from "@/components/TransactionTable";
import { downloadCsv } from "@/lib/export";
import { formatMonthLabel, formatRupiah, monthKey, todayISO } from "@/lib/format";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type TransactionType } from "@/lib/types";

type TypeFilter = "all" | TransactionType;

const ALL_CATEGORIES = [...new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])];

export default function RekapPage() {
  const { transactions, deleteTransaction, loaded } = useFinance();

  const [type, setType] = useState<TypeFilter>("all");
  const [category, setCategory] = useState("all");
  const [month, setMonth] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");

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

  const selectClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Laporan</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Rekap & Export
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Saring transaksi, lalu ekspor ke spreadsheet (Excel / Google Sheets).
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
            <path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Export ({filtered.length})
        </button>
      </div>

      {/* Filter */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-slate-500">Cari keterangan</label>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="kata kunci…"
              className={`mt-1.5 ${selectClass}`}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Jenis</label>
            <select value={type} onChange={(e) => setType(e.target.value as TypeFilter)} className={`mt-1.5 ${selectClass}`}>
              <option value="all">Semua jenis</option>
              <option value="pemasukan">Pemasukan</option>
              <option value="pengeluaran">Pengeluaran</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Kategori</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              <option value="all">Semua kategori</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Bulan</label>
            <select value={month} onChange={(e) => setMonth(e.target.value)} className={`mt-1.5 ${selectClass}`}>
              <option value="all">Semua bulan</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Dari tanggal</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`mt-1.5 ${selectClass}`} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Sampai tanggal</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`mt-1.5 ${selectClass}`} />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button type="button" onClick={resetFilters} className="text-sm font-semibold text-slate-500 hover:text-slate-700">
            Reset filter
          </button>
        </div>
      </section>

      {/* Ringkasan hasil filter */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Pemasukan</p>
          <p className="mt-1 text-lg font-bold text-emerald-600">{formatRupiah(totals.income)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Pengeluaran</p>
          <p className="mt-1 text-lg font-bold text-rose-600">{formatRupiah(totals.expense)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Saldo</p>
          <p className={`mt-1 text-lg font-bold ${totals.balance < 0 ? "text-rose-600" : "text-slate-900"}`}>
            {formatRupiah(totals.balance)}
          </p>
        </div>
      </div>

      {/* Tabel */}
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
          <p className="text-sm text-slate-400">Memuat…</p>
        )}
      </section>
    </div>
  );
}
