// Daftar transaksi: tabel bila ruangnya lebar, daftar per tanggal bila sempit (HP).

import type { ReactNode } from "react";
import type { Transaction } from "@/lib/types";
import { CategoryAvatar } from "@/components/ui";
import { formatDate, formatDayLabel, formatRupiah } from "@/lib/format";

function TypeBadge({ type }: { type: Transaction["type"] }) {
  const income = type === "pemasukan";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        income ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300"
      }`}
    >
      {income ? "Pemasukan" : "Pengeluaran"}
    </span>
  );
}

function Amount({ t }: { t: Transaction }) {
  const income = t.type === "pemasukan";
  return (
    <span
      className={`whitespace-nowrap text-sm font-bold tabular-nums ${income ? "text-emerald-600 dark:text-emerald-400" : "text-ink"}`}
    >
      {income ? "+" : "−"}
      {formatRupiah(t.amount)}
    </span>
  );
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Hapus transaksi"
      title="Hapus"
      onClick={onClick}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-faint-2 transition hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 active:bg-rose-50 dark:active:bg-rose-500/15 active:text-rose-600 dark:active:text-rose-400"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden>
        <path d="M5 7h14M9 7V5h6v2M7 7l1 12h8l1-12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

// Kelompokkan baris (sudah urut tanggal terbaru) per tanggal.
function groupByDate(rows: Transaction[]) {
  const groups: { date: string; items: Transaction[]; net: number }[] = [];
  for (const t of rows) {
    const signed = t.type === "pemasukan" ? t.amount : -t.amount;
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) {
      last.items.push(t);
      last.net += signed;
    } else {
      groups.push({ date: t.date, items: [t], net: signed });
    }
  }
  return groups;
}

export function TransactionTable({
  rows,
  onDelete,
  emptyText = "Belum ada transaksi.",
  emptyAction,
}: {
  rows: Transaction[];
  onDelete?: (id: string) => void;
  emptyText?: string;
  emptyAction?: ReactNode;
}) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line-strong bg-card/60 px-6 py-12 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-subtle-2 text-2xl" aria-hidden>
          🧾
        </div>
        <p className="mt-3 text-sm font-medium text-muted">{emptyText}</p>
        {emptyAction && <div className="mt-4">{emptyAction}</div>}
      </div>
    );
  }

  // Minta konfirmasi dulu supaya transaksi tidak terhapus karena salah sentuh.
  const askDelete = (t: Transaction) => {
    if (!onDelete) return;
    const label = `${t.category} ${formatRupiah(t.amount)} (${formatDate(t.date)})`;
    if (window.confirm(`Hapus transaksi ${label}?`)) onDelete(t.id);
  };

  // Tata letak mengikuti lebar *wadah* (container query), bukan lebar layar:
  // di kolom sempit (mis. samping form) tetap tampil sebagai daftar.
  return (
    <div className="@container">
      {/* Wadah lebar: tabel */}
      <div className="hidden overflow-hidden rounded-2xl border border-line/80 bg-card @2xl:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line-soft bg-subtle/80 text-xs font-semibold uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3">Transaksi</th>
              <th className="px-5 py-3">Tanggal</th>
              <th className="px-5 py-3">Jenis</th>
              <th className="px-5 py-3 text-right">Nominal</th>
              {onDelete && (
                <th className="w-14 px-3 py-3">
                  <span className="sr-only">Aksi</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {rows.map((t) => (
              <tr key={t.id} className="transition hover:bg-subtle/70">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <CategoryAvatar category={t.category} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{t.category}</p>
                      <p className="max-w-[18rem] truncate text-xs text-muted">
                        {t.note || "Tanpa keterangan"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-ink-3">{formatDate(t.date)}</td>
                <td className="px-5 py-3">
                  <TypeBadge type={t.type} />
                </td>
                <td className="px-5 py-3 text-right">
                  <Amount t={t} />
                </td>
                {onDelete && (
                  <td className="px-3 py-3 text-right">
                    <DeleteButton onClick={() => askDelete(t)} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Wadah sempit / HP: daftar dikelompokkan per tanggal */}
      <div className="space-y-4 @2xl:hidden">
        {groupByDate(rows).map((g) => (
          <section key={g.date}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 px-1">
              <h3 className="text-xs font-semibold text-muted">{formatDayLabel(g.date)}</h3>
              <span
                className={`text-xs font-semibold tabular-nums ${g.net < 0 ? "text-faint" : "text-emerald-600 dark:text-emerald-400"}`}
              >
                {g.net < 0 ? "−" : "+"}
                {formatRupiah(Math.abs(g.net))}
              </span>
            </div>
            <ul className="divide-y divide-line-soft overflow-hidden rounded-2xl border border-line/80 bg-card">
              {g.items.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3 pl-3.5 pr-2">
                  <CategoryAvatar category={t.category} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{t.category}</p>
                    <p className="truncate text-xs text-muted">
                      {t.note || (t.type === "pemasukan" ? "Pemasukan" : "Pengeluaran")}
                    </p>
                  </div>
                  <Amount t={t} />
                  {onDelete ? <DeleteButton onClick={() => askDelete(t)} /> : <span className="w-1.5" />}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
