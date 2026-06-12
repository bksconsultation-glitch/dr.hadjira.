import * as XLSX from 'xlsx';
import type { Patient, PatientStatus, LeadSource } from '@/types';

// ============================================================
// Audience segment definitions
// ============================================================
export type AudienceSegmentKey =
  | 'interested_not_booked'
  | 'booked_not_visited'
  | 'previous_patients'
  | 'high_value_procedures'
  | 'from_facebook'
  | 'from_instagram';

export const AUDIENCE_SEGMENTS: Record<
  AudienceSegmentKey,
  { ar: string; fr: string; description_ar: string }
> = {
  interested_not_booked: {
    ar: 'مهتمون ولم يحجزوا',
    fr: 'Intéressés sans RDV',
    description_ar: 'عملاء طلبوا معلومات ولكن لم يحجزوا موعداً',
  },
  booked_not_visited: {
    ar: 'حجزوا ولم يحضروا',
    fr: 'RDV pris, non visité',
    description_ar: 'عملاء حجزوا موعداً ولكنهم لم يزوروا العيادة (غياب)',
  },
  previous_patients: {
    ar: 'مرضى سابقون',
    fr: 'Anciens patients',
    description_ar: 'عملاء سبقت زيارتهم للعيادة',
  },
  high_value_procedures: {
    ar: 'عمليات ذات قيمة عالية',
    fr: 'Procédures à forte valeur',
    description_ar: 'عملاء مهتمون أو خضعوا لعمليات جراحية كبرى',
  },
  from_facebook: {
    ar: 'من فيسبوك',
    fr: 'Source Facebook',
    description_ar: 'عملاء وصلوا عبر إعلانات فيسبوك',
  },
  from_instagram: {
    ar: 'من إنستغرام',
    fr: 'Source Instagram',
    description_ar: 'عملاء وصلوا عبر إنستغرام',
  },
};

const HIGH_VALUE_KEYWORDS = ['عملية', 'جراحة', 'بروكتو', 'proctolaser', 'chirurgie', 'surgery'];

export function getSegmentPatients(
  patients: Patient[],
  segment: AudienceSegmentKey
): Patient[] {
  switch (segment) {
    case 'interested_not_booked':
      return patients.filter((p) => ['new_lead', 'contacted'].includes(p.status));
    case 'booked_not_visited':
      return patients.filter((p) =>
        ['appointment_booked', 'confirmed', 'no_show'].includes(p.status)
      );
    case 'previous_patients':
      return patients.filter((p) => p.status === 'visited');
    case 'high_value_procedures':
      return patients.filter((p) =>
        HIGH_VALUE_KEYWORDS.some((kw) =>
          p.service.toLowerCase().includes(kw.toLowerCase())
        )
      );
    case 'from_facebook':
      return patients.filter((p) => p.source === 'facebook');
    case 'from_instagram':
      return patients.filter((p) => p.source === 'instagram');
    default:
      return [];
  }
}

// ============================================================
// Filters for the main Audience Export builder
// ============================================================
export interface AudienceFilters {
  statuses?: PatientStatus[];
  sources?: LeadSource[];
  services?: string[];
  dateFrom?: string; // YYYY-MM-DD
  dateTo?: string; // YYYY-MM-DD
}

export function applyAudienceFilters(
  patients: Patient[],
  filters: AudienceFilters
): Patient[] {
  return patients.filter((p) => {
    if (filters.statuses?.length && !filters.statuses.includes(p.status)) {
      return false;
    }
    if (filters.sources?.length && !filters.sources.includes(p.source)) {
      return false;
    }
    if (filters.services?.length && !filters.services.includes(p.service)) {
      return false;
    }
    if (filters.dateFrom && p.created_at < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && p.created_at > filters.dateTo + 'T23:59:59') {
      return false;
    }
    return true;
  });
}

// ============================================================
// Export builders
// ============================================================

/** Splits a full name into first/last for Meta Custom Audience format. */
function splitName(fullName: string): { first: string; last: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { first: parts[0], last: '' };
  return { first: parts[0], last: parts.slice(1).join(' ') };
}

/** Normalizes phone to digits-only international format for Meta matching. */
function normalizePhoneForMeta(phone: string): string {
  let cleaned = phone.replace(/[\s\-()]/g, '');
  if (cleaned.startsWith('+')) cleaned = cleaned.slice(1);
  if (cleaned.startsWith('00')) cleaned = cleaned.slice(2);
  if (cleaned.startsWith('0')) cleaned = '213' + cleaned.slice(1);
  return cleaned;
}

/**
 * Builds rows for the Meta (Facebook) Custom Audience format:
 * phone, fn (first name), ln (last name), ct (city), plus
 * internal columns for service/status (kept for the Excel/CSV
 * general export, stripped for the strict Facebook export).
 */
export function buildFacebookAudienceRows(patients: Patient[]) {
  return patients.map((p) => {
    const { first, last } = splitName(p.full_name);
    return {
      phone: normalizePhoneForMeta(p.phone),
      first_name: first.toLowerCase(),
      last_name: last.toLowerCase(),
      city: (p.city ?? '').toLowerCase(),
      service: p.service,
      status: p.status,
    };
  });
}

/**
 * Strict Meta upload format: only the columns Meta expects,
 * lowercase headers, normalized values.
 * https://www.facebook.com/business/help/606443329504150
 */
export function buildFacebookUploadCSV(patients: Patient[]): string {
  const header = ['phone', 'fn', 'ln', 'ct'];
  const rows = patients.map((p) => {
    const { first, last } = splitName(p.full_name);
    return [
      normalizePhoneForMeta(p.phone),
      first.toLowerCase(),
      last.toLowerCase(),
      (p.city ?? '').toLowerCase(),
    ];
  });
  return toCSV([header, ...rows]);
}

/** General-purpose CSV export with all relevant patient fields. */
export function buildGeneralCSV(patients: Patient[]): string {
  const header = [
    'Name',
    'Phone',
    'City',
    'Service',
    'Source',
    'Appointment Date',
    'Appointment Time',
    'Status',
    'Notes',
  ];
  const rows = patients.map((p) => [
    p.full_name,
    p.phone,
    p.city ?? '',
    p.service,
    p.source,
    p.appointment_date ?? '',
    p.appointment_time ?? '',
    p.status,
    (p.notes ?? '').replace(/\n/g, ' '),
  ]);
  return toCSV([header, ...rows]);
}

function toCSV(rows: (string | number)[][]): string {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const str = String(cell ?? '');
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    )
    .join('\r\n');
}

/** Builds an Excel (.xlsx) file as a Buffer/Blob-ready array. */
export function buildExcelFile(patients: Patient[]): ArrayBuffer {
  const data = patients.map((p) => ({
    Name: p.full_name,
    Phone: p.phone,
    City: p.city ?? '',
    Service: p.service,
    Source: p.source,
    'Appointment Date': p.appointment_date ?? '',
    'Appointment Time': p.appointment_time ?? '',
    Status: p.status,
    Notes: p.notes ?? '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Audience');
  return XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
}

export function downloadFile(content: string | ArrayBuffer, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
