// ============================================================
// Shared types — Dr. Hadj Henni Clinic CRM
// ============================================================

export type PatientStatus =
  | 'new_lead'
  | 'contacted'
  | 'appointment_booked'
  | 'confirmed'
  | 'visited'
  | 'no_show'
  | 'follow_up';

export type LeadSource = 'facebook' | 'instagram' | 'whatsapp' | 'referral' | 'other';

export type ReminderType = '24h' | '3h';
export type ReminderStatus = 'pending' | 'sent' | 'failed' | 'cancelled';

export interface Patient {
  id: string;
  full_name: string;
  phone: string;
  city: string | null;
  service: string;
  source: LeadSource;
  appointment_date: string | null; // YYYY-MM-DD
  appointment_time: string | null; // HH:MM:SS
  status: PatientStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  visited_at: string | null;
  is_retargeting_eligible: boolean;
}

export interface WhatsAppReminder {
  id: string;
  patient_id: string;
  reminder_type: ReminderType;
  scheduled_for: string;
  status: ReminderStatus;
  sent_at: string | null;
  message_body: string | null;
  whatsapp_message_id: string | null;
  error_message: string | null;
  created_at: string;
}

// ------------------------------------------------------------
// Status display config (bilingual AR/FR)
// ------------------------------------------------------------
export const STATUS_CONFIG: Record<
  PatientStatus,
  { ar: string; fr: string; color: string; bg: string }
> = {
  new_lead: { ar: 'عميل جديد', fr: 'Nouveau lead', color: '#64748B', bg: '#F1F5F9' },
  contacted: { ar: 'تم التواصل', fr: 'Contacté', color: '#0EA5E9', bg: '#E0F2FE' },
  appointment_booked: { ar: 'تم الحجز', fr: 'RDV pris', color: '#F59E0B', bg: '#FEF3C7' },
  confirmed: { ar: 'تم التأكيد', fr: 'Confirmé', color: '#6366F1', bg: '#E0E7FF' },
  visited: { ar: 'تمت الزيارة', fr: 'Visité', color: '#10B981', bg: '#D1FAE5' },
  no_show: { ar: 'لم يحضر', fr: 'Absent', color: '#EF4444', bg: '#FEE2E2' },
  follow_up: { ar: 'متابعة', fr: 'À relancer', color: '#A855F7', bg: '#F3E8FF' },
};

export const PIPELINE_STAGES: PatientStatus[] = [
  'new_lead',
  'contacted',
  'appointment_booked',
  'confirmed',
  'visited',
];

export const SOURCE_CONFIG: Record<LeadSource, { ar: string; fr: string; icon: string }> = {
  facebook: { ar: 'فيسبوك', fr: 'Facebook', icon: '📘' },
  instagram: { ar: 'إنستغرام', fr: 'Instagram', icon: '📷' },
  whatsapp: { ar: 'واتساب', fr: 'WhatsApp', icon: '💬' },
  referral: { ar: 'توصية', fr: 'Recommandation', icon: '🤝' },
  other: { ar: 'أخرى', fr: 'Autre', icon: '✨' },
};
