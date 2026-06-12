import type { Patient } from '@/types';

// ============================================================
// Demo data — used by usePatients() when NEXT_PUBLIC_SUPABASE_URL
// is not configured, so the app is fully explorable out of the box.
// Replace with real Supabase queries once env vars are set.
// ============================================================

const today = new Date();
const fmt = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
};

export const DEMO_PATIENTS: Patient[] = [
  {
    id: '1',
    full_name: 'سارة بلحاج',
    phone: '0555123456',
    city: 'الجزائر العاصمة',
    service: 'استشارة بروكتولوجيا',
    source: 'facebook',
    appointment_date: fmt(today),
    appointment_time: '10:30:00',
    status: 'confirmed',
    notes: '',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    visited_at: null,
    is_retargeting_eligible: true,
  },
  {
    id: '2',
    full_name: 'أحمد كريم بوزيد',
    phone: '0661987654',
    city: 'بليدة',
    service: 'عملية بواسير',
    source: 'instagram',
    appointment_date: fmt(today),
    appointment_time: '14:00:00',
    status: 'appointment_booked',
    notes: 'يفضل التواصل مساءً',
    created_at: addDays(today, -1).toISOString(),
    updated_at: new Date().toISOString(),
    visited_at: null,
    is_retargeting_eligible: true,
  },
  {
    id: '3',
    full_name: 'ياسمين بن علي',
    phone: '0770456123',
    city: 'الجزائر العاصمة',
    service: 'كشف عام',
    source: 'referral',
    appointment_date: fmt(addDays(today, 1)),
    appointment_time: '09:00:00',
    status: 'contacted',
    notes: '',
    created_at: addDays(today, -2).toISOString(),
    updated_at: new Date().toISOString(),
    visited_at: null,
    is_retargeting_eligible: true,
  },
  {
    id: '4',
    full_name: 'محمد عبد القادر زروقي',
    phone: '0556789012',
    city: 'بومرداس',
    service: 'عملية فتق',
    source: 'whatsapp',
    appointment_date: fmt(addDays(today, -3)),
    appointment_time: '11:00:00',
    status: 'visited',
    notes: 'تمت العملية بنجاح',
    created_at: addDays(today, -10).toISOString(),
    updated_at: addDays(today, -3).toISOString(),
    visited_at: addDays(today, -3).toISOString(),
    is_retargeting_eligible: true,
  },
  {
    id: '5',
    full_name: 'فاطمة الزهراء عمراني',
    phone: '0667321098',
    city: 'الجزائر العاصمة',
    service: 'بروكتولايزر',
    source: 'facebook',
    appointment_date: fmt(addDays(today, -1)),
    appointment_time: '16:30:00',
    status: 'no_show',
    notes: 'لم يتم الرد على التذكير',
    created_at: addDays(today, -5).toISOString(),
    updated_at: addDays(today, -1).toISOString(),
    visited_at: null,
    is_retargeting_eligible: true,
  },
  {
    id: '6',
    full_name: 'كريم حمدي',
    phone: '0541234567',
    city: 'القبة',
    service: 'استشارة جراحة عامة',
    source: 'instagram',
    appointment_date: null,
    appointment_time: null,
    status: 'new_lead',
    notes: 'سأل عن الأسعار عبر إنستغرام',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    visited_at: null,
    is_retargeting_eligible: false,
  },
  {
    id: '7',
    full_name: 'نور الهدى شريف',
    phone: '0699112233',
    city: 'الجزائر العاصمة',
    service: 'عملية بروكتولايزر',
    source: 'facebook',
    appointment_date: fmt(addDays(today, -7)),
    appointment_time: '10:00:00',
    status: 'visited',
    notes: '',
    created_at: addDays(today, -15).toISOString(),
    updated_at: addDays(today, -7).toISOString(),
    visited_at: addDays(today, -7).toISOString(),
    is_retargeting_eligible: true,
  },
  {
    id: '8',
    full_name: 'عبد الرحمن مرابط',
    phone: '0772345678',
    city: 'الدار البيضاء',
    service: 'كشف عام',
    source: 'referral',
    appointment_date: fmt(addDays(today, 2)),
    appointment_time: '13:00:00',
    status: 'follow_up',
    notes: 'يحتاج تأكيد إضافي',
    created_at: addDays(today, -1).toISOString(),
    updated_at: new Date().toISOString(),
    visited_at: null,
    is_retargeting_eligible: true,
  },
];

export const isDemoMode = (): boolean => {
  return (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('your-project')
  );
};
