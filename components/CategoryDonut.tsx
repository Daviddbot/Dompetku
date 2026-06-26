// Donut chart pengeluaran per kategori (tanpa library, pakai conic-gradient).

import { categoryColor } from "@/lib/types";
import { formatRupiah } from "@/lib/format";

type Slice = { label: string; value: number };

export function CategoryDonut({ data }: { data: Slice[] }) {
  const slices = data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const total = slices.reduce((sum, d) => sum + d.value, 0);

  let acc = 0;
  const stops = slices.map((s) => {
    const start = (acc / total) * 360;
    acc += s.value;
    const end = (acc / total) * 360;
    return `${categoryColor(s.label)} ${start}deg ${end}deg`;
  });

  const gradient =
    total > 0 ? `conic-gradient(${stops.join(", ")})` : "conic-gradient(#e2e8f0 0deg 360deg)";

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
      <div className="relative h-44 w-44 shrink-0">
        <div className="h-full w-full rounded-full" style={{ background: gradient }} />
        <div className="absolute inset-[20%] grid place-items-center rounded-full bg-white text-center shadow-inner">
          <div>
            <p className="text-xs text-slate-400">Total keluar</p>
            <p className="px-1 text-sm font-bold text-slate-800">{formatRupiah(total)}</p>
          </div>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {slices.length === 0 && (
          <li className="text-sm text-slate-400">Belum ada pengeluaran pada periode ini.</li>
        )}
        {slices.map((s) => {
          const pct = total ? Math.round((s.value / total) * 100) : 0;
          return (
            <li key={s.label} className="flex items-center gap-3">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ background: categoryColor(s.label) }}
              />
              <span className="flex-1 truncate text-sm font-medium text-slate-700">{s.label}</span>
              <span className="w-9 text-right text-sm text-slate-400">{pct}%</span>
              <span className="w-28 text-right text-sm font-semibold text-slate-800">
                {formatRupiah(s.value)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
