"use client";

// Form input transaksi: tanggal, jenis, nominal, kategori, keterangan.

import { useMemo, useState, type FormEvent } from "react";
import { useFinance } from "@/context/FinanceContext";
import { categoriesFor, type TransactionType } from "@/lib/types";
import { formatThousands, onlyDigits, todayISO } from "@/lib/format";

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

  const handleTypeChange = (next: TransactionType) => {
    setType(next);
    setCategory(categoriesFor(next)[0]); // reset kategori ke pilihan pertama tipe baru
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const nominal = Number(onlyDigits(amount));
    if (!date) return setError("Tanggal wajib diisi.");
    if (!nominal || nominal <= 0) return setError("Nominal harus lebih dari 0.");
    if (!category) return setError("Kategori wajib dipilih.");

    const label = `${type === "pemasukan" ? "Pemasukan" : "Pengeluaran"} sebesar Rp ${formatThousands(amount)}`;

    setSubmitting(true);
    const res = await addTransaction({ date, type, amount: nominal, category, note: note.trim() });
    setSubmitting(false);

    if (res.error) {
      setError(`Gagal menyimpan: ${res.error}`);
      return;
    }

    setSuccess(`${label} berhasil dicatat.`);
    // Reset sebagian: pertahankan tanggal & jenis agar input cepat.
    setAmount("");
    setNote("");
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Jenis transaksi (toggle) */}
      <div>
        <label className="text-sm font-medium text-slate-700">Jenis Transaksi</label>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          {(["pemasukan", "pengeluaran"] as const).map((opt) => {
            const active = type === opt;
            const income = opt === "pemasukan";
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleTypeChange(opt)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold capitalize transition ${
                  active
                    ? income
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-rose-500 bg-rose-50 text-rose-700"
                    : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Tanggal */}
        <div>
          <label htmlFor="date" className="text-sm font-medium text-slate-700">
            Tanggal
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>

        {/* Kategori */}
        <div>
          <label htmlFor="category" className="text-sm font-medium text-slate-700">
            Kategori
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Nominal */}
      <div>
        <label htmlFor="amount" className="text-sm font-medium text-slate-700">
          Nominal
        </label>
        <div className="relative mt-1.5">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
            Rp
          </span>
          <input
            id="amount"
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(e) => setAmount(formatThousands(e.target.value))}
            placeholder="0"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
          />
        </div>
      </div>

      {/* Keterangan */}
      <div>
        <label htmlFor="note" className="text-sm font-medium text-slate-700">
          Keterangan <span className="font-normal text-slate-400">(opsional)</span>
        </label>
        <textarea
          id="note"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="contoh: makan siang bersama keluarga"
          className={inputClass}
        />
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{error}</p>
      )}
      {success && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-600/20 disabled:opacity-60"
      >
        {submitting ? "Menyimpan…" : "Simpan Transaksi"}
      </button>
    </form>
  );
}
