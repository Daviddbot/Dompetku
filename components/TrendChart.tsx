// Grafik batang pemasukan vs pengeluaran per bulan (tanpa library).

import { formatMonthLabel, formatRupiah, formatRupiahCompact } from "@/lib/format";

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export type TrendPoint = { month: string; income: number; expense: number };

function Legend({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

export function TrendChart({ data, currentMonth }: { data: TrendPoint[]; currentMonth: string }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));
  const withData = data.filter((d) => d.income > 0 || d.expense > 0);
  const avgExpense = withData.length
    ? Math.round(withData.reduce((s, d) => s + d.expense, 0) / withData.length)
    : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <div className="flex items-center gap-4">
          <Legend dot="bg-emerald-500" label="Pemasukan" />
          <Legend dot="bg-rose-500" label="Pengeluaran" />
        </div>
        {avgExpense > 0 && (
          <span>
            Rata-rata keluar <span className="font-semibold text-ink-2">{formatRupiahCompact(avgExpense)}</span>/bulan
          </span>
        )}
      </div>

      <div className="mt-5 flex h-48 items-stretch gap-1.5 sm:gap-4">
        {data.map((d) => {
          const month = Number(d.month.split("-")[1]);
          const isCurrent = d.month === currentMonth;
          return (
            <div
              key={d.month}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
              title={`${formatMonthLabel(d.month)} — Masuk ${formatRupiah(d.income)} · Keluar ${formatRupiah(d.expense)}`}
            >
              <div
                className={`flex w-full flex-1 items-end justify-center gap-1 rounded-xl px-1 pb-0 pt-2 ${
                  isCurrent ? "bg-indigo-500/[0.06] dark:bg-indigo-400/[0.08]" : ""
                }`}
              >
                <div
                  className="w-1/2 max-w-[18px] rounded-t-md bg-emerald-500 transition-all"
                  style={{ height: `${(d.income / max) * 100}%`, minHeight: d.income > 0 ? 3 : 0 }}
                />
                <div
                  className="w-1/2 max-w-[18px] rounded-t-md bg-rose-500 transition-all"
                  style={{ height: `${(d.expense / max) * 100}%`, minHeight: d.expense > 0 ? 3 : 0 }}
                />
              </div>
              <span className={`text-[11px] font-semibold ${isCurrent ? "text-indigo-600 dark:text-indigo-400" : "text-faint"}`}>
                {SHORT_MONTHS[month - 1]}
              </span>
            </div>
          );
        })}
      </div>

      {withData.length === 0 && (
        <p className="mt-3 text-center text-sm text-faint">Belum ada transaksi dalam 6 bulan terakhir.</p>
      )}
    </div>
  );
}
