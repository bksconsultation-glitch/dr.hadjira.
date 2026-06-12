'use client';

import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useLang } from '@/lib/i18n';
import { usePatients } from '@/lib/usePatients';
import { computeConversionReport, filterByRange } from '@/lib/stats';
import { SOURCE_CONFIG, STATUS_CONFIG, type LeadSource } from '@/types';

export default function ReportsPage() {
  const { t, lang } = useLang();
  const { patients, loading } = usePatients();
  const [range, setRange] = useState<'today' | 'week' | 'month' | 'all'>('all');

  const scoped = useMemo(() => filterByRange(patients, range), [patients, range]);
  const report = useMemo(() => computeConversionReport(scoped), [scoped]);

  const sourceData = useMemo(() => {
    const sources: LeadSource[] = ['facebook', 'instagram', 'whatsapp', 'referral', 'other'];
    return sources.map((s) => ({
      name: SOURCE_CONFIG[s][lang],
      leads: scoped.filter((p) => p.source === s).length,
      visits: scoped.filter((p) => p.source === s && p.status === 'visited').length,
    }));
  }, [scoped, lang]);

  const statusData = useMemo(() => {
    return Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
      name: cfg[lang],
      value: scoped.filter((p) => p.status === key).length,
      color: cfg.color,
    }));
  }, [scoped, lang]);

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-bold">...</div>;
  }

  const cards = [
    { label: t('total_leads'), value: report.totalLeads },
    { label: t('total_appointments'), value: report.totalAppointments },
    { label: t('total_visits'), value: report.totalVisits },
    { label: t('conversion_rate'), value: `${report.conversionRate}%` },
    { label: t('no_show_rate'), value: `${report.noShowRate}%` },
    {
      label: t('best_source'),
      value: report.bestSource ? SOURCE_CONFIG[report.bestSource.source as LeadSource][lang] : '—',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-black text-clinic-ink">{t('nav_reports')}</h1>
        <div className="flex bg-white rounded-full p-1 border border-clinic-gray-border">
          {(['today', 'week', 'month', 'all'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                range === r ? 'bg-clinic-blue text-white' : 'text-slate-500'
              }`}
            >
              {r === 'all' ? t('all') : t(r)}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-clinic-gray-border">
            <div className="text-2xl font-black text-clinic-ink">{c.value}</div>
            <div className="text-xs font-bold text-slate-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Leads by source chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-clinic-gray-border">
        <h3 className="font-black text-clinic-ink mb-3 text-sm">
          {lang === 'ar' ? 'العملاء والزيارات حسب المصدر' : 'Leads et visites par source'}
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sourceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="leads" fill="#0B5FA8" radius={[4, 4, 0, 0]} name={t('total_leads')} />
              <Bar dataKey="visits" fill="#10B981" radius={[4, 4, 0, 0]} name={t('total_visits')} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Status breakdown */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-clinic-gray-border">
        <h3 className="font-black text-clinic-ink mb-3 text-sm">
          {lang === 'ar' ? 'توزيع المرضى حسب الحالة' : 'Répartition des patients par statut'}
        </h3>
        <div className="space-y-2">
          {statusData.map((s, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-500 w-28 shrink-0">{s.name}</span>
              <div className="flex-1 h-2.5 bg-clinic-gray rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${report.totalLeads > 0 ? (s.value / report.totalLeads) * 100 : 0}%`,
                    background: s.color,
                  }}
                />
              </div>
              <span className="text-xs font-black text-clinic-ink w-8 text-end">{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
