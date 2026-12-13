-- ============================================================================
-- Lanka Home & Care – Complete Supabase PostgreSQL Migration
-- Safe to run in Supabase Dashboard -> SQL Editor (non-destructive / idempotent)
-- ============================================================================

-- 0. Required PostgreSQL extensions
create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- ============================================================================
-- 1. Guest Booking Inquiries (Property Watch & Physiotherapy for Elders)
-- ============================================================================
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 7 and 32),
  email text,
  language text not null default 'en' check (language in ('en', 'si')),
  service_type text not null check (service_type in ('property_watch', 'physiotherapy')),
  package text not null check (char_length(trim(package)) between 2 and 64),
  location text not null check (char_length(trim(location)) between 2 and 200),
  preferred_date date not null,
  preferred_time time,
  message text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'confirmed', 'cancelled')),
  consent_accepted boolean not null default true check (consent_accepted = true),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_inquiries_physio_time check (
    service_type <> 'physiotherapy' or preferred_time is not null
  )
);

create index if not exists idx_inquiries_created_at
  on public.inquiries (created_at desc);

create index if not exists idx_inquiries_service_status
  on public.inquiries (service_type, status);

create index if not exists idx_inquiries_preferred_date
  on public.inquiries (preferred_date, service_type);

-- Prevent duplicate active bookings for the same customer phone, service, date, and slot
create unique index if not exists idx_inquiries_dedupe_active
  on public.inquiries (
    phone,
    service_type,
    preferred_date,
    coalesce(preferred_time, '00:00:00'::time)
  )
  where status <> 'cancelled';

-- ============================================================================
-- 2. Physiotherapy Availability Overrides
--    Base weekly schedules (Asia/Colombo, 60-minute slots):
--      * Mon-Fri 18:00-20:00 : Homagama, Kottawa
--      * Sat     18:00-22:00 : Matara, Beliatta, Tangalle, Dikwella
--      * Sun     09:00-16:00 : Matara, Beliatta, Tangalle, Dikwella, Hakmana, Weligama
--    Rows here override specific dates (e.g. holiday closures or adjusted hours),
--    either across all locations (location IS NULL) or for one specific town.
-- ============================================================================
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  available_date date not null,
  location text check (
    location is null or location in (
      'Homagama',
      'Kottawa',
      'Matara',
      'Beliatta',
      'Tangalle',
      'Dikwella',
      'Hakmana',
      'Weligama'
    )
  ),
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  constraint chk_availability_window check (end_time > start_time)
);

-- Ensure column exists if upgrading from an earlier version of this schema
alter table public.availability
  add column if not exists location text;

create unique index if not exists idx_availability_unique_window
  on public.availability (
    available_date,
    coalesce(location, '__ALL__'),
    start_time,
    end_time
  );

create index if not exists idx_availability_date_active
  on public.availability (available_date, is_available);

-- ============================================================================
-- 3. Physiotherapy Appointment Requests & Confirmed Slots
-- ============================================================================
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_appointment_times check (end_time > start_time)
);

create index if not exists idx_appointments_date_status
  on public.appointments (appointment_date, status);

create index if not exists idx_appointments_inquiry_id
  on public.appointments (inquiry_id);

-- Enforce non-overlapping confirmed appointments at the PostgreSQL level
alter table public.appointments
  drop constraint if exists no_overlapping_confirmed_appointments;

alter table public.appointments
  add constraint no_overlapping_confirmed_appointments
  exclude using gist (
    appointment_date with =,
    tsrange((appointment_date + start_time), (appointment_date + end_time)) with &&
  )
  where (status = 'confirmed');

-- ============================================================================
-- 4. Automatic updated_at Trigger (for inquiries & appointments)
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at
  before update on public.inquiries
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at
  before update on public.appointments
  for each row
  execute function public.set_updated_at();

-- ============================================================================
-- 5. Row Level Security (RLS) & Least-Privilege Grants
--    Public browser clients (anon / authenticated) cannot read customer PII,
--    view appointments, or modify confirmed slots.
--    Server-side API routes authenticate with SUPABASE_SERVICE_ROLE_KEY.
-- ============================================================================
alter table public.inquiries enable row level security;
alter table public.availability enable row level security;
alter table public.appointments enable row level security;

revoke all on public.inquiries from anon, authenticated;
revoke all on public.availability from anon, authenticated;
revoke all on public.appointments from anon, authenticated;

drop policy if exists "deny_public_inquiries" on public.inquiries;
create policy "deny_public_inquiries"
  on public.inquiries
  for all
  to anon, authenticated
  using (false)
  with check (false);

drop policy if exists "deny_public_availability" on public.availability;
create policy "deny_public_availability"
  on public.availability
  for all
  to anon, authenticated
  using (false)
  with check (false);

drop policy if exists "deny_public_appointments" on public.appointments;
create policy "deny_public_appointments"
  on public.appointments
  for all
  to anon, authenticated
  using (false)
  with check (false);

grant usage on schema public to service_role;
grant all on public.inquiries, public.availability, public.appointments to service_role;

-- Refresh PostgREST schema cache so API routes see the tables immediately
notify pgrst, 'reload schema';
