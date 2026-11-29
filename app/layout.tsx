import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { AuthGate } from "@/components/AuthGate";
import { FinanceProvider } from "@/context/FinanceContext";
import { AppShell } from "@/components/AppShell";

// Font diunduh saat build lalu ikut di folder out/, jadi tidak memanggil
// Google Fonts dari browser pengunjung.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DompetKu – Keuangan Pribadi",
  description:
    "Catat dan pantau pemasukan serta pengeluaran harian, lalu ekspor ke spreadsheet (Excel / Google Sheets).",
  applicationName: "DompetKu",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Konten boleh memakai area di balik notch; jaraknya diatur lewat pb-safe.
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AuthProvider>
          <AuthGate>
            <FinanceProvider>
              <AppShell>{children}</AppShell>
            </FinanceProvider>
          </AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
