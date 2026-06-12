'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type Lang = 'ar' | 'fr';

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  dir: 'rtl' | 'ltr';
  t: (key: string) => string;
}

const LangContext = createContext<LangContextValue | undefined>(undefined);

// ============================================================
// Translation dictionary
// Add new keys here as the app grows — keeps all UI strings
// in one place for easy review/translation by clinic staff.
// ============================================================
export const translations: Record<string, { ar: string; fr: string }> = {
  // Navigation
  nav_dashboard: { ar: 'لوحة المعلومات', fr: 'Tableau de bord' },
  nav_patients: { ar: 'المرضى', fr: 'Patients' },
  nav_calendar: { ar: 'المواعيد', fr: 'Calendrier' },
  nav_pipeline: { ar: 'المسار', fr: 'Pipeline' },
  nav_reports: { ar: 'التقارير', fr: 'Rapports' },
  nav_audience: { ar: 'تصدير الجمهور', fr: 'Export Audience' },

  // Clinic
  clinic_name: { ar: 'عيادة الدكتورة هني هجرية', fr: 'Dr. Hadj Henni' },
  clinic_subtitle: { ar: 'جراحة وبروكتولايزر', fr: 'Chirurgie et Proctolaser' },

  // Dashboard
  dashboard_title: { ar: 'لوحة المعلومات', fr: 'Tableau de bord' },
  today_appointments: { ar: 'مواعيد اليوم', fr: "RDV aujourd'hui" },
  new_patients: { ar: 'مرضى جدد', fr: 'Nouveaux patients' },
  confirmed_appointments: { ar: 'مواعيد مؤكدة', fr: 'RDV confirmés' },
  missed_appointments: { ar: 'مواعيد فائتة', fr: 'RDV manqués' },
  attendance_rate: { ar: 'نسبة الحضور', fr: 'Taux de présence' },
  reminders_sent: { ar: 'تذكيرات واتساب المرسلة', fr: 'Rappels WhatsApp envoyés' },

  // Patient fields
  full_name: { ar: 'الاسم الكامل', fr: 'Nom complet' },
  phone_number: { ar: 'رقم الهاتف', fr: 'Numéro de téléphone' },
  city: { ar: 'المدينة', fr: 'Ville' },
  service_required: { ar: 'الخدمة المطلوبة', fr: 'Service demandé' },
  source: { ar: 'المصدر', fr: 'Source' },
  appointment_date: { ar: 'تاريخ الموعد', fr: 'Date du RDV' },
  appointment_time: { ar: 'وقت الموعد', fr: 'Heure du RDV' },
  notes: { ar: 'ملاحظات', fr: 'Notes' },
  status: { ar: 'الحالة', fr: 'Statut' },

  // Actions
  add_patient: { ar: 'إضافة مريض', fr: 'Ajouter un patient' },
  save: { ar: 'حفظ', fr: 'Enregistrer' },
  cancel: { ar: 'إلغاء', fr: 'Annuler' },
  edit: { ar: 'تعديل', fr: 'Modifier' },
  delete: { ar: 'حذف', fr: 'Supprimer' },
  call: { ar: 'اتصال', fr: 'Appeler' },
  whatsapp: { ar: 'واتساب', fr: 'WhatsApp' },
  send_reminder: { ar: 'إرسال تذكير', fr: 'Envoyer un rappel' },
  search: { ar: 'بحث', fr: 'Rechercher' },
  filter: { ar: 'تصفية', fr: 'Filtrer' },
  all: { ar: 'الكل', fr: 'Tous' },
  export: { ar: 'تصدير', fr: 'Exporter' },

  // Calendar
  day: { ar: 'يوم', fr: 'Jour' },
  week: { ar: 'أسبوع', fr: 'Semaine' },
  month: { ar: 'شهر', fr: 'Mois' },
  no_appointments: { ar: 'لا توجد مواعيد', fr: 'Aucun rendez-vous' },

  // Reports
  total_leads: { ar: 'عدد العملاء المحتملين', fr: 'Total des leads' },
  total_appointments: { ar: 'عدد المواعيد', fr: 'Total des RDV' },
  total_visits: { ar: 'عدد الزيارات', fr: 'Total des visites' },
  conversion_rate: { ar: 'نسبة التحويل', fr: 'Taux de conversion' },
  no_show_rate: { ar: 'نسبة الغياب', fr: "Taux d'absence" },
  best_source: { ar: 'أفضل مصدر', fr: 'Meilleure source' },

  // Audience export
  audience_export_title: { ar: 'تصدير الجمهور', fr: "Export d'audience" },
  audience_subtitle: {
    ar: 'تصدير المرضى المؤهلين لحملات إعادة التهديف على فيسبوك وإنستغرام',
    fr: 'Exporter les patients qualifiés pour les campagnes de retargeting Facebook et Instagram',
  },
  qualified_leads: { ar: 'عملاء مؤهلون', fr: 'Leads qualifiés' },
  booked_patients: { ar: 'مرضى حجزوا موعداً', fr: 'Patients avec RDV' },
  visited_patients: { ar: 'مرضى زاروا العيادة', fr: 'Patients visités' },
  retargeting_size: { ar: 'حجم جمهور إعادة التهديف', fr: 'Taille audience retargeting' },
  export_to_facebook: { ar: 'تصدير إلى فيسبوك', fr: 'Exporter vers Facebook' },
  export_csv: { ar: 'تصدير CSV', fr: 'Exporter CSV' },
  export_excel: { ar: 'تصدير Excel', fr: 'Exporter Excel' },
  suggested_segments: { ar: 'شرائح مقترحة', fr: 'Segments suggérés' },
  eligible_for_retargeting: { ar: 'مؤهل لإعادة التهديف', fr: 'Éligible au retargeting' },

  // Status labels reused
  date_from: { ar: 'من تاريخ', fr: 'Du' },
  date_to: { ar: 'إلى تاريخ', fr: 'Au' },
};

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('ar');

  useEffect(() => {
    const stored = localStorage.getItem('clinic_lang') as Lang | null;
    if (stored === 'ar' || stored === 'fr') setLangState(stored);
  }, []);

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    localStorage.setItem('clinic_lang', newLang);
  };

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[lang];
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.body.setAttribute('dir', dir);
  }, [lang, dir]);

  return (
    <LangContext.Provider value={{ lang, setLang, dir, t }}>{children}</LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
}
