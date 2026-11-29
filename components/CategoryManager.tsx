"use client";

// Tambah / hapus kategori buatan sendiri.

import { useEffect, useState, type FormEvent } from "react";
import { CATEGORY_EMOJIS, useCategories } from "@/context/CategoriesContext";
import type { TransactionType } from "@/lib/types";
import { Card, EmojiPicker, MissingTableNotice, Notice, Segmented, inputClass } from "@/components/ui";

export function CategoryManager() {
  const { custom, addCategory, removeCategory, missingTable, error } = useCategories();
  const [type, setType] = useState<TransactionType>("pengeluaran");
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(CATEGORY_EMOJIS[0]);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  // Dibuka lewat tautan /kategori#kelola: gulir ke bagian ini.
  useEffect(() => {
    if (window.location.hash === "#kelola") {
      document.getElementById("kelola")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    const res = await addCategory(name, type, icon);
    setBusy(false);
    if (res.error) return setFormError(res.error);
    setName("");
  };

  const askDelete = (id: string, label: string) => {
    if (window.confirm(`Hapus kategori "${label}"? Transaksi lama tetap tersimpan dengan nama kategori ini.`)) {
      removeCategory(id);
    }
  };

  return (
    <Card title="Kelola Kategori" subtitle="Tambahkan kategori sendiri selain kategori bawaan." className="scroll-mt-20">
      <div id="kelola" className="space-y-5">
        {missingTable ? <MissingTableNotice /> : error && <Notice tone="error">{error}</Notice>}

        {custom.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {custom.map((c) => (
              <li
                key={c.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle py-1 pl-2.5 pr-1 text-sm font-medium text-ink-2"
              >
                <span aria-hidden>{c.icon}</span>
                {c.name}
                <span className="text-[11px] text-faint">{c.type === "pemasukan" ? "masuk" : "keluar"}</span>
                <button
                  type="button"
                  aria-label={`Hapus kategori ${c.name}`}
                  onClick={() => askDelete(c.id, c.name)}
                  className="grid h-6 w-6 place-items-center rounded-full text-faint transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="sm:max-w-xs">
            <Segmented
              value={type}
              onChange={setType}
              label="Jenis kategori"
              options={[
                { value: "pengeluaran", label: "Pengeluaran" },
                { value: "pemasukan", label: "Pemasukan" },
              ]}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
            <div>
              <label htmlFor="c-name" className="text-sm font-semibold text-ink-2">
                Nama kategori
              </label>
              <div className="mt-1.5 flex gap-2">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-subtle-2 text-xl" aria-hidden>
                  {icon}
                </span>
                <input
                  id="c-name"
                  value={name}
                  maxLength={30}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="contoh: Kopi, Hewan peliharaan"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink-2">Ikon</p>
              <div className="mt-1.5">
                <EmojiPicker value={icon} onChange={setIcon} options={CATEGORY_EMOJIS} />
              </div>
            </div>
          </div>
          {formError && <Notice tone="error">{formError}</Notice>}
          <button
            type="submit"
            disabled={busy || missingTable}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
          >
            {busy ? "Menyimpan…" : "+ Tambah kategori"}
          </button>
        </form>
      </div>
    </Card>
  );
}
