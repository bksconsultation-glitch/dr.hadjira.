'use client';

import { useMemo, useState } from 'react';
import { Download, Facebook, FileSpreadsheet, FileText, CheckCircle2 } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { usePatients } from '@/lib/usePatients';
import {
  AUDIENCE_SEGMENTS,
  type AudienceSegmentKey,
  type AudienceFilters,
  getSegmentPatients,
  applyAudienceFilters,
  buildFacebookUploadCSV,
  buildGeneralCSV,
  buildExcelFile,
  downloadFile,
} from '@/lib/audience-export';
import { STATUS_CONFIG, SOURCE_CONFIG, type PatientStatus, type LeadSource, type Patient } from '@/types';

export default function AudiencePage() {
  const { t, lang } = useLang();
  const { patients, loading } = usePatients();

  const [activeSegment, setActiveSegment] = useState<AudienceSegmentKey | null>(null);
  const [filters, setFilters] = useState<AudienceFilters>({});

  const services = useMemo(() => {
    return Array.from(new Set(patients.map((p) => p.service))).sort();
  }, [patients]);

  // Determine the working set: either a quick segment, or the custom filter builder
  const audience = useMemo<Patient[]>(() => {
    if (activeSegment) return getSegmentPatients(patients, activeSegment);
    return applyAudienceFilters(patients, filters);
  }, [patients, activeSegment, filters]);

  const stats = useMemo(() => {
    const qualifiedLeads = patients.filter((p) =>
      ['contacted', 'appointment_booked', 'confirmed', 'visited', 'no_show', 'follow_up'].includes(p.status)
    ).length;
    const booked = patients.filter((p) =>
      ['appointment_booked', 'confirmed', 'visited', 'no_show'].includes(p.status)
    ).length;
    const visited = patients.filter((p) => p.status === 'visited').length;
    const retargeting = patients.filter((p) => p.is_retargeting_eligible).length;
    return { qualifiedLeads, booked, visited, retargeting };
  }, [patients]);

  const toggleStatus = (s: PatientStatus) => {
    setActiveSegment(null);
    setFilters((f) => {
      const set = new Set(f.statuses ?? []);
      set.has(s) ? set.delete(s) : set.add(s);
      return { ...f, statuses: Array.from(set) };
    });
  };

  const toggleSource = (s: LeadSource) => {
    setActiveSegment(null);
    setFilters((f) => {
      const set = new Set(f.sources ?? []);
      set.has(s) ? set.delete(s) : set.add(s);
      return { ...f, sources: Array.from(set) };
    });
  };

  const toggleService = (s: string) => {
    setActiveSegment(null);
    setFilters((f) => {
      const set = new Set(f.services ?? []);
      set.has(s) ? set.delete(s) : set.add(s);
      return { ...f, services: Array.from(set) };
    });
  };

  const handleExportCSV = () => {
    const csv = buildGeneralCSV(audience);
    downloadFile(csv, `audience-${Date.now()}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleExportExcel = () => {
    const buf = buildExcelFile(audience);
    downloadFile(buf, `audience-${Date.now()}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };

  const handleExportFacebook = () => {
    const csv = buildFacebookUploadCSV(audience);
    downloadFile(csv, `facebook-custom-audience-${Date.now()}.csv`, 'text/csv;charset=utf-8;');
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-bold">...</div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-clinic-ink">{t('audience_export_title')}</h1>
        <p className="text-xs text-slate-400 mt-1">{t('audience_subtitle')}</p>
      </div>

      {/* Analytics cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label={t('qualified_leads')} value={stats.qualifiedLeads} color="#0B5FA8" bg="#E8F1FA" />
        <StatCard label={t('booked_patients')} value={stats.booked} color="#F59E0B" bg="#FEF3C7" />
        <StatCard label={t('visited_patients')} value={stats.visited} color="#10B981" bg="#D1FAE5" />
        <StatCard label={t('retargeting_size')} value={stats.retargeting} color="#A855F7" bg="#F3E8FF" />
      </div>

      {/* Suggested segments */}
      <div>
        <h3 className="font-black text-clinic-ink mb-2 text-sm">{t('suggested_segments')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {(Object.keys(AUDIENCE_SEGMENTS) as AudienceSegmentKey[]).map((key) => {
            const cfg = AUDIENCE_SEGMENTS[key];
            const count = getSegmentPatients(patients, key).length;
            const active = activeSegment === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setActiveSegment(active ? null : key);
                  setFilters({});
                }}
                className={`text-start rounded-xl p-3 border transition-colors ${
                  active ? 'bg-clinic-blue border-clinic-blue text-white' : 'bg-white border-clinic-gray-border text-clinic-ink'
                }`}
              >
                <div className="font-bold text-sm">{cfg[lang]}</div>
                <div className={`text-xs mt-1 ${active ? 'text-white/80' : 'text-slate-400'}`}>
                  {count} {lang === 'ar' ? 'مريض' : 'patients'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom filter builder */}
      <div className="bg-white rounded-2xl p-4 border border-clinic-gray-border space-y-3">
        <h3 className="font-black text-clinic-ink text-sm">{t('filter')}</h3>

        {/* Status filters */}
        <div>
          <p className="text-xs font-bold text-slate-400 mb-1.5">{t('status')}</p>
          <div className="flex gap-1.5 flex-wrap">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
              const active = filters.statuses?.includes(key as PatientStatus);
              return (
                <button
                  key={key}
                  onClick={() => toggleStatus(key as PatientStatus)}
                  className="text-xs font-bold px-2.5 py-1.5 rounded-full border transition-colors"
                  style={
                    active
                      ? { background: cfg.color, color: 'white', borderColor: cfg.color }
                      : { background: 'white', color: '#94A3B8', borderColor: '#E2E8F0' }
                  }
                >
                  {cfg[lang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Source filters */}
        <div>
          <p className="text-xs font-bold text-slate-400 mb-1.5">{t('source')}</p>
          <div className="flex gap-1.5 flex-wrap">
            {Object.entries(SOURCE_CONFIG).map(([key, cfg]) => {
              const active = filters.sources?.includes(key as LeadSource);
              return (
                <button
                  key={key}
                  onClick={() => toggleSource(key as LeadSource)}
                  className={`text-xs font-bold px-2.5 py-1.5 rounded-full border transition-colors ${
                    active ? 'bg-clinic-blue text-white border-clinic-blue' : 'bg-white text-slate-500 border-clinic-gray-border'
                  }`}
                >
                  {cfg.icon} {cfg[lang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Service filters */}
        {services.length > 0 && (
          <div>
            <p className="text-xs font-bold text-slate-400 mb-1.5">{t('service_required')}</p>
            <div className="flex gap-1.5 flex-wrap">
              {services.map((s) => {
                const active = filters.services?.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => toggleService(s)}
                    className={`text-xs font-bold px-2.5 py-1.5 rounded-full border transition-colors ${
                      active ? 'bg-clinic-blue text-white border-clinic-blue' : 'bg-white text-slate-500 border-clinic-gray-border'
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Date range */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs font-bold text-slate-400 mb-1.5">{t('date_from')}</p>
            <input
              type="date"
              value={filters.dateFrom ?? ''}
              onChange={(e) => {
                setActiveSegment(null);
                setFilters((f) => ({ ...f, dateFrom: e.target.value }));
              }}
              className="w-full border border-clinic-gray-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-clinic-blue"
            />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 mb-1.5">{t('date_to')}</p>
            <input
              type="date"
              value={filters.dateTo ?? ''}
              onChange={(e) => {
                setActiveSegment(null);
                setFilters((f) => ({ ...f, dateTo: e.target.value }));
              }}
              className="w-full border border-clinic-gray-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-clinic-blue"
            />
          </div>
        </div>
      </div>

      {/* Result preview + export buttons */}
      <div className="bg-white rounded-2xl p-4 border border-clinic-gray-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-black text-clinic-ink text-sm">
            {lang === 'ar' ? `النتيجة: ${audience.length} مريض` : `Résultat : ${audience.length} patients`}
          </h3>
        </div>

        {/* Eligibility preview list */}
        <div className="max-h-56 overflow-y-auto space-y-1.5 mb-4">
          {audience.slice(0, 50).map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-slate-50 last:border-0">
              <span className="font-bold text-clinic-ink truncate">{p.full_name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-slate-400" dir="ltr">{p.phone}</span>
                {p.is_retargeting_eligible && (
                  <span title={t('eligible_for_retargeting')}>
                    <CheckCircle2 size={14} className="text-emerald-500" />
                  </span>
                )}
              </div>
            </div>
          ))}
          {audience.length > 50 && (
            <p className="text-xs text-slate-400 text-center pt-2">
              + {audience.length - 50} {lang === 'ar' ? 'آخرين' : 'autres'}
            </p>
          )}
          {audience.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-6">
              {lang === 'ar' ? 'لا يوجد مرضى مطابقون' : 'Aucun patient correspondant'}
            </p>
          )}
        </div>

        {/* Export buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            onClick={handleExportFacebook}
            disabled={audience.length === 0}
            className="flex items-center justify-center gap-2 bg-[#1877F2] hover:opacity-90 disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm transition-opacity"
          >
            <Facebook size={18} />
            {t('export_to_facebook')}
          </button>
          <button
            onClick={handleExportCSV}
            disabled={audience.length === 0}
            className="flex items-center justify-center gap-2 bg-clinic-blue hover:bg-clinic-blue-dark disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm transition-colors"
          >
            <FileText size={18} />
            {t('export_csv')}
          </button>
          <button
            onClick={handleExportExcel}
            disabled={audience.length === 0}
            className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold py-3 rounded-xl text-sm transition-colors"
          >
            <FileSpreadsheet size={18} />
            {t('export_excel')}
          </button>
        </div>

        <p className="text-xs text-slate-400 mt-3">
          {lang === 'ar'
            ? '💡 ملف "تصدير إلى فيسبوك" جاهز للرفع المباشر في Meta Ads Manager > الجماهير المخصصة > رفع من ملف.'
            : '💡 Le fichier "Exporter vers Facebook" est prêt pour un import direct dans Meta Ads Manager > Audiences personnalisées > Importer un fichier.'}
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-clinic-gray-border">
      <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2" style={{ background: bg }}>
        <Download size={16} color={color} />
      </div>
      <div className="text-2xl font-black text-clinic-ink">{value}</div>
      <div className="text-xs font-bold text-slate-500 mt-0.5">{label}</div>
    </div>
  );
}
