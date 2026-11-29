// Klien Supabase untuk sisi browser.
// Nilai URL & anon key diambil dari .env.local (lihat .env.local di root project).

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

// True bila URL berupa alamat http/https yang valid dan key sudah diisi.
// Nilai contoh seperti "ISI_PROJECT_URL_DI_SINI" dianggap belum dikonfigurasi,
// supaya build tidak crash di createClient().
export const isSupabaseConfigured =
  isHttpUrl(url) && anonKey.length > 0 && !anonKey.startsWith("ISI_");

// Bila belum dikonfigurasi, biarkan null agar UI bisa menampilkan panduan
// alih-alih error saat build / load pertama.
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;
