// Tabel transaksi: tampil sebagai tabel di desktop, kartu di mobile.

import type { Transaction } from "@/lib/types";
import { categoryColor } from "@/lib/types";
import { formatDate, formatRupiah } from "@/lib/format";

function TypeBadge({ type }: { type: Transaction["type"] }) {
  const income = type === "pemasukan";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        income ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
      }`}
    >
      {income ? "Pemasukan" : "Pengeluaran"}
    </span>
  );
}

function CategoryTag({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: categoryColor(category) }} />
      {category}
    </span>
  );
}

function Amount({ t }: { t: Transaction }) {
  const income = t.type === "pemasukan";
  return (
    <span className={`font-semibold tabular-nums ${income ? "text-emerald-600" : "text-rose-600"}`}>
      {income ? "+" : "−"} {formatRupiah(t.amount)}
    </span>
  );
}

function DeleteButton({ id, onDelete }: { id: string; onDelete: (id: string) => void }) {
  return (
    <button
      type="button"
      aria-label="Hapus transaksi"
      onClick={() => onDelete(id)}
      className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
        <path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function TransactionTable({
  rows,
  onDelete,
  emptyText = "Belum ada transaksi.",
}: {
  rows: Transaction[];
  onDelete?: (id: string) => void;
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center text-sm text-slate-400">
        {emptyText}
      </div>
    );
  }

  return (
    <>
      {/* Desktop: tabel */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3 font-semibold">Tanggal</th>
              <th className="px-5 py-3 font-semibold">Jenis</th>
              <th className="px-5 py-3 font-semibold">Kategori</th>
              <th className="px-5 py-3 font-semibold">Keterangan</th>
              <th className="px-5 py-3 text-right font-semibold">Nominal</th>
              {onDelete && <th className="px-3 py-3" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(t.date)}</td>
                <td className="px-5 py-3">
                  <TypeBadge type={t.type} />
                </td>
                <td className="px-5 py-3">
                  <CategoryTag category={t.category} />
                </td>
                <td className="max-w-xs truncate px-5 py-3 text-slate-600">{t.note || "-"}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">
                  <Amount t={t} />
                </td>
                {onDelete && (
                  <td className="px-3 py-3 text-right">
                    <DeleteButton id={t.id} onDelete={onDelete} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: kartu */}
      <ul className="space-y-3 md:hidden">
        {rows.map((t) => (
          <li key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <CategoryTag category={t.category} />
                </div>
                <p className="mt-1 truncate text-sm text-slate-500">{t.note || "-"}</p>
                <p className="mt-1 text-xs text-slate-400">{formatDate(t.date)}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Amount t={t} />
                <TypeBadge type={t.type} />
              </div>
            </div>
            {onDelete && (
              <div className="mt-2 flex justify-end border-t border-slate-100 pt-2">
                <button
                  type="button"
                  onClick={() => onDelete(t.id)}
                  className="text-xs font-semibold text-rose-500"
                >
                  Hapus
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
