"use client";

// Hook generik untuk tabel Supabase milik user (kategori, utang, tabungan):
// memuat baris milik user yang login, lalu menyediakan tambah/ubah/hapus.
// RLS di database yang memastikan user hanya bisa menyentuh barisnya sendiri.
// Di mode demo (lokal), data disimpan di memori saja.

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { DEMO_MODE } from "@/lib/demo";

export type BaseRow = { id: string; user_id: string; created_at: string };

export type TableConfig<Row extends BaseRow, Item> = {
  table: string;
  fromRow: (row: Row) => Item;
  order: { column: keyof Row & string; ascending: boolean };
  demo: () => Row[];
};

type Values<Row> = Omit<Row, keyof BaseRow>;

export const MISSING_TABLE_HINT =
  "Tabel untuk fitur ini belum dibuat. Jalankan file supabase/fitur-tambahan.sql di Supabase → SQL Editor.";

const isMissingTable = (code?: string) => code === "PGRST205" || code === "42P01";

export function useUserTable<Row extends BaseRow, Item>(config: TableConfig<Row, Item>) {
  const { user } = useAuth();
  const { table, fromRow, order, demo } = config;

  const [rows, setRows] = useState<Row[]>(() => (DEMO_MODE ? demo() : []));
  const [loaded, setLoaded] = useState(DEMO_MODE);
  const [error, setError] = useState("");
  const [missingTable, setMissingTable] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (DEMO_MODE || !supabase || !user) return;
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order(order.column, { ascending: order.ascending });
      if (!active) return;
      if (error) {
        setMissingTable(isMissingTable(error.code));
        setError(isMissingTable(error.code) ? MISSING_TABLE_HINT : error.message);
      } else {
        setRows(data as Row[]);
        setError("");
        setMissingTable(false);
      }
      setLoaded(true);
    }
    load();
    return () => {
      active = false;
    };
  }, [user, table, order.column, order.ascending]);

  const place = useCallback(
    (prev: Row[], row: Row) => (order.ascending ? [...prev, row] : [row, ...prev]),
    [order.ascending],
  );

  const insert = useCallback(
    async (values: Values<Row>): Promise<{ error?: string }> => {
      if (DEMO_MODE) {
        const row = {
          ...values,
          id: `demo-${Date.now()}`,
          user_id: "demo-user",
          created_at: new Date().toISOString(),
        } as Row;
        setRows((prev) => place(prev, row));
        return {};
      }
      if (!supabase || !user) return { error: "Belum login." };
      const { data, error } = await supabase
        .from(table)
        .insert({ ...values, user_id: user.id })
        .select()
        .single();
      if (error) return { error: isMissingTable(error.code) ? MISSING_TABLE_HINT : error.message };
      setRows((prev) => place(prev, data as Row));
      return {};
    },
    [user, table, place],
  );

  const update = useCallback(
    async (id: string, values: Partial<Values<Row>>): Promise<{ error?: string }> => {
      if (DEMO_MODE) {
        setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...values } : r)));
        return {};
      }
      if (!supabase) return { error: "Belum login." };
      const { data, error } = await supabase
        .from(table)
        .update(values as Record<string, unknown>)
        .eq("id", id)
        .select()
        .single();
      if (error) return { error: error.message };
      setRows((prev) => prev.map((r) => (r.id === id ? (data as Row) : r)));
      return {};
    },
    [table],
  );

  const remove = useCallback(
    async (id: string): Promise<{ error?: string }> => {
      if (!DEMO_MODE) {
        if (!supabase) return { error: "Belum login." };
        const { error } = await supabase.from(table).delete().eq("id", id);
        if (error) return { error: error.message };
      }
      setRows((prev) => prev.filter((r) => r.id !== id));
      return {};
    },
    [table],
  );

  const items = useMemo(() => rows.map(fromRow), [rows, fromRow]);

  return { items, loaded, error, missingTable, insert, update, remove };
}
