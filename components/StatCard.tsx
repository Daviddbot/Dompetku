// Kartu ringkasan angka (pemasukan / pengeluaran / saldo).

import { formatRupiah } from "@/lib/format";

type Tone = "income" | "expense" | "balance";

const TONES: Record<Tone, { chip: string; icon: string; accent: string }> = {
  income: { chip: "bg-emerald-50 text-emerald-600", icon: "↑", accent: "text-emerald-600" },
  expense: { chip: "bg-rose-50 text-rose-600", icon: "↓", accent: "text-rose-600" },
  balance: { chip: "bg-indigo-50 text-indigo-600", icon: "=", accent: "text-indigo-600" },
};

export function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: number;
  hint?: string;
  tone: Tone;
}) {
  const t = TONES[tone];
  const negative = tone === "balance" && value < 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-full text-lg font-bold ${t.chip}`}>
          {t.icon}
        </span>
      </div>
      <p
        className={`mt-3 text-2xl font-bold tracking-tight sm:text-[1.7rem] ${
          negative ? "text-rose-600" : "text-slate-900"
        }`}
      >
        {formatRupiah(value)}
      </p>
      {hint && <p className="mt-1 text-xs font-medium text-slate-400">{hint}</p>}
    </div>
  );
}
