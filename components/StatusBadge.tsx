'use client';

import { STATUS_CONFIG, type PatientStatus } from '@/types';
import { useLang } from '@/lib/i18n';

export default function StatusBadge({ status }: { status: PatientStatus }) {
  const { lang } = useLang();
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className="text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
      style={{ background: cfg.bg, color: cfg.color }}
    >
      {cfg[lang]}
    </span>
  );
}
