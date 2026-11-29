"use client";

// Form input transaksi: jenis, nominal, kategori, tanggal, keterangan.
// Dibuat nyaman di HP: tombol besar, kategori berupa pilihan ber-ikon,
// dan tombol nominal cepat.

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useFinance } from "@/context/FinanceContext";
import { categoriesFor, categoryIcon, type TransactionType } from "@/lib/types";
import { formatThousands, onlyDigits, todayISO } from "@/lib/format";
import { Notice, inputClass } from "@/components/ui";

const QUICK_AMOUNTS = [
  { label: "+10rb", value: 10_000 },
  { label: "+50rb", value: 50_000 },
  { label: "+100rb", value: 100_000 },
  { label: "+500rb", value: 500_000 },
];

export function TransactionForm() {
  const { addTransaction } = useFinance();

  const [date, setDate] = useState(todayISO());
  const [type, setType] = useState<TransactionType>("pengeluaran");
  const [amount, setAmount] = useState(""); // string ber-format ribuan
  const [category, setCategory] = useState(categoriesFor("pengeluaran")[0]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const categories = useMemo(() => categoriesFor(type), [type]);
  const income = type === "pemasukan";

  // Pesan sukses hilang sendiri setelah beberapa detik.
  useEffect(() => {
    if (!success) return;
    const id = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(id);
  }, [success]);

  const handleTypeChange = (next: TransactionType) => {
    setType(next);
    setCategory(categoriesFor(next)[0]); // reset kategori ke pilihan pertama tipe baru
  };

  const addQuick = (value: number) => {
    const current = Number(onlyDigits(amount) || "0");
    setAmount(formatThousands(String(current + value)));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const nominal = Number(onlyDigits(amount));
    if (!date) return setError("Tanggal wajib diisi.");
    if (!nominal || nominal <= 0) return setError("Nominal harus lebih dari 0.");
    if (!category) return setError("Kategori wajib dipilih.");

    const label = `${income ? "Pemasukan" : "Pengeluaran"} Rp ${formatThousands(amount)} (${category})`;

    setSubmitting(true);
    const res = await addTransaction({ date, type, amount: nominal, category, note: note.trim() });
    setSubmitting(false);

    if (res.error) {
      setError(`Gagal menyimpan: ${res.error}`);
      return;
    }

    setSuccess(`${label} berhasil dicatat.`);
    // Reset sebagian: pertahankan tanggal, jenis & kategori agar input berikutnya cepat.
    setAmount("");
    setNote("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Jenis transaksi */}
      <div role="radiogroup" aria-label="Jenis transaksi" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {(["pengeluaran", "pemasukan"] as const).map((opt) => {
          const active = type === opt;
          const isIncome = opt === "pemasukan";
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => handleTypeChange(opt)}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                active
                  ? `bg-white shadow-sm ${isIncome ? "text-emerald-700" : "text-rose-700"}`
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {isIncome ? "↑ Pemasukan" : "↓ Pengeluaran"}
            </button>
          );
        })}
      </div>

      {/* Nominal */}
      <div
        className={`rounded-2xl p-4 ring-1 transition focus-within:ring-2 ${
          income
            ? "bg-emerald-50/70 ring-emerald-100 focus-within:ring-emerald-400/60"
            : "bg-rose-50/70 ring-rose-100 focus-within:ring-rose-400/60"
        }`}
      >
        <label htmlFor="amount" className="text-xs font-semibold text-slate-500">
          Nominal
        </label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className={`text-lg font-bold ${income ? "text-emerald-600" : "text-rose-600"}`}>Rp</span>
          <input
            id="amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            onChange={(e) => setAmount(formatThousands(e.target.value))}
            placeholder="0"
            className="w-full min-w-0 bg-transparent text-3xl font-bold tracking-tight tabular-nums text-slate-900 outline-none placeholder:text-slate-300"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q.value}
              type="button"
              onClick={() => addQuick(q.value)}
              className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:text-slate-900 active:scale-95"
            >
              {q.label}
            </button>
          ))}
          {amount && (
            <button
              type="button"
              onClick={() => setAmount("")}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-600"
            >
              Hapus
            </button>
          )}
        </div>
      </div>

      {/* Kategori */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-700">Kategori</legend>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {categories.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c)}
                className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-[11px] font-semibold transition ${
                  active
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/15"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                <span className="text-xl leading-none" aria-hidden>
                  {categoryIcon(c)}
                </span>
                <span className="w-full truncate text-center">{c}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Tanggal & keterangan */}
      <div className="grid gap-4 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]">
        <div>
          <label htmlFor="date" className="text-sm font-semibold text-slate-700">
            Tanggal
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={`mt-1.5 ${inputClass}`}
          />
        </div>
        <div>
          <label htmlFor="note" className="text-sm font-semibold text-slate-700">
            Keterangan <span className="font-normal text-slate-400">(opsional)</span>
          </label>
          <input
            id="note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="contoh: makan siang"
            className={`mt-1.5 ${inputClass}`}
          />
        </div>
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {success && <Notice tone="success">✓ {success}</Notice>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-600/20 active:scale-[0.99] disabled:opacity-60"
      >
        {submitting ? "Menyimpan…" : "Simpan Transaksi"}
      </button>
    </form>
  );
}
