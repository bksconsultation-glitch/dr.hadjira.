'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import {
  STATUS_CONFIG,
  SOURCE_CONFIG,
  type Patient,
  type PatientStatus,
  type LeadSource,
} from '@/types';

interface PatientFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: PatientFormData) => Promise<void> | void;
  initial?: Patient | null;
}

export interface PatientFormData {
  full_name: string;
  phone: string;
  city: string;
  service: string;
  source: LeadSource;
  appointment_date: string;
  appointment_time: string;
  status: PatientStatus;
  notes: string;
}

const EMPTY: PatientFormData = {
  full_name: '',
  phone: '',
  city: '',
  service: '',
  source: 'other',
  appointment_date: '',
  appointment_time: '',
  status: 'new_lead',
  notes: '',
};

export default function PatientFormModal({ open, onClose, onSave, initial }: PatientFormModalProps) {
  const { lang, t } = useLang();
  const [form, setForm] = useState<PatientFormData>(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        full_name: initial.full_name,
        phone: initial.phone,
        city: initial.city ?? '',
        service: initial.service,
        source: initial.source,
        appointment_date: initial.appointment_date ?? '',
        appointment_time: initial.appointment_time?.slice(0, 5) ?? '',
        status: initial.status,
        notes: initial.notes ?? '',
      });
    } else {
      setForm(EMPTY);
    }
  }, [initial, open]);

  if (!open) return null;

  const handleSave = async () => {
    if (!form.full_name.trim() || !form.phone.trim() || !form.service.trim()) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-40 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4 sticky top-0 bg-white">
          <h2 className="text-lg font-black text-clinic-ink">
            {initial ? t('edit') : t('add_patient')}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-3">
          <Field label={t('full_name')} required>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: سارة بلحاج' : 'ex: Sara Belhadj'}
              className="input"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label={t('phone_number')} required>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0555123456"
                className="input"
                dir="ltr"
              />
            </Field>
            <Field label={t('city')}>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder={lang === 'ar' ? 'الجزائر العاصمة' : 'Alger'}
                className="input"
              />
            </Field>
          </div>

          <Field label={t('service_required')} required>
            <input
              type="text"
              value={form.service}
              onChange={(e) => setForm({ ...form, service: e.target.value })}
              placeholder={lang === 'ar' ? 'مثال: استشارة بروكتولوجيا' : 'ex: Consultation proctologie'}
              className="input"
            />
          </Field>

          <Field label={t('source')}>
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}
              className="input"
            >
              {Object.entries(SOURCE_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.icon} {cfg[lang]}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label={t('appointment_date')}>
              <input
                type="date"
                value={form.appointment_date}
                onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                className="input"
              />
            </Field>
            <Field label={t('appointment_time')}>
              <input
                type="time"
                value={form.appointment_time}
                onChange={(e) => setForm({ ...form, appointment_time: e.target.value })}
                className="input"
              />
            </Field>
          </div>

          <Field label={t('status')}>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as PatientStatus })}
              className="input"
            >
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg[lang]}
                </option>
              ))}
            </select>
          </Field>

          <Field label={t('notes')}>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              className="input resize-none"
              placeholder={lang === 'ar' ? 'أي معلومات إضافية...' : 'Informations complémentaires...'}
            />
          </Field>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || !form.full_name.trim() || !form.phone.trim() || !form.service.trim()}
          className="w-full mt-5 bg-clinic-blue hover:bg-clinic-blue-dark disabled:bg-slate-300 text-white font-black py-3 rounded-xl text-base transition-colors"
        >
          {saving ? '...' : t('save')}
        </button>
      </div>

      <style jsx global>{`
        .input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 0.75rem;
          padding: 0.625rem 0.875rem;
          font-size: 1rem;
          outline: none;
          background: white;
          transition: box-shadow 0.15s;
        }
        .input:focus {
          box-shadow: 0 0 0 2px var(--clinic-blue);
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-bold text-slate-600 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
