"use client";

// Gerbang autentikasi: tampilkan panduan konfigurasi / layar login / isi aplikasi.

import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { isSupabaseConfigured } from "@/lib/supabase";
import { DEMO_MODE } from "@/lib/demo";
import { BrandMark } from "@/components/AppShell";
import { Notice, inputClass } from "@/components/ui";
import { ThemeIconButton } from "@/components/ThemeToggle";

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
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

function LoadingScreen() {
  return (
    <div className="grid min-h-screen place-items-center" role="status" aria-label="Memuat">
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-indigo-200 border-t-indigo-600 dark:border-indigo-500/25 dark:border-t-indigo-400" />
        <p className="text-sm font-medium text-faint">Memuat…</p>
      </div>
    </div>
  );
}

const FEATURES = [
  "Catat pemasukan & pengeluaran dalam hitungan detik",
  "Lihat ke mana uangmu pergi per kategori",
  "Ekspor rekap ke Excel / Google Sheets",
];

function Decorations() {
  return (
    <>
      <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-28 -left-10 h-64 w-64 rounded-full bg-violet-400/20" />
    </>
  );
}

function LoginScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setError("");
    setInfo("");
  };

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

  const signin = mode === "signin";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Panel merek (desktop) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Decorations />
        <div className="relative">
          <BrandMark light />
        </div>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Catat, pantau, dan kendalikan keuanganmu.
          </h2>
          <ul className="mt-8 space-y-4">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-3 text-indigo-50">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-xs" aria-hidden>
                  ✓
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-indigo-200">
          Data tersimpan aman dan hanya bisa diakses oleh akunmu sendiri.
        </p>
      </aside>

      {/* Form */}
      <div className="relative flex min-h-screen flex-col lg:justify-center">
        <div className="absolute right-6 top-6 hidden lg:block">
          <ThemeIconButton />
        </div>
        {/* Header HP */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 px-6 pb-20 pt-10 text-white lg:hidden">
          <Decorations />
          <div className="relative">
            <div className="flex items-center justify-between">
              <BrandMark light />
              <ThemeIconButton onGradient />
            </div>
            <h1 className="mt-8 text-[1.7rem] font-bold leading-tight tracking-tight">
              {signin ? "Selamat datang kembali 👋" : "Buat akun baru"}
            </h1>
            <p className="mt-1.5 text-sm text-indigo-100">
              {signin ? "Masuk untuk melihat keuanganmu." : "Mulai catat keuanganmu hari ini."}
            </p>
          </div>
        </div>

        <div className="relative -mt-12 flex-1 px-4 pb-10 lg:mt-0 lg:flex-none lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8 hidden lg:block">
              <h1 className="text-3xl font-bold tracking-tight text-ink">
                {signin ? "Selamat datang kembali 👋" : "Buat akun baru"}
              </h1>
              <p className="mt-2 text-muted">
                {signin ? "Masuk untuk melihat keuanganmu." : "Mulai catat keuanganmu hari ini."}
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-line/80 bg-card p-5 shadow-xl shadow-slate-900/5 sm:p-8"
            >
              <div role="tablist" aria-label="Pilih aksi" className="grid grid-cols-2 gap-1 rounded-xl bg-subtle-2 p-1">
                {(
                  [
                    ["signin", "Masuk"],
                    ["signup", "Daftar"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={mode === value}
                    onClick={() => switchMode(value)}
                    className={`rounded-lg py-2.5 text-sm font-semibold transition ${
                      mode === value ? "bg-raised text-ink shadow-sm" : "text-muted hover:text-ink-2"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <label htmlFor="email" className="mt-6 block text-sm font-semibold text-ink-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className={`mt-1.5 h-12 ${inputClass}`}
              />

              <label htmlFor="password" className="mt-4 block text-sm font-semibold text-ink-2">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={signin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="minimal 6 karakter"
                  className={`h-12 pr-20 ${inputClass}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted hover:bg-subtle-2 hover:text-ink-2"
                >
                  {showPassword ? "Sembunyi" : "Lihat"}
                </button>
              </div>

              {(error || info) && (
                <div className="mt-4">
                  {error && <Notice tone="error">{error}</Notice>}
                  {info && <Notice tone="success">{info}</Notice>}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="mt-6 h-12 w-full rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60"
              >
                {busy ? "Memproses…" : signin ? "Masuk" : "Daftar"}
              </button>

              <p className="mt-5 text-center text-sm text-muted">
                {signin ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode(signin ? "signup" : "signin")}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                >
                  {signin ? "Daftar di sini" : "Masuk di sini"}
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (!isSupabaseConfigured && !DEMO_MODE) return <ConfigNotice />;
  if (loading) return <LoadingScreen />;
  if (!user) return <LoginScreen />;
  return <>{children}</>;
}
