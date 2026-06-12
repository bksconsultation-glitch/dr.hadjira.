'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  format,
  addDays,
  addWeeks,
  addMonths,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfWeek as startOfCalWeek,
  endOfWeek as endOfCalWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  parseISO,
} from 'date-fns';
import { useLang } from '@/lib/i18n';
import { usePatients } from '@/lib/usePatients';
import StatusBadge from '@/components/StatusBadge';
import type { Patient } from '@/types';

type ViewMode = 'day' | 'week' | 'month';

export default function CalendarPage() {
  const { t, lang } = useLang();
  const { patients, loading } = usePatients();
  const [view, setView] = useState<ViewMode>('day');
  const [cursor, setCursor] = useState(new Date());

  const apptsByDate = useMemo(() => {
    const map: Record<string, Patient[]> = {};
    patients.forEach((p) => {
      if (!p.appointment_date) return;
      if (!map[p.appointment_date]) map[p.appointment_date] = [];
      map[p.appointment_date].push(p);
    });
    Object.values(map).forEach((list) =>
      list.sort((a, b) => (a.appointment_time ?? '').localeCompare(b.appointment_time ?? ''))
    );
    return map;
  }, [patients]);

  const navigate = (dir: 1 | -1) => {
    if (view === 'day') setCursor((c) => addDays(c, dir));
    if (view === 'week') setCursor((c) => addWeeks(c, dir));
    if (view === 'month') setCursor((c) => addMonths(c, dir));
  };

  const locale = lang === 'ar' ? 'ar-DZ' : 'fr-FR';

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-bold">...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-clinic-ink">{t('nav_calendar')}</h1>
        <div className="flex bg-white rounded-full p-1 border border-clinic-gray-border">
          {(['day', 'week', 'month'] as ViewMode[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                view === v ? 'bg-clinic-blue text-white' : 'text-slate-500'
              }`}
            >
              {t(v)}
            </button>
          ))}
        </div>
      </div>

      {/* Date navigator */}
      <div className="flex items-center justify-between bg-white rounded-xl p-2 border border-clinic-gray-border">
        <button onClick={() => navigate(-1)} className="p-2 text-slate-400 hover:text-clinic-blue">
          <ChevronRight size={20} className={lang === 'ar' ? '' : 'rotate-180'} />
        </button>
        <span className="font-bold text-sm text-clinic-ink">{cursorLabel(cursor, view, locale)}</span>
        <button onClick={() => navigate(1)} className="p-2 text-slate-400 hover:text-clinic-blue">
          <ChevronLeft size={20} className={lang === 'ar' ? '' : 'rotate-180'} />
        </button>
      </div>

      {view === 'day' && <DayView date={cursor} appts={apptsByDate[format(cursor, 'yyyy-MM-dd')] ?? []} t={t} lang={lang} />}
      {view === 'week' && <WeekView date={cursor} apptsByDate={apptsByDate} t={t} lang={lang} />}
      {view === 'month' && <MonthView date={cursor} apptsByDate={apptsByDate} setView={setView} setCursor={setCursor} lang={lang} />}
    </div>
  );
}

function cursorLabel(date: Date, view: ViewMode, locale: string) {
  if (view === 'day') return date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  if (view === 'week') {
    const start = startOfWeek(date, { weekStartsOn: 6 });
    const end = endOfWeek(date, { weekStartsOn: 6 });
    return `${start.toLocaleDateString(locale, { day: 'numeric', month: 'short' })} - ${end.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
}

function DayView({ date, appts, t, lang }: { date: Date; appts: Patient[]; t: (k: string) => string; lang: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-clinic-gray-border">
      {appts.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-10">{t('no_appointments')}</p>
      ) : (
        <div className="space-y-2">
          {appts.map((p) => (
            <AppointmentRow key={p.id} patient={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function WeekView({
  date,
  apptsByDate,
  t,
  lang,
}: {
  date: Date;
  apptsByDate: Record<string, Patient[]>;
  t: (k: string) => string;
  lang: string;
}) {
  const start = startOfWeek(date, { weekStartsOn: 6 }); // Saturday start for Algeria
  const days = eachDayOfInterval({ start, end: addDays(start, 6) });
  const locale = lang === 'ar' ? 'ar-DZ' : 'fr-FR';

  return (
    <div className="space-y-2">
      {days.map((d) => {
        const key = format(d, 'yyyy-MM-dd');
        const appts = apptsByDate[key] ?? [];
        const isToday = isSameDay(d, new Date());
        return (
          <div key={key} className="bg-white rounded-2xl border border-clinic-gray-border overflow-hidden">
            <div className={`px-3 py-2 flex items-center justify-between ${isToday ? 'bg-clinic-blue-light' : 'bg-clinic-gray'}`}>
              <span className={`text-sm font-bold ${isToday ? 'text-clinic-blue' : 'text-slate-600'}`}>
                {d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'short' })}
              </span>
              <span className="text-xs font-bold text-slate-400">{appts.length}</span>
            </div>
            {appts.length > 0 && (
              <div className="p-2 space-y-2">
                {appts.map((p) => (
                  <AppointmentRow key={p.id} patient={p} compact />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MonthView({
  date,
  apptsByDate,
  setView,
  setCursor,
  lang,
}: {
  date: Date;
  apptsByDate: Record<string, Patient[]>;
  setView: (v: ViewMode) => void;
  setCursor: (d: Date) => void;
  lang: string;
}) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const gridStart = startOfCalWeek(monthStart, { weekStartsOn: 6 });
  const gridEnd = endOfCalWeek(monthEnd, { weekStartsOn: 6 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const weekDayLabels =
    lang === 'ar'
      ? ['س', 'أ', 'إ', 'ث', 'أ', 'خ', 'ج']
      : ['Sa', 'Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve'];

  return (
    <div className="bg-white rounded-2xl border border-clinic-gray-border p-2 sm:p-3">
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDayLabels.map((d, i) => (
          <div key={i} className="text-center text-xs font-bold text-slate-400 py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const key = format(d, 'yyyy-MM-dd');
          const appts = apptsByDate[key] ?? [];
          const inMonth = isSameMonth(d, date);
          const isToday = isSameDay(d, new Date());
          return (
            <button
              key={key}
              onClick={() => {
                setCursor(d);
                setView('day');
              }}
              className={`aspect-square rounded-lg p-1 flex flex-col items-center justify-start border transition-colors ${
                isToday ? 'border-clinic-blue bg-clinic-blue-light' : 'border-transparent hover:bg-clinic-gray'
              } ${!inMonth ? 'opacity-30' : ''}`}
            >
              <span className={`text-xs font-bold ${isToday ? 'text-clinic-blue' : 'text-clinic-ink'}`}>
                {format(d, 'd')}
              </span>
              {appts.length > 0 && (
                <span className="mt-auto w-1.5 h-1.5 rounded-full bg-clinic-blue" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AppointmentRow({ patient, compact }: { patient: Patient; compact?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-clinic-gray rounded-xl p-2.5">
      <div className="flex items-center gap-2.5">
        <div className="text-center bg-white rounded-lg px-2 py-1 shrink-0 border border-clinic-gray-border">
          <div className="text-xs font-black text-clinic-blue">
            {patient.appointment_time?.slice(0, 5)}
          </div>
        </div>
        <div>
          <div className="font-bold text-clinic-ink text-sm">{patient.full_name}</div>
          {!compact && <div className="text-xs text-slate-400">{patient.service}</div>}
        </div>
      </div>
      <StatusBadge status={patient.status} />
    </div>
  );
}
