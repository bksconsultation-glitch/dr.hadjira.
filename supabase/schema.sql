-- ============================================================
-- Dr. Hadj Henni Clinic CRM — Supabase Schema
-- Chirurgie et Proctolaser
-- ============================================================

-- Enable extensions
create extension if not exists "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================
do $$ begin
  create type patient_status as enum (
    'new_lead',
    'contacted',
    'appointment_booked',
    'confirmed',
    'visited',
    'no_show',
    'follow_up'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type lead_source as enum (
    'facebook',
    'instagram',
    'whatsapp',
    'referral',
    'other'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type reminder_type as enum ('24h', '3h');
exception when duplicate_object then null; end $$;

do $$ begin
  create type reminder_status as enum ('pending', 'sent', 'failed', 'cancelled');
exception when duplicate_object then null; end $$;

-- ============================================================
-- TABLE: patients
-- ============================================================
create table if not exists patients (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  phone text not null,
  city text,
  service text not null,
  source lead_source not null default 'other',
  appointment_date date,
  appointment_time time,
  status patient_status not null default 'new_lead',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  visited_at timestamptz,
  -- Retargeting flags (computed/maintained for fast filtering)
  is_retargeting_eligible boolean generated always as (
    status in ('appointment_booked','confirmed','visited','no_show','follow_up','contacted')
  ) stored
);

create index if not exists idx_patients_status on patients (status);
create index if not exists idx_patients_source on patients (source);
create index if not exists idx_patients_appointment_date on patients (appointment_date);
create index if not exists idx_patients_phone on patients (phone);

-- ============================================================
-- TABLE: whatsapp_reminders
-- Tracks every reminder scheduled/sent per appointment
-- ============================================================
create table if not exists whatsapp_reminders (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id) on delete cascade,
  reminder_type reminder_type not null,
  scheduled_for timestamptz not null,
  status reminder_status not null default 'pending',
  sent_at timestamptz,
  message_body text,
  whatsapp_message_id text,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_reminders_status on whatsapp_reminders (status);
create index if not exists idx_reminders_scheduled on whatsapp_reminders (scheduled_for);
create index if not exists idx_reminders_patient on whatsapp_reminders (patient_id);

-- ============================================================
-- TABLE: status_history (for reports / audit trail)
-- ============================================================
create table if not exists status_history (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references patients(id) on delete cascade,
  old_status patient_status,
  new_status patient_status not null,
  changed_at timestamptz not null default now()
);

create index if not exists idx_status_history_patient on status_history (patient_id);

-- ============================================================
-- TABLE: audience_exports (log of retargeting exports)
-- ============================================================
create table if not exists audience_exports (
  id uuid primary key default uuid_generate_v4(),
  segment_name text not null,
  filters jsonb,
  patient_count integer not null default 0,
  export_format text not null, -- 'csv' | 'excel' | 'facebook'
  created_at timestamptz not null default now(),
  created_by text
);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto update updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_patients_updated_at on patients;
create trigger trg_patients_updated_at
  before update on patients
  for each row execute function set_updated_at();

-- Log status changes + set visited_at
create or replace function log_status_change()
returns trigger as $$
begin
  if (tg_op = 'UPDATE' and old.status is distinct from new.status) then
    insert into status_history (patient_id, old_status, new_status)
    values (new.id, old.status, new.status);

    if new.status = 'visited' and old.status is distinct from 'visited' then
      new.visited_at = now();
    end if;
  end if;

  if (tg_op = 'INSERT') then
    insert into status_history (patient_id, old_status, new_status)
    values (new.id, null, new.status);
  end if;

  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_patients_status_history on patients;
create trigger trg_patients_status_history
  before insert or update on patients
  for each row execute function log_status_change();

-- ============================================================
-- AUTO-SCHEDULE WHATSAPP REMINDERS
-- When an appointment_date + appointment_time is set/changed,
-- create/refresh 24h and 3h reminder rows.
-- ============================================================
create or replace function schedule_whatsapp_reminders()
returns trigger as $$
declare
  appt_ts timestamptz;
begin
  if new.appointment_date is null or new.appointment_time is null then
    return new;
  end if;

  appt_ts := (new.appointment_date::text || ' ' || new.appointment_time::text)::timestamptz;

  -- Remove old pending reminders for this patient (in case time changed)
  delete from whatsapp_reminders
  where patient_id = new.id and status = 'pending';

  -- 24h reminder
  insert into whatsapp_reminders (patient_id, reminder_type, scheduled_for, status)
  values (new.id, '24h', appt_ts - interval '24 hours', 'pending');

  -- 3h reminder
  insert into whatsapp_reminders (patient_id, reminder_type, scheduled_for, status)
  values (new.id, '3h', appt_ts - interval '3 hours', 'pending');

  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_schedule_reminders on patients;
create trigger trg_schedule_reminders
  after insert or update of appointment_date, appointment_time on patients
  for each row execute function schedule_whatsapp_reminders();

-- ============================================================
-- ROW LEVEL SECURITY
-- (Adjust policies based on your auth setup — this assumes
--  a single clinic-staff role with full access via service key
--  for server-side operations, and authenticated read/write
--  for the dashboard app.)
-- ============================================================
alter table patients enable row level security;
alter table whatsapp_reminders enable row level security;
alter table status_history enable row level security;
alter table audience_exports enable row level security;

create policy "Authenticated staff full access - patients"
  on patients for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated staff full access - reminders"
  on whatsapp_reminders for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated staff read - history"
  on status_history for select
  using (auth.role() = 'authenticated');

create policy "Authenticated staff full access - exports"
  on audience_exports for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ============================================================
-- VIEWS for reports
-- ============================================================
create or replace view v_daily_stats as
select
  current_date as report_date,
  count(*) filter (where appointment_date = current_date) as today_appointments,
  count(*) filter (where created_at::date = current_date) as new_patients_today,
  count(*) filter (where status = 'confirmed' and appointment_date = current_date) as confirmed_today,
  count(*) filter (where status = 'no_show' and appointment_date = current_date) as missed_today,
  count(*) filter (where status = 'visited') as total_visited,
  count(*) as total_patients
from patients;

create or replace view v_source_performance as
select
  source,
  count(*) as total_leads,
  count(*) filter (where status in ('appointment_booked','confirmed','visited')) as total_booked,
  count(*) filter (where status = 'visited') as total_visited,
  round(
    100.0 * count(*) filter (where status = 'visited') / greatest(count(*), 1), 1
  ) as conversion_rate
from patients
group by source
order by total_leads desc;
