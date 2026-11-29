"use client";

// Menyimpan status login (session Supabase) dan menyediakan aksi auth.

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { DEMO_MODE, DEMO_USER } from "@/lib/demo";

type AuthResult = { error?: string; info?: string };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(DEMO_MODE ? DEMO_USER : null);
  // Hanya perlu menunggu bila ada session Supabase yang harus dibaca.
  const [loading, setLoading] = useState(!DEMO_MODE && supabase !== null);

  useEffect(() => {
    if (DEMO_MODE || !supabase) return;

    // Ambil session yang tersimpan (Supabase menyimpan token di localStorage,
    // lalu sinkron via server — jadi tetap login walau refresh / ganti tab).
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    // Pantau perubahan (login / logout / refresh token).
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signIn: async (email, password) => {
        if (DEMO_MODE) {
          setUser(DEMO_USER);
          return {};
        }
        if (!supabase) return { error: "Supabase belum dikonfigurasi." };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return error ? { error: error.message } : {};
      },
      signUp: async (email, password) => {
        if (!supabase) return { error: "Supabase belum dikonfigurasi." };
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          // Link konfirmasi di email kembali ke domain yang sedang dipakai
          // (localhost saat dev, domain asli saat produksi). Alamat ini harus
          // terdaftar di Supabase → Authentication → URL Configuration.
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) return { error: error.message };
        // Bila konfirmasi email aktif, user belum punya session.
        if (data.user && !data.session) {
          return { info: "Akun dibuat. Cek email Anda untuk konfirmasi sebelum login." };
        }
        return { info: "Akun berhasil dibuat." };
      },
      signOut: async () => {
        if (DEMO_MODE) {
          setUser(null);
          return;
        }
        if (supabase) await supabase.auth.signOut();
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return ctx;
}
