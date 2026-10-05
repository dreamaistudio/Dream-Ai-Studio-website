-- Migration: Add service_requests table and optional columns on services

-- 1. Add optional features and turnaround_time columns to services if not present
alter table services add column if not exists features text[];
alter table services add column if not exists turnaround_time text;

-- 2. Create service_requests table
create table if not exists service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  service_title text not null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz default now()
);

-- 3. Enable RLS on service_requests
alter table service_requests enable row level security;

-- 4. Policies: users can select and insert only their own rows
create policy "Allow authenticated users to read their own service requests"
  on service_requests for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Allow authenticated users to insert their own service requests"
  on service_requests for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
