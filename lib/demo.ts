// Mode demo khusus pengembangan lokal: aplikasi tampil dengan data contoh
// tanpa login ke Supabase, supaya tampilan bisa dicek dengan cepat.
//
// Aktif hanya bila NEXT_PUBLIC_DEMO=1 *dan* bukan build produksi, jadi tidak
// pernah ikut ke hasil `npm run build` (dompet.shop).
//
// Cara pakai: buat file .env.development.local berisi NEXT_PUBLIC_DEMO=1,
// lalu jalankan `npm run dev`.

import type { User } from "@supabase/supabase-js";

export const DEMO_MODE =
  process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEMO === "1";

export const DEMO_USER = {
  id: "demo-user",
  email: "demo@dompetku.local",
  app_metadata: {},
  user_metadata: {},
  aud: "authenticated",
  created_at: "2026-01-01T00:00:00.000Z",
} as User;
