"use client";

// Target tabungan: buat tujuan (mis. HP baru), lalu setor sedikit demi sedikit.

import { useState, type FormEvent } from "react";
import { useUserTable, type BaseRow, type TableConfig } from "@/lib/useUserTable";
import { formatDate, formatRupiah, formatThousands, onlyDigits, todayISO } from "@/lib/format";
import {
  Card,
  EmojiPicker,
  MissingTableNotice,
  MoneyInput,
  Notice,
  PageHeader,
  PageSkeleton,
  Segmented,
  inputClass,
} from "@/components/ui";

type GoalRow = BaseRow & {
  name: string;
  icon: string;
  target_amount: number;
  saved_amount: number;
  deadline: string | null;
};

type Goal = { id: string; name: string; icon: string; target: number; saved: number; deadline: string | null };

const CONFIG: TableConfig<GoalRow, Goal> = {
  table: "savings_goals",
  fromRow: (r) => ({
    id: r.id,
    name: r.name,
    icon: r.icon,
    target: Number(r.target_amount),
    saved: Number(r.saved_amount),
    deadline: r.deadline,
  }),
  order: { column: "created_at", ascending: true },
  demo: () => [
    { id: "demo-g1", user_id: "demo-user", created_at: "2026-09-01T00:00:00Z", name: "Dana darurat", icon: "🛟", target_amount: 10000000, saved_amount: 3500000, deadline: "2027-06-30" },
    { id: "demo-g2", user_id: "demo-user", created_at: "2026-10-01T00:00:00Z", name: "HP baru", icon: "📱", target_amount: 4000000, saved_amount: 4000000, deadline: null },
  ],
};

const GOAL_EMOJIS = ["🎯", "🛟", "📱", "💻", "🏍️", "🚗", "🏠", "✈️", "🎓", "💍", "👶", "🎁", "🕋", "🏖️", "🎮", "💰"];

// Sisa bulan sampai tenggat (minimal 1).
function monthsUntil(deadline: string, today: string): number {
  const [y1, m1] = today.split("-").map(Number);
  const [y2, m2] = deadline.split("-").map(Number);
  return Math.max(1, (y2 - y1) * 12 + (m2 - m1));
}

function GoalCard({
  goal,
  onAdjust,
  onDelete,
}: {
  goal: Goal;
  onAdjust: (goal: Goal, delta: number) => Promise<{ error?: string }>;
  onDelete: (goal: Goal) => void;
}) {
  const [mode, setMode] = useState<"setor" | "ambil">("setor");
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");
  const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const remaining = Math.max(0, goal.target - goal.saved);
  const done = remaining === 0;
  const today = todayISO();
  const perMonth = goal.deadline && !done ? Math.ceil(remaining / monthsUntil(goal.deadline, today)) : 0;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const n = Number(onlyDigits(value));
    if (!n) return setErr("Isi nominal dulu.");
    if (mode === "ambil" && n > goal.saved) return setErr("Melebihi dana terkumpul.");
    const res = await onAdjust(goal, mode === "setor" ? n : -n);
    if (res.error) return setErr(res.error);
    setValue("");
    setOpen(false);
  };

  return (
    <div className="rounded-2xl border border-line/80 bg-card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-subtle-2 text-2xl" aria-hidden>
          {goal.icon}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate font-bold text-ink">{goal.name}</p>
            <p className="shrink-0 text-sm font-bold tabular-nums text-indigo-600 dark:text-indigo-400">{pct}%</p>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            <span className="font-semibold text-ink-2">{formatRupiah(goal.saved)}</span> dari {formatRupiah(goal.target)}
          </p>
        </div>
      </div>

      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full transition-all ${done ? "bg-emerald-500" : "bg-gradient-to-r from-indigo-500 to-violet-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-muted">
        {done ? (
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">🎉 Target tercapai!</span>
        ) : (
          <>
            Kurang {formatRupiah(remaining)}
            {goal.deadline && (
              <>
                {" "}· tenggat {formatDate(goal.deadline)} · ±{formatRupiah(perMonth)}/bulan
              </>
            )}
          </>
        )}
      </p>

      {open ? (
        <form onSubmit={submit} className="mt-4 space-y-3 border-t border-line-soft pt-4">
          <Segmented
            value={mode}
            onChange={setMode}
            label="Setor atau ambil"
            options={[
              { value: "setor", label: "Setor" },
              { value: "ambil", label: "Ambil" },
            ]}
          />
          <MoneyInput id={`g-${goal.id}`} value={value} onChange={setValue} />
          {err && <Notice tone="error">{err}</Notice>}
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">
              Simpan
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setErr("");
              }}
              className="flex-1 rounded-xl bg-subtle-2 px-4 py-2.5 text-sm font-semibold text-ink-2"
            >
              Batal
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex-1 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
          >
            + Setor / Ambil
          </button>
          <button
            type="button"
            onClick={() => onDelete(goal)}
            className="rounded-xl px-3 py-2.5 text-sm font-semibold text-faint transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            Hapus
          </button>
        </div>
      )}
    </div>
  );
}

export default function TabunganPage() {
  const { items, loaded, error, missingTable, insert, update, remove } = useUserTable(CONFIG);

  const [icon, setIcon] = useState("🎯");
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [initial, setInitial] = useState("");
  const [deadline, setDeadline] = useState("");
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const totalSaved = items.reduce((s, g) => s + g.saved, 0);
  const totalTarget = items.reduce((s, g) => s + g.target, 0);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    const t = Number(onlyDigits(target));
    const start = Number(onlyDigits(initial) || "0");
    if (!name.trim()) return setFormError("Nama target wajib diisi.");
    if (!t) return setFormError("Nominal target harus lebih dari 0.");
    setBusy(true);
    const res = await insert({
      name: name.trim().slice(0, 60),
      icon,
      target_amount: t,
      saved_amount: Math.min(start, t),
      deadline: deadline || null,
    });
    setBusy(false);
    if (res.error) return setFormError(res.error);
    setName("");
    setTarget("");
    setInitial("");
    setDeadline("");
  };

  const adjust = (goal: Goal, delta: number) =>
    update(goal.id, { saved_amount: Math.max(0, goal.saved + delta) });

  const askDelete = (goal: Goal) => {
    if (window.confirm(`Hapus target "${goal.name}"? Catatan setoran untuk target ini ikut terhapus.`)) remove(goal.id);
  };

  if (!loaded && !error) return <PageSkeleton />;

  return (
    <div className="space-y-6 sm:space-y-7">
      <PageHeader
        eyebrow="Tujuan"
        title="Target Tabungan"
        description="Tentukan tujuan, lalu setor sedikit demi sedikit sampai tercapai."
      />

      {missingTable ? <MissingTableNotice /> : error && <Notice tone="error">{error}</Notice>}

      {items.length > 0 && (
        <div className="rounded-2xl border border-line/80 bg-card p-4 sm:p-5">
          <p className="text-xs font-medium text-muted">Total terkumpul</p>
          <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">
            {formatRupiah(totalSaved)}{" "}
            <span className="text-sm font-medium text-muted">dari {formatRupiah(totalTarget)}</span>
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(340px,400px)_minmax(0,1fr)] lg:items-start">
        <Card title="Target baru">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-ink-2">Ikon</p>
              <div className="mt-2">
                <EmojiPicker value={icon} onChange={setIcon} options={GOAL_EMOJIS} />
              </div>
            </div>
            <div>
              <label htmlFor="g-name" className="text-sm font-semibold text-ink-2">
                Nama target
              </label>
              <input
                id="g-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="contoh: Dana darurat"
                className={`mt-1.5 ${inputClass}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="g-target" className="text-sm font-semibold text-ink-2">
                  Target
                </label>
                <div className="mt-1.5">
                  <MoneyInput id="g-target" value={target} onChange={setTarget} />
                </div>
              </div>
              <div>
                <label htmlFor="g-initial" className="text-sm font-semibold text-ink-2">
                  Sudah ada
                </label>
                <div className="mt-1.5">
                  <MoneyInput id="g-initial" value={initial} onChange={setInitial} />
                </div>
              </div>
            </div>
            <div>
              <label htmlFor="g-deadline" className="text-sm font-semibold text-ink-2">
                Tenggat <span className="font-normal text-faint">(opsional)</span>
              </label>
              <input
                id="g-deadline"
                type="date"
                min={todayISO()}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={`mt-1.5 ${inputClass}`}
              />
            </div>
            {target && deadline && (
              <p className="text-xs text-muted">
                Perlu menabung ±
                {formatRupiah(
                  Math.ceil(
                    Math.max(0, Number(onlyDigits(target)) - Number(onlyDigits(initial) || "0")) /
                      monthsUntil(deadline, todayISO()),
                  ),
                )}
                /bulan (target Rp {formatThousands(target)}).
              </p>
            )}
            {formError && <Notice tone="error">{formError}</Notice>}
            <button
              type="submit"
              disabled={busy || missingTable}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Menyimpan…" : "Buat target"}
            </button>
          </form>
        </Card>

        <section className="min-w-0">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong bg-card/60 px-6 py-12 text-center">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-subtle-2 text-2xl" aria-hidden>
                🎯
              </div>
              <p className="mt-3 text-sm font-medium text-muted">Belum ada target. Buat yang pertama lewat form.</p>
            </div>
          ) : (
            <div className="grid gap-4 2xl:grid-cols-2">
              {items.map((g) => (
                <GoalCard key={g.id} goal={g} onAdjust={adjust} onDelete={askDelete} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
