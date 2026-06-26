import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { AuthGate } from "@/components/AuthGate";
import { FinanceProvider } from "@/context/FinanceContext";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Dashboard Keuangan Pribadi",
  description:
    "Catat dan pantau pemasukan serta pengeluaran harian, lalu ekspor ke spreadsheet (Excel / Google Sheets).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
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
