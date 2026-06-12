'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DEMO_PATIENTS, isDemoMode } from '@/lib/demo-data';
import type { Patient, PatientStatus } from '@/types';

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const demo = isDemoMode();

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    if (demo) {
      setPatients(DEMO_PATIENTS);
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setPatients(data as Patient[]);
    setLoading(false);
  }, [demo]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const addPatient = async (
    patient: Omit<Patient, 'id' | 'created_at' | 'updated_at' | 'visited_at' | 'is_retargeting_eligible'>
  ) => {
    if (demo) {
      const newPatient: Patient = {
        ...patient,
        id: String(Date.now()),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        visited_at: null,
        is_retargeting_eligible: false,
      };
      setPatients((prev) => [newPatient, ...prev]);
      return newPatient;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('patients')
      .insert(patient)
      .select()
      .single();

    if (!error && data) {
      setPatients((prev) => [data as Patient, ...prev]);
      return data as Patient;
    }
    return null;
  };

  const updatePatient = async (id: string, updates: Partial<Patient>) => {
    if (demo) {
      setPatients((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...updates, updated_at: new Date().toISOString() } : p))
      );
      return;
    }

    const supabase = createClient();
    const { data, error } = await supabase
      .from('patients')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      setPatients((prev) => prev.map((p) => (p.id === id ? (data as Patient) : p)));
    }
  };

  const updateStatus = async (id: string, status: PatientStatus) => {
    await updatePatient(id, { status });
  };

  const deletePatient = async (id: string) => {
    if (demo) {
      setPatients((prev) => prev.filter((p) => p.id !== id));
      return;
    }
    const supabase = createClient();
    await supabase.from('patients').delete().eq('id', id);
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  return {
    patients,
    loading,
    demo,
    addPatient,
    updatePatient,
    updateStatus,
    deletePatient,
    refresh: fetchPatients,
  };
}
