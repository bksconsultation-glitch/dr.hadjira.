'use client';

import { Phone, MessageCircle, Bell } from 'lucide-react';
import { useLang } from '@/lib/i18n';
import { buildWhatsAppLink, buildReminderMessage, toInternationalDZ } from '@/lib/whatsapp';
import type { Patient } from '@/types';

export default function ContactActions({
  patient,
  showReminder = false,
}: {
  patient: Patient;
  showReminder?: boolean;
}) {
  const { t } = useLang();

  const reminderTime = patient.appointment_time
    ? patient.appointment_time.slice(0, 5)
    : '--:--';
  const reminderMsg = buildReminderMessage(patient.full_name, reminderTime);

  return (
    <div className="flex gap-2">
      <a
        href={`https://wa.me/${toInternationalDZ(patient.phone)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:opacity-90 text-white font-bold py-2.5 rounded-xl text-sm transition-opacity"
      >
        <MessageCircle size={18} />
        {t('whatsapp')}
      </a>
      <a
        href={`tel:${patient.phone.replace(/\s/g, '')}`}
        className="flex-1 flex items-center justify-center gap-2 bg-clinic-blue hover:bg-clinic-blue-dark text-white font-bold py-2.5 rounded-xl text-sm transition-colors"
      >
        <Phone size={18} />
        {t('call')}
      </a>
      {showReminder && patient.appointment_date && (
        <a
          href={buildWhatsAppLink(patient.phone, reminderMsg)}
          target="_blank"
          rel="noopener noreferrer"
          title={t('send_reminder')}
          className="shrink-0 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 px-3 rounded-xl text-sm transition-colors"
        >
          <Bell size={18} />
        </a>
      )}
    </div>
  );
}
