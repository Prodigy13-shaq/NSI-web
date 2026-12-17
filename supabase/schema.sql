-- =============================================================================
-- NSI Portal (Nadi Sastera Islam) — Supabase PostgreSQL Schema & RLS Policies
-- Run this entire script in your Supabase project's SQL Editor.
-- =============================================================================

-- 1. User Profiles (synced from auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'student' check (role in ('student', 'lecturer', 'admin')),
  requested_role text,
  batch text,
  status text not null default 'approved',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Security-definer helper so RLS policies can verify admin role without recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Profiles RLS policies
drop policy if exists "Profiles readable by authenticated users" on public.profiles;
create policy "Profiles readable by authenticated users"
  on public.profiles
  for select
  to authenticated
  using (true);

drop policy if exists "Users can update own non-role profile fields" on public.profiles;
create policy "Users can update own non-role profile fields"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
    and status = (select p.status from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "Admins can manage all profiles" on public.profiles;
create policy "Admins can manage all profiles"
  on public.profiles
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Auto-create profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_requested_role text;
  v_role text;
  v_batch text;
begin
  v_full_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    split_part(coalesce(new.email, 'member'), '@', 1)
  );
  v_requested_role := coalesce(nullif(trim(new.raw_user_meta_data->>'requested_role'), ''), 'student');
  v_role := case
    when lower(coalesce(new.email, '')) in ('shaqiqulbalq@gmail.com') then 'admin'
    else 'student'
  end;
  v_batch := nullif(trim(new.raw_user_meta_data->>'batch'), '');

  insert into public.profiles (id, email, full_name, role, requested_role, batch, status)
  values (
    new.id,
    new.email,
    v_full_name,
    v_role,
    v_requested_role,
    v_batch,
    'approved'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 2. Batch Demographics (Male / Female counts per cohort)
create table if not exists public.batch_demographics (
  batch text primary key,
  male integer not null default 0 check (male >= 0),
  female integer not null default 0 check (female >= 0),
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.batch_demographics enable row level security;

drop policy if exists "Demographics readable by all" on public.batch_demographics;
create policy "Demographics readable by all"
  on public.batch_demographics
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Demographics insertable by admin only" on public.batch_demographics;
create policy "Demographics insertable by admin only"
  on public.batch_demographics
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Demographics updatable by admin only" on public.batch_demographics;
create policy "Demographics updatable by admin only"
  on public.batch_demographics
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Demographics deletable by admin only" on public.batch_demographics;
create policy "Demographics deletable by admin only"
  on public.batch_demographics
  for delete
  to authenticated
  using (public.is_admin());

-- Seed baseline cohort demographics
insert into public.batch_demographics (batch, male, female, updated_by)
values
  ('Mansoura', 21, 27, 'NSI Seed'),
  ('Qaysar', 24, 30, 'NSI Seed'),
  ('Adraa', 26, 35, 'NSI Seed'),
  ('Ihtiyat', 19, 24, 'NSI Seed')
on conflict (batch) do nothing;

-- 3. Community Discussion Chat Messages
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null,
  user_id uuid references auth.users(id) on delete set null,
  sender_name text not null,
  sender_email text,
  sender_role text not null check (sender_role in ('student', 'lecturer', 'admin')),
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_channel_created
  on public.chat_messages (channel, created_at asc);

alter table public.chat_messages enable row level security;

drop policy if exists "Chat messages readable by all" on public.chat_messages;
create policy "Chat messages readable by all"
  on public.chat_messages
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Authenticated users can send chat messages" on public.chat_messages;
create policy "Authenticated users can send chat messages"
  on public.chat_messages
  for insert
  to authenticated
  with check (
    auth.uid() is not null
    and user_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.status = 'approved'
        and p.role = sender_role
    )
  );

drop policy if exists "Admins or message authors can delete messages" on public.chat_messages;
create policy "Admins or message authors can delete messages"
  on public.chat_messages
  for delete
  to authenticated
  using (public.is_admin() or auth.uid() = user_id);

-- 4. Enable Supabase Realtime for live chat
do $$
begin
  alter publication supabase_realtime add table public.chat_messages;
exception
  when duplicate_object then null;
end $$;

-- 5. Ensure designated admin email is promoted if already registered
update public.profiles
set role = 'admin', status = 'approved'
where lower(email) = 'shaqiqulbalq@gmail.com';

-- 6. Explicit role grants (required on newer Supabase projects alongside RLS)
grant usage on schema public to anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.batch_demographics to anon, authenticated;
grant insert, update, delete on public.batch_demographics to authenticated;
grant select on public.chat_messages to anon, authenticated;
grant insert, delete on public.chat_messages to authenticated;
