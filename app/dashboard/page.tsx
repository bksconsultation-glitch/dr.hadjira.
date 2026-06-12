'use client';

import { useMemo } from 'react';
import {
  CalendarCheck,
  UserPlus,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Send,
} from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { usePatients } from '@/lib/usePatients';
import { computeDashboardStats } from '@/lib/stats';
import StatusBadge from '@/components/StatusBadge';
import { parseISO, isToday } from 'date-fns';

export default function DashboardPage() {
  const { t, lang } = useLang();
  const { patients, loading, demo } = usePatients();

  const stats = useMemo(() => computeDashboardStats(patients, demo ? 4 : 0), [patients, demo]);

  const todayList = useMemo(
    () =>
      patients
        .filter((p) => p.appointment_date && isToday(parseISO(p.appointment_date)))
        .sort((a, b) => (a.appointment_time ?? '').localeCompare(b.appointment_time ?? '')),
    [patients]
  );

  const cards = [
    {
      label: t('today_appointments'),
      value: stats.todayAppointments,
      icon: CalendarCheck,
      color: '#0B5FA8',
      bg: '#E8F1FA',
    },
    {
      label: t('new_patients'),
      value: stats.newPatientsToday,
      icon: UserPlus,
      color: '#64748B',
      bg: '#F1F5F9',
    },
    {
      label: t('confirmed_appointments'),
      value: stats.confirmedAppointments,
      icon: CheckCircle2,
      color: '#10B981',
      bg: '#D1FAE5',
    },
    {
      label: t('missed_appointments'),
      value: stats.missedAppointments,
      icon: XCircle,
      color: '#EF4444',
      bg: '#FEE2E2',
    },
    {
      label: t('attendance_rate'),
      value: `${stats.attendanceRate}%`,
      icon: TrendingUp,
      color: '#6366F1',
      bg: '#E0E7FF',
    },
    {
      label: t('reminders_sent'),
      value: stats.remindersSentToday,
      icon: Send,
      color: '#F59E0B',
      bg: '#FEF3C7',
    },
  ];

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-bold">...</div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-clinic-ink">{t('dashboard_title')}</h1>
        {demo && (
          <p className="text-xs text-amber-600 font-bold mt-1">
            {lang === 'ar'
              ? '⚠️ وضع العرض التجريبي — قم بإعداد Supabase لعرض بيانات حقيقية'
              : '⚠️ Mode démo — configurez Supabase pour afficher les vraies données'}
          </p>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-clinic-gray-border">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center mb-2"
              style={{ background: c.bg }}
            >
              <c.icon size={18} color={c.color} />
            </div>
            <div className="text-2xl font-black text-clinic-ink">{c.value}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Today's appointments list */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-clinic-gray-border">
        <h3 className="font-black text-clinic-ink mb-3">{t('today_appointments')}</h3>
        {todayList.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">{t('no_appointments')}</p>
        ) : (
          <div className="space-y-2">
            {todayList.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 py-2.5 border-b border-slate-50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center bg-clinic-blue-light rounded-lg px-2.5 py-1.5 shrink-0">
                    <div className="text-sm font-black text-clinic-blue">
                      {p.appointment_time?.slice(0, 5)}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-clinic-ink text-sm">{p.full_name}</div>
                    <div className="text-xs text-slate-400">{p.service}</div>
                  </div>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
