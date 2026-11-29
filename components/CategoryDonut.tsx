// Donut chart pengeluaran per kategori (tanpa library, pakai conic-gradient).

import { useCategories } from "@/context/CategoriesContext";
import { formatRupiah, formatRupiahCompact } from "@/lib/format";

type Slice = { label: string; value: number };

export function CategoryDonut({ data }: { data: Slice[] }) {
  const { meta } = useCategories();
  const categoryColor = (name: string) => meta(name).color;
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
    total > 0 ? `conic-gradient(${stops.join(", ")})` : "conic-gradient(var(--line) 0deg 360deg)";

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
      <div className="relative h-40 w-40 shrink-0 sm:h-44 sm:w-44">
        <div className="h-full w-full rounded-full" style={{ background: gradient }} />
        <div className="absolute inset-[17%] grid place-items-center rounded-full bg-card text-center shadow-[inset_0_2px_8px_rgba(15,23,42,0.06)]">
          <div>
            <p className="text-[11px] font-medium text-faint">Total keluar</p>
            <p className="mt-0.5 text-base font-bold tabular-nums text-ink">
              {formatRupiahCompact(total)}
            </p>
          </div>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-3">
        {slices.length === 0 && (
          <li className="text-center text-sm text-faint sm:text-left">
            Belum ada pengeluaran pada periode ini.
          </li>
        )}
        {slices.map((s) => {
          const pct = total ? Math.round((s.value / total) * 100) : 0;
          return (
            <li key={s.label} className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: categoryColor(s.label) }} />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-2">{s.label}</span>
              <span className="text-xs font-medium tabular-nums text-faint">{pct}%</span>
              <span className="shrink-0 text-right text-sm font-semibold tabular-nums text-ink">
                {formatRupiah(s.value)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
