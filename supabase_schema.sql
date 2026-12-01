-- ============================================================================
-- Aura Hive Stay — Complete Supabase PostgreSQL Schema, Triggers, RLS & Storage
-- Paste this entire file into the Supabase SQL Editor and run it.
-- ============================================================================

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  role text not null check (role in ('student', 'owner')) default 'student',
  created_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  location text not null,
  gender text not null check (gender in ('Boys', 'Girls', 'Co-ed')),
  room_types text[] not null default '{"AC","Non-AC"}',
  base_rent integer not null check (base_rent >= 0),
  commute_minutes integer not null default 5,
  distance_label text not null default 'Near LPU Gate',
  amenities text[] not null default '{}',
  description text not null default '',
  safety_score numeric(3,1) not null default 9.5,
  safety_breakdown jsonb not null default '{"cctv":"24x7 HD","access":"Biometric","lighting":"LED Floodlights","hygiene":"Daily Sanitized"}'::jsonb,
  green_hive_badge boolean not null default true,
  rooms_available integer not null default 5,
  total_beds integer not null default 24,
  created_at timestamptz not null default now()
);

create table if not exists public.property_photos (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  url text not null,
  storage_path text,
  tag text not null default 'AC Room',
  caption text,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.visit_bookings (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  student_name text not null,
  phone text not null,
  preferred_date text not null,
  move_in_month text not null,
  booking_type text not null default 'visit' check (booking_type in ('visit', 'rent_request')),
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Onboarded', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.tenancies (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  room_number text not null,
  room_type text not null default 'AC',
  monthly_rent integer not null check (monthly_rent >= 0),
  security_deposit integer not null default 0 check (security_deposit >= 0),
  move_in_date text not null,
  status text not null default 'Active' check (status in ('Active', 'Ended')),
  created_at timestamptz not null default now()
);

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  tenancy_id uuid not null references public.tenancies(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  month_label text not null,
  base_rent integer not null check (base_rent >= 0),
  electricity_units integer not null default 0,
  electricity_amount integer not null default 0,
  mess_and_wifi integer not null default 0,
  total_amount integer not null check (total_amount >= 0),
  due_date text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Verifying', 'Paid')),
  upi_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null default 'General' check (category in ('Urgent', 'Maintenance', 'Mess', 'General')),
  message text not null,
  posted_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.maintenance_tickets (
  id uuid primary key default gen_random_uuid(),
  tenancy_id uuid not null references public.tenancies(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('Electrical', 'Plumbing', 'Wi-Fi', 'Cleaning')),
  subject text not null,
  description text not null default '',
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. AUTOMATIC PROFILE CREATION TRIGGER ON auth.users INSERT
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_role text;
  safe_role text;
begin
  raw_role := coalesce(new.raw_user_meta_data->>'role', 'student');
  if raw_role in ('owner', 'host') then
    safe_role := 'owner';
  else
    safe_role := 'student';
  end if;

  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    safe_role
  )
  on conflict (id) do update
  set
    full_name = excluded.full_name,
    email = excluded.email,
    phone = excluded.phone,
    role = excluded.role;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- 3. HELPER FUNCTION FOR ROLE CHECKS
-- ============================================================================

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ============================================================================
-- 4. ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_photos enable row level security;
alter table public.visit_bookings enable row level security;
alter table public.tenancies enable row level security;
alter table public.bills enable row level security;
alter table public.notices enable row level security;
alter table public.maintenance_tickets enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_related" on public.profiles;
create policy "profiles_select_own_or_related"
  on public.profiles for select
  to authenticated
  using (
    auth.uid() = id
    or exists (
      select 1 from public.tenancies t
      where (t.student_id = auth.uid() and t.owner_id = profiles.id)
         or (t.owner_id = auth.uid() and t.student_id = profiles.id)
    )
    or exists (
      select 1 from public.visit_bookings vb
      join public.properties p on p.id = vb.property_id
      where (p.owner_id = auth.uid() and vb.student_id = profiles.id)
         or (vb.student_id = auth.uid() and p.owner_id = profiles.id)
    )
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- PROPERTIES (Public read; owner write)
drop policy if exists "properties_public_select" on public.properties;
create policy "properties_public_select"
  on public.properties for select
  to anon, authenticated
  using (true);

drop policy if exists "properties_owner_insert" on public.properties;
create policy "properties_owner_insert"
  on public.properties for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    and public.current_user_role() = 'owner'
  );

drop policy if exists "properties_owner_update" on public.properties;
create policy "properties_owner_update"
  on public.properties for update
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner')
  with check (owner_id = auth.uid() and public.current_user_role() = 'owner');

drop policy if exists "properties_owner_delete" on public.properties;
create policy "properties_owner_delete"
  on public.properties for delete
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner');

-- PROPERTY PHOTOS (Public read; owner write)
drop policy if exists "property_photos_public_select" on public.property_photos;
create policy "property_photos_public_select"
  on public.property_photos for select
  to anon, authenticated
  using (true);

drop policy if exists "property_photos_owner_insert" on public.property_photos;
create policy "property_photos_owner_insert"
  on public.property_photos for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    and public.current_user_role() = 'owner'
    and exists (
      select 1 from public.properties p
      where p.id = property_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "property_photos_owner_update" on public.property_photos;
create policy "property_photos_owner_update"
  on public.property_photos for update
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner')
  with check (owner_id = auth.uid() and public.current_user_role() = 'owner');

drop policy if exists "property_photos_owner_delete" on public.property_photos;
create policy "property_photos_owner_delete"
  on public.property_photos for delete
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner');

-- VISIT BOOKINGS (Students insert & view own; Owners view & update for their properties)
drop policy if exists "visit_bookings_student_insert" on public.visit_bookings;
create policy "visit_bookings_student_insert"
  on public.visit_bookings for insert
  to authenticated
  with check (
    student_id = auth.uid()
    and public.current_user_role() = 'student'
  );

drop policy if exists "visit_bookings_select" on public.visit_bookings;
create policy "visit_bookings_select"
  on public.visit_bookings for select
  to authenticated
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.properties p
      where p.id = visit_bookings.property_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "visit_bookings_owner_update" on public.visit_bookings;
create policy "visit_bookings_owner_update"
  on public.visit_bookings for update
  to authenticated
  using (
    public.current_user_role() = 'owner'
    and exists (
      select 1 from public.properties p
      where p.id = visit_bookings.property_id and p.owner_id = auth.uid()
    )
  );

-- TENANCIES (Owners manage; Students read own)
drop policy if exists "tenancies_select" on public.tenancies;
create policy "tenancies_select"
  on public.tenancies for select
  to authenticated
  using (
    student_id = auth.uid()
    or owner_id = auth.uid()
  );

drop policy if exists "tenancies_owner_insert" on public.tenancies;
create policy "tenancies_owner_insert"
  on public.tenancies for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    and public.current_user_role() = 'owner'
  );

drop policy if exists "tenancies_owner_update" on public.tenancies;
create policy "tenancies_owner_update"
  on public.tenancies for update
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner')
  with check (owner_id = auth.uid() and public.current_user_role() = 'owner');

drop policy if exists "tenancies_owner_delete" on public.tenancies;
create policy "tenancies_owner_delete"
  on public.tenancies for delete
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner');

-- BILLS (Owners manage; Students read own & submit payment ref)
drop policy if exists "bills_select" on public.bills;
create policy "bills_select"
  on public.bills for select
  to authenticated
  using (
    student_id = auth.uid()
    or owner_id = auth.uid()
  );

drop policy if exists "bills_owner_insert" on public.bills;
create policy "bills_owner_insert"
  on public.bills for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    and public.current_user_role() = 'owner'
  );

drop policy if exists "bills_owner_update" on public.bills;
create policy "bills_owner_update"
  on public.bills for update
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner')
  with check (owner_id = auth.uid() and public.current_user_role() = 'owner');

drop policy if exists "bills_student_update_payment" on public.bills;
create policy "bills_student_update_payment"
  on public.bills for update
  to authenticated
  using (student_id = auth.uid() and public.current_user_role() = 'student')
  with check (student_id = auth.uid() and public.current_user_role() = 'student');

drop policy if exists "bills_owner_delete" on public.bills;
create policy "bills_owner_delete"
  on public.bills for delete
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner');

-- NOTICES (Owners manage; Students read notices for their active PG)
drop policy if exists "notices_select" on public.notices;
create policy "notices_select"
  on public.notices for select
  to authenticated
  using (
    owner_id = auth.uid()
    or exists (
      select 1 from public.tenancies t
      where t.property_id = notices.property_id
        and t.student_id = auth.uid()
        and t.status = 'Active'
    )
  );

drop policy if exists "notices_owner_insert" on public.notices;
create policy "notices_owner_insert"
  on public.notices for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    and public.current_user_role() = 'owner'
  );

drop policy if exists "notices_owner_update" on public.notices;
create policy "notices_owner_update"
  on public.notices for update
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner')
  with check (owner_id = auth.uid() and public.current_user_role() = 'owner');

drop policy if exists "notices_owner_delete" on public.notices;
create policy "notices_owner_delete"
  on public.notices for delete
  to authenticated
  using (owner_id = auth.uid() and public.current_user_role() = 'owner');

-- MAINTENANCE TICKETS (Students insert & read own; Owners read & update for their properties)
drop policy if exists "maintenance_tickets_student_insert" on public.maintenance_tickets;
create policy "maintenance_tickets_student_insert"
  on public.maintenance_tickets for insert
  to authenticated
  with check (
    student_id = auth.uid()
    and public.current_user_role() = 'student'
  );

drop policy if exists "maintenance_tickets_select" on public.maintenance_tickets;
create policy "maintenance_tickets_select"
  on public.maintenance_tickets for select
  to authenticated
  using (
    student_id = auth.uid()
    or exists (
      select 1 from public.properties p
      where p.id = maintenance_tickets.property_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "maintenance_tickets_owner_update" on public.maintenance_tickets;
create policy "maintenance_tickets_owner_update"
  on public.maintenance_tickets for update
  to authenticated
  using (
    public.current_user_role() = 'owner'
    and exists (
      select 1 from public.properties p
      where p.id = maintenance_tickets.property_id and p.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- 5. STORAGE BUCKET & POLICIES FOR 'pg-photos'
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('pg-photos', 'pg-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "pg_photos_public_read" on storage.objects;
create policy "pg_photos_public_read"
  on storage.objects for select
  to public
  using (bucket_id = 'pg-photos');

drop policy if exists "pg_photos_owner_upload" on storage.objects;
create policy "pg_photos_owner_upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'pg-photos'
    and public.current_user_role() = 'owner'
  );

drop policy if exists "pg_photos_owner_update" on storage.objects;
create policy "pg_photos_owner_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'pg-photos'
    and owner = auth.uid()
    and public.current_user_role() = 'owner'
  );

drop policy if exists "pg_photos_owner_delete" on storage.objects;
create policy "pg_photos_owner_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'pg-photos'
    and owner = auth.uid()
    and public.current_user_role() = 'owner'
  );
