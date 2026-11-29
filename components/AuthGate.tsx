"use client";

// Gerbang autentikasi: tampilkan panduan konfigurasi / layar login / isi aplikasi.

import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { isSupabaseConfigured } from "@/lib/supabase";

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

function ConfigNotice() {
  return (
    <Centered>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm leading-6 text-amber-900">
        <h1 className="text-base font-bold">Supabase belum dikonfigurasi</h1>
        <p className="mt-2">
          Isi file <code className="rounded bg-amber-100 px-1">.env.local</code> di root project
          dengan nilai dari dashboard Supabase (Project Settings → API), lalu jalankan ulang
          <code className="rounded bg-amber-100 px-1"> npm run dev</code> (atau
          <code className="rounded bg-amber-100 px-1"> npm run build</code> untuk produksi):
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-amber-900/90 p-3 text-xs text-amber-50">
{`NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-key>`}
        </pre>
      </div>
    </Centered>
  );
}

function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (!email || !password) return setError("Email dan password wajib diisi.");
    if (password.length < 6) return setError("Password minimal 6 karakter.");

    setBusy(true);
    const res = mode === "signin" ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);

    if (res.error) setError(res.error);
    if (res.info) setInfo(res.info);
  };

  const inputClass =
    "mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

  return (
    <Centered>
      <div className="mb-7 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
            <path d="M3 7h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M16 12h2M3 7l11-3 2 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">DompetKu</h1>
        <p className="mt-1 text-sm text-slate-500">
          {mode === "signin" ? "Masuk untuk melihat keuanganmu" : "Buat akun baru"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label htmlFor="email" className="text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@email.com"
          className={inputClass}
        />

        <label htmlFor="password" className="mt-4 block text-sm font-medium text-slate-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="minimal 6 karakter"
          className={inputClass}
        />

        {error && (
          <p className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">{error}</p>
        )}
        {info && (
          <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">{info}</p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 h-11 w-full rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {busy ? "Memproses…" : mode === "signin" ? "Masuk" : "Daftar"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        {mode === "signin" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "signin" ? "signup" : "signin"));
            setError("");
            setInfo("");
          }}
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          {mode === "signin" ? "Daftar di sini" : "Masuk di sini"}
        </button>
      </p>
    </Centered>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (!isSupabaseConfigured) return <ConfigNotice />;
  if (loading) {
    return <p className="grid min-h-screen place-items-center text-sm text-slate-400">Memuat…</p>;
  }
  if (!user) return <LoginScreen />;
  return <>{children}</>;
}
