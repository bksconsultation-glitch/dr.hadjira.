import type { Patient } from '@/types';
import { isToday, isThisWeek, isThisMonth, parseISO } from 'date-fns';

export interface DashboardStats {
  todayAppointments: number;
  newPatientsToday: number;
  confirmedAppointments: number;
  missedAppointments: number;
  attendanceRate: number; // %
  remindersSentToday: number;
}

export function computeDashboardStats(
  patients: Patient[],
  remindersSentToday: number
): DashboardStats {
  const today = patients.filter(
    (p) => p.appointment_date && isToday(parseISO(p.appointment_date))
  );

  const newToday = patients.filter((p) => isToday(parseISO(p.created_at)));

  const confirmed = today.filter((p) => p.status === 'confirmed');
  const missed = today.filter((p) => p.status === 'no_show');

  const visitedTotal = patients.filter((p) => p.status === 'visited').length;
  const noShowTotal = patients.filter((p) => p.status === 'no_show').length;
  const completedTotal = visitedTotal + noShowTotal;

  const attendanceRate =
    completedTotal > 0 ? Math.round((visitedTotal / completedTotal) * 100) : 0;

  return {
    todayAppointments: today.length,
    newPatientsToday: newToday.length,
    confirmedAppointments: confirmed.length,
    missedAppointments: missed.length,
    attendanceRate,
    remindersSentToday,
  };
}

export interface ConversionReport {
  totalLeads: number;
  totalAppointments: number;
  totalVisits: number;
  conversionRate: number; // visits / leads
  noShowRate: number; // no_show / (visited + no_show)
  bestSource: { source: string; visits: number } | null;
}

export function computeConversionReport(patients: Patient[]): ConversionReport {
  const totalLeads = patients.length;
  const totalAppointments = patients.filter((p) =>
    ['appointment_booked', 'confirmed', 'visited', 'no_show', 'follow_up'].includes(p.status)
  ).length;
  const totalVisits = patients.filter((p) => p.status === 'visited').length;
  const noShows = patients.filter((p) => p.status === 'no_show').length;

  const conversionRate =
    totalLeads > 0 ? Math.round((totalVisits / totalLeads) * 1000) / 10 : 0;
  const noShowRate =
    totalVisits + noShows > 0
      ? Math.round((noShows / (totalVisits + noShows)) * 1000) / 10
      : 0;

  const bySource: Record<string, number> = {};
  patients
    .filter((p) => p.status === 'visited')
    .forEach((p) => {
      bySource[p.source] = (bySource[p.source] || 0) + 1;
    });

  let bestSource: ConversionReport['bestSource'] = null;
  Object.entries(bySource).forEach(([source, visits]) => {
    if (!bestSource || visits > bestSource.visits) {
      bestSource = { source, visits };
    }
  });

  return {
    totalLeads,
    totalAppointments,
    totalVisits,
    conversionRate,
    noShowRate,
    bestSource,
  };
}

export function filterByRange(
  patients: Patient[],
  range: 'today' | 'week' | 'month' | 'all'
): Patient[] {
  if (range === 'all') return patients;
  return patients.filter((p) => {
    const d = parseISO(p.created_at);
    if (range === 'today') return isToday(d);
    if (range === 'week') return isThisWeek(d, { weekStartsOn: 1 });
    if (range === 'month') return isThisMonth(d);
    return true;
  });
}
