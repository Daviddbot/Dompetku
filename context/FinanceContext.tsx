"use client";

// Sumber data transaksi — kini disimpan di Supabase (cloud), per user yang login.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Transaction } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import { DEMO_MODE } from "@/lib/demo";
import { sampleTransactions } from "@/lib/sample-data";

type NewTransaction = Omit<Transaction, "id" | "createdAt">;

// Bentuk baris di tabel Supabase (snake_case).
type Row = {
  id: string;
  user_id: string;
  date: string;
  type: Transaction["type"];
  amount: number;
  category: string;
  note: string | null;
  created_at: string;
};

type FinanceContextValue = {
  transactions: Transaction[];
  loaded: boolean;
  error: string;
  addTransaction: (data: NewTransaction) => Promise<{ error?: string }>;
  deleteTransaction: (id: string) => Promise<void>;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

const mapRow = (r: Row): Transaction => ({
  id: r.id,
  date: r.date,
  type: r.type,
  amount: Number(r.amount),
  category: r.category,
  note: r.note ?? "",
  createdAt: new Date(r.created_at).getTime(),
});

const sortByDate = (list: Transaction[]): Transaction[] =>
  [...list].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });

export function FinanceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    DEMO_MODE ? sortByDate(sampleTransactions()) : [],
  );
  const [loaded, setLoaded] = useState(DEMO_MODE);
  const [error, setError] = useState("");

  // Ambil semua transaksi milik user saat login / berubah.
  useEffect(() => {
    let active = true;

    async function load() {
      if (DEMO_MODE || !supabase || !user) return;
      setLoaded(false);
      setError("");

      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });

      if (!active) return;
      if (error) {
        setError(error.message);
      } else {
        setTransactions((data as Row[]).map(mapRow));
      }
      setLoaded(true);
    }

    load();
    return () => {
      active = false;
    };
  }, [user]);

  const addTransaction = useCallback(
    async (data: NewTransaction) => {
      if (DEMO_MODE) {
        const demo: Transaction = { ...data, id: `demo-${Date.now()}`, createdAt: Date.now() };
        setTransactions((prev) => sortByDate([demo, ...prev]));
        return {};
      }
      if (!supabase || !user) return { error: "Belum login." };

      const { data: inserted, error } = await supabase
        .from("transactions")
        .insert({
          user_id: user.id,
          date: data.date,
          type: data.type,
          amount: data.amount,
          category: data.category,
          note: data.note,
        })
        .select()
        .single();

      if (error) return { error: error.message };

      setTransactions((prev) => sortByDate([mapRow(inserted as Row), ...prev]));
      return {};
    },
    [user],
  );

  const deleteTransaction = useCallback(async (id: string) => {
    if (DEMO_MODE) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      return;
    }
    if (!supabase) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (!error) {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
    }
  }, []);

  const value = useMemo<FinanceContextValue>(
    () => ({ transactions, loaded, error, addTransaction, deleteTransaction }),
    [transactions, loaded, error, addTransaction, deleteTransaction],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance harus dipakai di dalam <FinanceProvider>");
  }
  return ctx;
}
