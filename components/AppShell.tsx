'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Kanban,
  BarChart3,
  Megaphone,
  Stethoscope,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';

const NAV_ITEMS = [
  { href: '/dashboard', key: 'nav_dashboard', icon: LayoutDashboard },
  { href: '/patients', key: 'nav_patients', icon: Users },
  { href: '/calendar', key: 'nav_calendar', icon: CalendarDays },
  { href: '/pipeline', key: 'nav_pipeline', icon: Kanban },
  { href: '/reports', key: 'nav_reports', icon: BarChart3 },
  { href: '/audience', key: 'nav_audience', icon: Megaphone },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { lang, setLang, t } = useLang();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-clinic-gray-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-clinic-blue flex items-center justify-center shrink-0">
              <Stethoscope size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black text-clinic-ink leading-tight">
                {t('clinic_name')}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 leading-tight">
                {t('clinic_subtitle')}
              </p>
            </div>
          </div>

          {/* Language switcher */}
          <div className="flex items-center bg-clinic-gray rounded-full p-1 shrink-0">
            <button
              onClick={() => setLang('ar')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                lang === 'ar' ? 'bg-clinic-blue text-white' : 'text-slate-500'
              }`}
            >
              عربي
            </button>
            <button
              onClick={() => setLang('fr')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                lang === 'fr' ? 'bg-clinic-blue text-white' : 'text-slate-500'
              }`}
            >
              FR
            </button>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex max-w-7xl mx-auto px-4 gap-1 pb-2">
          {NAV_ITEMS.map((item) => {
            const active = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
                  active
                    ? 'bg-clinic-blue text-white'
                    : 'text-slate-500 hover:bg-clinic-blue-light'
                }`}
              >
                <Icon size={16} />
                {t(item.key)}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 pb-24 md:pb-8">{children}</main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-clinic-gray-border z-30">
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const active = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-bold transition-colors ${
                  active ? 'text-clinic-blue' : 'text-slate-400'
                }`}
              >
                <Icon size={20} />
                <span className="leading-tight text-center px-0.5">{t(item.key)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
