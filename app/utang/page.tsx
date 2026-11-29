"use client";

// Catatan utang (kamu berutang) & piutang (orang berutang ke kamu).

import { useMemo, useState, type FormEvent } from "react";
import { useUserTable, type BaseRow, type TableConfig } from "@/lib/useUserTable";
import { formatDate, formatRupiah, onlyDigits, todayISO } from "@/lib/format";
import { Card, MissingTableNotice, MoneyInput, Notice, PageHeader, PageSkeleton, Segmented, inputClass } from "@/components/ui";

type Kind = "utang" | "piutang";

type DebtRow = BaseRow & {
  kind: Kind;
  person: string;
  amount: number;
  note: string;
  due_date: string | null;
  paid_at: string | null;
};

type Debt = {
  id: string;
  kind: Kind;
  person: string;
  amount: number;
  note: string;
  dueDate: string | null;
  paidAt: string | null;
};

const CONFIG: TableConfig<DebtRow, Debt> = {
  table: "debts",
  fromRow: (r) => ({
    id: r.id,
    kind: r.kind,
    person: r.person,
    amount: Number(r.amount),
    note: r.note ?? "",
    dueDate: r.due_date,
    paidAt: r.paid_at,
  }),
  order: { column: "created_at", ascending: false },
  demo: () => [
    { id: "demo-d1", user_id: "demo-user", created_at: "2026-11-20T00:00:00Z", kind: "piutang", person: "Budi", amount: 200000, note: "Pinjam buat bensin", due_date: "2026-12-05", paid_at: null },
    { id: "demo-d2", user_id: "demo-user", created_at: "2026-11-10T00:00:00Z", kind: "utang", person: "Kak Rina", amount: 500000, note: "Patungan kado", due_date: "2026-11-25", paid_at: null },
    { id: "demo-d3", user_id: "demo-user", created_at: "2026-10-01T00:00:00Z", kind: "piutang", person: "Andi", amount: 150000, note: "", due_date: null, paid_at: "2026-10-15T00:00:00Z" },
  ],
};

const KIND_OPTIONS: { value: Kind; label: string }[] = [
  { value: "piutang", label: "Orang berutang ke saya" },
  { value: "utang", label: "Saya berutang" },
];

type Filter = "open" | "paid" | "all";

export default function UtangPage() {
  const { items, loaded, error, missingTable, insert, update, remove } = useUserTable(CONFIG);

  const [kind, setKind] = useState<Kind>("piutang");
  const [person, setPerson] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<Filter>("open");

  const today = todayISO();
  const totals = useMemo(() => {
    let utang = 0;
    let piutang = 0;
    for (const d of items) {
      if (d.paidAt) continue;
      if (d.kind === "utang") utang += d.amount;
      else piutang += d.amount;
    }
    return { utang, piutang };
  }, [items]);

  const shown = items.filter((d) => (filter === "all" ? true : filter === "paid" ? !!d.paidAt : !d.paidAt));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    const nominal = Number(onlyDigits(amount));
    if (!person.trim()) return setFormError("Nama orang wajib diisi.");
    if (!nominal) return setFormError("Nominal harus lebih dari 0.");
    setBusy(true);
    const res = await insert({
      kind,
      person: person.trim().slice(0, 60),
      amount: nominal,
      note: note.trim(),
      due_date: dueDate || null,
      paid_at: null,
    });
    setBusy(false);
    if (res.error) return setFormError(res.error);
    setPerson("");
    setAmount("");
    setDueDate("");
    setNote("");
  };

  const togglePaid = (d: Debt) => update(d.id, { paid_at: d.paidAt ? null : new Date().toISOString() });

  const askDelete = (d: Debt) => {
    if (window.confirm(`Hapus catatan ${d.kind} ${d.person} ${formatRupiah(d.amount)}?`)) remove(d.id);
  };

  if (!loaded && !error) return <PageSkeleton />;

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Catatan"
        title="Utang & Piutang"
        description="Catat pinjam-meminjam, lalu tandai lunas bila sudah dibayar."
      />

      {missingTable ? <MissingTableNotice /> : error && <Notice tone="error">{error}</Notice>}

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-line/80 bg-card p-4">
          <p className="text-xs font-medium text-muted">Orang berutang ke saya</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-2xl">
            {formatRupiah(totals.piutang)}
          </p>
        </div>
        <div className="rounded-2xl border border-line/80 bg-card p-4">
          <p className="text-xs font-medium text-muted">Saya berutang</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-rose-600 dark:text-rose-400 sm:text-2xl">
            {formatRupiah(totals.utang)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(340px,400px)_minmax(0,1fr)] lg:items-start">
        <Card title="Catat baru">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Segmented value={kind} onChange={setKind} options={KIND_OPTIONS} label="Jenis catatan" />
            <div>
              <label htmlFor="d-person" className="text-sm font-semibold text-ink-2">
                {kind === "piutang" ? "Siapa yang berutang?" : "Berutang ke siapa?"}
              </label>
              <input
                id="d-person"
                value={person}
                onChange={(e) => setPerson(e.target.value)}
                placeholder="contoh: Budi"
                className={`mt-1.5 ${inputClass}`}
              />
            </div>
            <div>
              <label htmlFor="d-amount" className="text-sm font-semibold text-ink-2">
                Nominal
              </label>
              <div className="mt-1.5">
                <MoneyInput id="d-amount" value={amount} onChange={setAmount} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <label htmlFor="d-due" className="text-sm font-semibold text-ink-2">
                  Jatuh tempo <span className="font-normal text-faint">(opsional)</span>
                </label>
                <input id="d-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={`mt-1.5 ${inputClass}`} />
              </div>
              <div>
                <label htmlFor="d-note" className="text-sm font-semibold text-ink-2">
                  Catatan
                </label>
                <input
                  id="d-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="opsional"
                  className={`mt-1.5 ${inputClass}`}
                />
              </div>
            </div>
            {formError && <Notice tone="error">{formError}</Notice>}
            <button
              type="submit"
              disabled={busy || missingTable}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Menyimpan…" : "Simpan"}
            </button>
          </form>
        </Card>

        <section className="min-w-0 space-y-3">
          <div className="sm:max-w-sm">
            <Segmented
              value={filter}
              onChange={setFilter}
              label="Saring catatan"
              options={[
                { value: "open", label: "Belum lunas" },
                { value: "paid", label: "Lunas" },
                { value: "all", label: "Semua" },
              ]}
            />
          </div>

          {shown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong bg-card/60 px-6 py-12 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-subtle-2 text-2xl" aria-hidden>
                🤝
              </div>
              <p className="mt-3 text-sm font-medium text-muted">
                {filter === "paid" ? "Belum ada catatan yang lunas." : "Tidak ada utang/piutang yang belum lunas."}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line-soft overflow-hidden rounded-2xl border border-line/80 bg-card">
              {shown.map((d) => {
                const overdue = !d.paidAt && d.dueDate && d.dueDate < today;
                const isPiutang = d.kind === "piutang";
                return (
                  <li key={d.id} className="flex items-start gap-3 p-4">
                    <span
                      aria-hidden
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        isPiutang
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                      }`}
                    >
                      {d.person[0]?.toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className={`truncate font-semibold ${d.paidAt ? "text-muted line-through" : "text-ink"}`}>{d.person}</p>
                        <p
                          className={`shrink-0 text-sm font-bold tabular-nums ${
                            d.paidAt ? "text-faint" : isPiutang ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {formatRupiah(d.amount)}
                        </p>
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {isPiutang ? "Berutang ke saya" : "Saya berutang"}
                        {d.note && ` · ${d.note}`}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {d.paidAt ? (
                          <span className="rounded-full bg-subtle-2 px-2 py-0.5 text-[11px] font-semibold text-muted">
                            ✓ Lunas {formatDate(d.paidAt.slice(0, 10))}
                          </span>
                        ) : (
                          d.dueDate && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                overdue
                                  ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                  : "bg-subtle-2 text-ink-3"
                              }`}
                            >
                              {overdue ? "Lewat jatuh tempo · " : "Jatuh tempo "}
                              {formatDate(d.dueDate)}
                            </span>
                          )
                        )}
                        <span className="ml-auto flex gap-1">
                          <button
                            type="button"
                            onClick={() => togglePaid(d)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                          >
                            {d.paidAt ? "Batalkan lunas" : "Tandai lunas"}
                          </button>
                          <button
                            type="button"
                            onClick={() => askDelete(d)}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-faint transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                          >
                            Hapus
                          </button>
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
