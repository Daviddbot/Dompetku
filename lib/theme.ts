"use client";

// Pilihan tema: terang, gelap, atau otomatis (ikut pengaturan HP/laptop).
// Disimpan di localStorage browser, jadi berlaku per perangkat.

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";

export type ThemeChoice = "light" | "dark" | "system";

const listeners = new Set<() => void>();

function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function systemPrefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  window.addEventListener("storage", callback); // perubahan dari tab lain
  return () => {
    listeners.delete(callback);
    media.removeEventListener("change", callback);
    window.removeEventListener("storage", callback);
  };
}

// Snapshot berupa string agar perbandingan useSyncExternalStore stabil.
const getSnapshot = () => `${readChoice()}:${systemPrefersDark() ? "dark" : "light"}`;
const getServerSnapshot = () => "system:light";

// Terapkan ke <html>: class "dark", color-scheme, dan warna bilah browser HP.
export function applyTheme(resolved: "light" | "dark") {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", resolved === "dark" ? "#111a2c" : "#ffffff");
}

export function useTheme() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [choice, system] = snapshot.split(":") as [ThemeChoice, "light" | "dark"];
  const resolved = choice === "system" ? system : choice;

  // Selaraskan <html> bila tema berubah (termasuk saat pengaturan sistem berganti).
  useEffect(() => {
    applyTheme(resolved);
  }, [resolved]);

  const setTheme = useCallback((next: ThemeChoice) => {
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // localStorage bisa diblokir (mode privat); tema tetap berlaku sampai reload.
    }
    applyTheme(next === "system" ? (systemPrefersDark() ? "dark" : "light") : next);
    listeners.forEach((l) => l());
  }, []);

  return { choice, resolved, setTheme };
}
