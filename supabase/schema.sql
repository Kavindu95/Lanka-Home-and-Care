-- Lanka Home & Care – Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor to provision the booking, availability, and future-ready tables.

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- 1. Guest Booking Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(trim(customer_name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 7 and 32),
  email text,
  language text not null default 'en' check (language in ('en', 'si')),
  service_type text not null check (service_type in ('property_watch', 'physiotherapy')),
  package text not null,
  location text not null check (char_length(trim(location)) between 2 and 200),
  preferred_date date not null,
  preferred_time time,
  message text,
  status text not null default 'pending' check (status in ('pending', 'contacted', 'confirmed', 'cancelled')),
  consent_accepted boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_inquiries_created_at on public.inquiries (created_at desc);
create index if not exists idx_inquiries_service_status on public.inquiries (service_type, status);

-- Prevent accidental identical duplicate inquiry submissions within the same date/slot
create unique index if not exists idx_inquiries_dedupe_active
  on public.inquiries (phone, service_type, preferred_date, coalesce(preferred_time, '00:00:00'::time))
  where status <> 'cancelled';

-- 2. Configurable Physiotherapy Availability Windows
-- Initial configuration: 2 working days per week, 5 hours per working day.
create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  available_date date not null,
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  constraint chk_availability_window check (end_time > start_time)
);

create unique index if not exists idx_availability_unique_window
  on public.availability (available_date, start_time, end_time);

-- 3. Physiotherapy Appointment Requests & Confirmed Slots
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint chk_appointment_times check (end_time > start_time)
);

-- Prevent overlapping confirmed appointments at the database level
alter table public.appointments
  drop constraint if exists no_overlapping_confirmed_appointments;

alter table public.appointments
  add constraint no_overlapping_confirmed_appointments
  exclude using gist (
    appointment_date with =,
    tsrange((appointment_date + start_time), (appointment_date + end_time)) with &&
  )
  where (status = 'confirmed');

-- 4. Row Level Security (RLS)
-- Public browser clients cannot read private inquiries or appointments.
-- All mutations and availability checks go through server-side API routes using SUPABASE_SERVICE_ROLE_KEY.
alter table public.inquiries enable row level security;
alter table public.availability enable row level security;
alter table public.appointments enable row level security;

-- Revoke direct anonymous access to sensitive tables
revoke all on public.inquiries from anon;
revoke all on public.appointments from anon;
revoke all on public.availability from anon;

-- Ensure server-side service_role retains full access when RLS is enabled
grant all on public.inquiries, public.appointments, public.availability to service_role;

-- Future-ready blueprint notes (not exposed publicly):
-- Future tables for admin dashboard: customers, subscriptions, inspection_reports, clinical_notes, revenue_ledger.
