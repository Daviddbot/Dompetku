// Dipisah dari lib/theme.ts (yang "use client") agar bisa dipakai di
// app/layout.tsx (server component) sebagai teks biasa.

export const THEME_STORAGE_KEY = "dompetku-theme";

// Skrip kecil yang dijalankan sebelum halaman tampil, supaya tidak ada
// "kedipan" putih saat membuka aplikasi dalam mode gelap.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
