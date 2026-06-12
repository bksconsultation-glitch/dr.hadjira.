import type { Metadata } from 'next';
import './globals.css';
import { LangProvider } from '@/lib/i18n';
import AppShell from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'Dr. Hadj Henni — Chirurgie et Proctolaser | CRM',
  description: 'نظام إدارة المرضى — عيادة الدكتورة هني هجرية',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-clinic-gray text-clinic-ink min-h-screen">
        <LangProvider>
          <AppShell>{children}</AppShell>
        </LangProvider>
      </body>
    </html>
  );
}
