"use client";

// Form input transaksi: jenis, nominal, kategori, tanggal, keterangan.
// Dibuat nyaman di HP: tombol besar, kategori berupa pilihan ber-ikon,
// tombol nominal cepat, dan bisa terisi otomatis dari scan nota / suara.

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useFinance } from "@/context/FinanceContext";
import { useCategories } from "@/context/CategoriesContext";
import type { TransactionType } from "@/lib/types";
import type { TransactionDraft } from "@/lib/draft";
import { formatRupiah, formatThousands, onlyDigits, todayISO } from "@/lib/format";
import { Notice, inputClass } from "@/components/ui";

const QUICK_AMOUNTS = [
  { label: "+10rb", value: 10_000 },
  { label: "+50rb", value: 50_000 },
  { label: "+100rb", value: 100_000 },
  { label: "+500rb", value: 500_000 },
];

export function TransactionForm({
  draft,
  onSaved,
}: {
  draft?: TransactionDraft | null;
  onSaved?: (message: string) => void;
}) {
  const { addTransaction } = useFinance();
  const { categoriesFor, meta } = useCategories();

  const initialType = draft?.type ?? "pengeluaran";
  const [date, setDate] = useState(draft?.date ?? todayISO());
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState(draft?.amount ? formatThousands(String(draft.amount)) : "");
  // Dari scan/suara: pakai tebakan kategori bila ada; bila tidak, user wajib memilih.
  const [category, setCategory] = useState(
    draft ? (draft.category ?? "") : categoriesFor(initialType)[0],
  );
  const [note, setNote] = useState(draft?.note ?? "");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const categories = categoriesFor(type);
  const income = type === "pemasukan";

  // Draf baru dari scan/suara: arahkan layar ke form.
  useEffect(() => {
    if (draft) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [draft]);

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

    const nominal = Number(onlyDigits(amount));
    if (!date) return setError("Tanggal wajib diisi.");
    if (!nominal || nominal <= 0) return setError("Nominal harus lebih dari 0.");
    if (!category) return setError("Pilih kategori dulu.");

    setSubmitting(true);
    const res = await addTransaction({ date, type, amount: nominal, category, note: note.trim() });
    setSubmitting(false);

    if (res.error) {
      setError(`Gagal menyimpan: ${res.error}`);
      return;
    }

    onSaved?.(`${income ? "Pemasukan" : "Pengeluaran"} ${formatRupiah(nominal)} (${category}) berhasil dicatat.`);
    // Reset sebagian: pertahankan tanggal, jenis & kategori agar input berikutnya cepat.
    setAmount("");
    setNote("");
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="scroll-mt-20 space-y-5">
      {draft && (
        <div className="rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900 ring-1 ring-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-100 dark:ring-indigo-500/20">
          {draft.source === "scan" ? (
            <>
              <p className="font-semibold">📷 Hasil scan nota</p>
              <p className="mt-0.5 text-indigo-700 dark:text-indigo-200">
                Periksa nominal & tanggal, lalu {draft.category ? "pastikan" : "pilih"} kategorinya.
              </p>
              {draft.candidates && draft.candidates.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-indigo-700/80 dark:text-indigo-200/80">Nominal lain yang terbaca:</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {draft.candidates.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAmount(formatThousands(String(c)))}
                        className="rounded-full bg-card px-2.5 py-1 text-xs font-semibold tabular-nums text-ink-2 ring-1 ring-indigo-200 transition active:scale-95 dark:ring-indigo-500/30"
                      >
                        {formatRupiah(c)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="font-semibold">🎤 “{draft.transcript}”</p>
              <p className="mt-0.5 text-indigo-700 dark:text-indigo-200">
                {draft.amount ? "Periksa hasilnya" : "Nominal belum terdengar — isi manual"}, lalu tekan Simpan.
              </p>
            </>
          )}
        </div>
      )}

      {/* Jenis transaksi */}
      <div role="radiogroup" aria-label="Jenis transaksi" className="grid grid-cols-2 gap-1 rounded-xl bg-subtle-2 p-1">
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
                  ? `bg-raised shadow-sm ${isIncome ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`
                  : "text-muted hover:text-ink-2"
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
            ? "bg-emerald-50/70 ring-emerald-100 focus-within:ring-emerald-400/60 dark:bg-emerald-500/10 dark:ring-emerald-500/20"
            : "bg-rose-50/70 ring-rose-100 focus-within:ring-rose-400/60 dark:bg-rose-500/10 dark:ring-rose-500/20"
        }`}
      >
        <label htmlFor="amount" className="text-xs font-semibold text-muted">
          Nominal
        </label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className={`text-lg font-bold ${income ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
            Rp
          </span>
          <input
            id="amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={amount}
            onChange={(e) => setAmount(formatThousands(e.target.value))}
            placeholder="0"
            className="w-full min-w-0 bg-transparent text-3xl font-bold tracking-tight tabular-nums text-ink outline-none placeholder:text-faint-2"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q.value}
              type="button"
              onClick={() => addQuick(q.value)}
              className="rounded-full bg-raised px-3 py-1.5 text-xs font-semibold text-ink-3 shadow-sm ring-1 ring-line transition hover:text-ink active:scale-95"
            >
              {q.label}
            </button>
          ))}
          {amount && (
            <button
              type="button"
              onClick={() => setAmount("")}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-faint hover:text-ink-3"
            >
              Hapus
            </button>
          )}
        </div>
      </div>

      {/* Kategori */}
      <fieldset
        className={`rounded-2xl transition ${!category ? "-m-2 bg-amber-50 p-2 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/25" : ""}`}
      >
        <legend className="text-sm font-semibold text-ink-2">
          Kategori {!category && <span className="font-medium text-amber-700 dark:text-amber-300">— pilih salah satu</span>}
        </legend>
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
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/15 dark:bg-indigo-500/15 dark:text-indigo-300"
                    : "border-line bg-card text-ink-3 hover:border-line-strong"
                }`}
              >
                <span className="text-xl leading-none" aria-hidden>
                  {meta(c).icon}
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
          <label htmlFor="date" className="text-sm font-semibold text-ink-2">
            Tanggal
          </label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`mt-1.5 ${inputClass}`} />
        </div>
        <div>
          <label htmlFor="note" className="text-sm font-semibold text-ink-2">
            Keterangan <span className="font-normal text-faint">(opsional)</span>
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
