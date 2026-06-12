'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, Trash2, Pencil } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { usePatients } from '@/lib/usePatients';
import { STATUS_CONFIG, SOURCE_CONFIG, type Patient, type PatientStatus } from '@/types';
import StatusBadge from '@/components/StatusBadge';
import ContactActions from '@/components/ContactActions';
import PatientFormModal, { type PatientFormData } from '@/components/PatientFormModal';

export default function PatientsPage() {
  const { t, lang } = useLang();
  const { patients, loading, addPatient, updatePatient, deletePatient } = usePatients();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PatientStatus | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.full_name.toLowerCase().includes(q) ||
          p.phone.includes(q) ||
          p.service.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [patients, search, statusFilter]);

  const handleSave = async (data: PatientFormData) => {
    const payload = {
      full_name: data.full_name,
      phone: data.phone,
      city: data.city || null,
      service: data.service,
      source: data.source,
      appointment_date: data.appointment_date || null,
      appointment_time: data.appointment_time ? data.appointment_time + ':00' : null,
      status: data.status,
      notes: data.notes || null,
    };

    if (editing) {
      await updatePatient(editing.id, payload);
    } else {
      await addPatient(payload as any);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-black text-clinic-ink">{t('nav_patients')}</h1>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-1.5 bg-clinic-blue hover:bg-clinic-blue-dark text-white font-bold px-3 sm:px-4 py-2.5 rounded-xl shadow-sm transition-colors text-sm"
        >
          <Plus size={20} />
          <span className="hidden sm:inline">{t('add_patient')}</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute top-1/2 -translate-y-1/2 start-3 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={lang === 'ar' ? 'بحث بالاسم، الهاتف، أو الخدمة...' : 'Rechercher par nom, téléphone, service...'}
          className="w-full bg-white border border-clinic-gray-border rounded-xl py-2.5 ps-10 pe-3 text-sm focus:outline-none focus:ring-2 focus:ring-clinic-blue"
        />
      </div>

      {/* Status filter chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        <button
          onClick={() => setStatusFilter('all')}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-colors ${
            statusFilter === 'all' ? 'bg-clinic-ink text-white' : 'bg-white text-slate-500 border border-clinic-gray-border'
          }`}
        >
          {t('all')} ({patients.length})
        </button>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key as PatientStatus)}
            className="shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-colors border"
            style={
              statusFilter === key
                ? { background: cfg.color, color: 'white', borderColor: cfg.color }
                : { background: 'white', color: '#94A3B8', borderColor: '#E2E8F0' }
            }
          >
            {cfg[lang]} ({patients.filter((p) => p.status === key).length})
          </button>
        ))}
      </div>

      {/* Patient cards */}
      {loading ? (
        <div className="text-center py-20 text-slate-400 font-bold">...</div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-400 font-bold">
              {lang === 'ar' ? 'لا يوجد مرضى' : 'Aucun patient'}
            </div>
          )}
          {filtered.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-clinic-gray-border">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="min-w-0">
                  <h3 className="font-black text-clinic-ink text-base">{p.full_name}</h3>
                  <p className="text-sm text-slate-500">{p.service}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-slate-400" dir="ltr">{p.phone}</span>
                    {p.city && <span className="text-xs text-slate-400">· {p.city}</span>}
                    <span className="text-xs text-slate-400">
                      · {SOURCE_CONFIG[p.source].icon} {SOURCE_CONFIG[p.source][lang]}
                    </span>
                  </div>
                  {p.appointment_date && (
                    <div className="text-xs text-clinic-blue font-bold mt-1">
                      📅 {p.appointment_date} {p.appointment_time?.slice(0, 5)}
                    </div>
                  )}
                  {p.notes && <p className="text-xs text-slate-400 mt-1">📝 {p.notes}</p>}
                </div>
                <StatusBadge status={p.status} />
              </div>

              <ContactActions patient={p} showReminder />

              <div className="flex items-center justify-between mt-2">
                <button
                  onClick={() => {
                    setEditing(p);
                    setModalOpen(true);
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-clinic-blue"
                >
                  <Pencil size={14} />
                  {t('edit')}
                </button>

                {confirmDeleteId === p.id ? (
                  <div className="flex gap-2 items-center">
                    <span className="text-xs text-slate-400">
                      {lang === 'ar' ? 'حذف هذا المريض؟' : 'Supprimer ce patient ?'}
                    </span>
                    <button
                      onClick={() => {
                        deletePatient(p.id);
                        setConfirmDeleteId(null);
                      }}
                      className="text-xs font-bold text-red-600"
                    >
                      {lang === 'ar' ? 'نعم' : 'Oui'}
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-xs font-bold text-slate-400"
                    >
                      {t('cancel')}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(p.id)}
                    className="flex items-center gap-1 text-xs text-slate-300 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                    {t('delete')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <PatientFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSave={handleSave}
        initial={editing}
      />
    </div>
  );
}
