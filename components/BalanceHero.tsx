// Kartu utama berwarna: saldo besar + ringkasan pemasukan & pengeluaran.

import { formatRupiah } from "@/lib/format";

function Mini({
  label,
  value,
  count,
  kind,
}: {
  label: string;
  value: number;
  count: number;
  kind: "in" | "out";
}) {
  return (
    <div className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15 backdrop-blur-sm sm:p-4">
      <div className="flex items-center gap-2">
        <span
          className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${
            kind === "in" ? "bg-emerald-400/25 text-emerald-200" : "bg-rose-400/25 text-rose-200"
          }`}
          aria-hidden
        >
          {kind === "in" ? "↑" : "↓"}
        </span>
        <span className="text-xs font-medium text-indigo-100">{label}</span>
      </div>
      <p className="mt-2 text-[15px] font-bold tabular-nums sm:text-lg">{formatRupiah(value)}</p>
      <p className="text-[11px] text-indigo-200">{count} transaksi</p>
    </div>
  );
}

export function BalanceHero({
  income,
  expense,
  incomeCount,
  expenseCount,
  periodLabel,
  overall,
}: {
  income: number;
  expense: number;
  incomeCount: number;
  expenseCount: number;
  periodLabel: string;
  /** Saldo seluruh waktu, ditampilkan kecil bila kartu sedang menampilkan satu bulan. */
  overall?: number;
}) {
  const balance = income - expense;

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-5 text-white shadow-xl shadow-indigo-600/20 sm:p-7">
      {/* Hiasan lingkaran di latar */}
      <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-violet-400/20" />

      <div className="relative">
        <p className="text-sm font-medium text-indigo-100">
          Saldo <span className="text-indigo-200">· {periodLabel}</span>
        </p>
        <p
          className={`mt-1 text-[2rem] font-bold leading-tight tracking-tight tabular-nums sm:text-[2.6rem] ${
            balance < 0 ? "text-rose-100" : ""
          }`}
        >
          {formatRupiah(balance)}
        </p>
        <p className="mt-1 text-xs text-indigo-200">
          {balance < 0 ? "Pengeluaran melebihi pemasukan" : "Sisa dana pada periode ini"}
        </p>
        {overall !== undefined && (
          <p className="mt-3 inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-indigo-50 ring-1 ring-white/15">
            Saldo keseluruhan: <span className="ml-1 font-bold tabular-nums">{formatRupiah(overall)}</span>
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-xl">
          <Mini label="Pemasukan" value={income} count={incomeCount} kind="in" />
          <Mini label="Pengeluaran" value={expense} count={expenseCount} kind="out" />
        </div>
      </div>
    </section>
  );
}
