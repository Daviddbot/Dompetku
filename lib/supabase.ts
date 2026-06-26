// Klien Supabase untuk sisi browser.
// Nilai URL & anon key diambil dari .env.local (lihat .env.local di root project).

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// True bila kedua env sudah diisi (bukan kosong).
export const isSupabaseConfigured = Boolean(url && anonKey);

// Bila belum dikonfigurasi, biarkan null agar UI bisa menampilkan panduan
// alih-alih error saat build / load pertama.
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string)
  : null;
