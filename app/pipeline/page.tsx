'use client';

import { useMemo, useState } from 'react';
import { useLang } from '@/lib/i18n';
import { usePatients } from '@/lib/usePatients';
import { PIPELINE_STAGES, STATUS_CONFIG, type Patient, type PatientStatus } from '@/types';
import ContactActions from '@/components/ContactActions';

export default function PipelinePage() {
  const { t, lang } = useLang();
  const { patients, loading, updateStatus } = usePatients();
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const columns = useMemo(() => {
    const map: Record<PatientStatus, Patient[]> = {
      new_lead: [],
      contacted: [],
      appointment_booked: [],
      confirmed: [],
      visited: [],
      no_show: [],
      follow_up: [],
    };
    patients.forEach((p) => map[p.status]?.push(p));
    return map;
  }, [patients]);

  const handleDrop = (status: PatientStatus) => {
    if (draggedId) {
      updateStatus(draggedId, status);
      setDraggedId(null);
    }
  };

  if (loading) {
    return <div className="text-center py-20 text-slate-400 font-bold">...</div>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-clinic-ink">{t('nav_pipeline')}</h1>
        <p className="text-xs text-slate-400 mt-1">
          {lang === 'ar'
            ? 'اسحب البطاقة إلى المرحلة التالية، أو استخدم الأزرار أسفل كل بطاقة على الهاتف'
            : 'Faites glisser la carte vers l\'étape suivante, ou utilisez les boutons sous chaque carte sur mobile'}
        </p>
      </div>

      <div className="flex gap-3 overflow-x-auto no-scrollbar pb-4 -mx-1 px-1 scroll-x">
        {PIPELINE_STAGES.map((stage) => {
          const cfg = STATUS_CONFIG[stage];
          const items = columns[stage];
          return (
            <div
              key={stage}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(stage)}
              className="shrink-0 w-[80vw] sm:w-72 bg-white rounded-2xl border border-clinic-gray-border flex flex-col max-h-[75vh]"
            >
              <div className="p-3 border-b border-clinic-gray-border flex items-center justify-between sticky top-0 bg-white rounded-t-2xl">
                <span className="font-black text-sm" style={{ color: cfg.color }}>
                  {cfg[lang]}
                </span>
                <span
                  className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: cfg.bg, color: cfg.color }}
                >
                  {items.length}
                </span>
              </div>

              <div className="p-2 space-y-2 overflow-y-auto flex-1">
                {items.length === 0 && (
                  <div className="text-center text-xs text-slate-300 py-6">—</div>
                )}
                {items.map((p) => (
                  <div
                    key={p.id}
                    draggable
                    onDragStart={() => setDraggedId(p.id)}
                    className="bg-clinic-gray rounded-xl p-3 cursor-move border border-clinic-gray-border"
                  >
                    <div className="font-bold text-sm text-clinic-ink">{p.full_name}</div>
                    <div className="text-xs text-slate-400 mb-1">{p.service}</div>
                    {p.appointment_date && (
                      <div className="text-xs text-clinic-blue font-bold mb-2">
                        📅 {p.appointment_date} {p.appointment_time?.slice(0, 5)}
                      </div>
                    )}
                    <ContactActions patient={p} />

                    {/* Mobile-friendly move buttons */}
                    <div className="flex gap-1 mt-2 sm:hidden">
                      {PIPELINE_STAGES.map((s) => (
                        <button
                          key={s}
                          onClick={() => updateStatus(p.id, s)}
                          className="flex-1 text-[10px] font-bold py-1.5 rounded-lg"
                          style={
                            p.status === s
                              ? { background: STATUS_CONFIG[s].color, color: 'white' }
                              : { background: 'white', color: '#94A3B8' }
                          }
                        >
                          {STATUS_CONFIG[s][lang].split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
