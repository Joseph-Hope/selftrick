-- Outside videos. The daily search suggests them, an admin approves them, and only approved ones are shown.
create table public.admins (user_id uuid primary key references auth.users (id) on delete cascade);
alter table public.admins enable row level security;
revoke all on public.admins from public, anon, authenticated;
grant select on public.admins to authenticated;
create policy "See if I am an admin" on public.admins for select to authenticated using ((select auth.uid()) = user_id);

create table public.videos (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{11}$'), -- the YouTube id
  path text not null,
  lesson integer not null check (lesson >= 0),
  title text not null,
  channel text not null,
  seconds integer not null check (seconds > 0),
  status text not null default 'suggested' check (status in ('suggested', 'approved', 'rejected')),
  checked_at timestamptz not null default now() -- YouTube allows details to be kept for 30 days, so they are read again before that
);
create index videos_by_lesson on public.videos (path, lesson);
alter table public.videos enable row level security;
revoke all on public.videos from public, anon, authenticated;
grant select on public.videos to anon, authenticated;
grant update (status) on public.videos to authenticated;
grant select, insert, update, delete on public.videos to service_role;
create policy "Everyone sees approved videos" on public.videos for select to anon using (status = 'approved');
create policy "Admins see every video" on public.videos for select to authenticated
  using (status = 'approved' or exists (select 1 from public.admins where user_id = (select auth.uid())));
create policy "Admins decide" on public.videos for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));

-- The search runs at most once in 20 hours, whoever calls it, so nobody can use up the free YouTube limit.
create table public.finder (one boolean primary key default true check (one), ran_at timestamptz not null default '2000-01-01');
insert into public.finder default values;
alter table public.finder enable row level security;
revoke all on public.finder from public, anon, authenticated;
grant select, update on public.finder to service_role;
create function public.claim_finder_run() returns boolean language sql security invoker set search_path = ''
as $$ with run as (update public.finder set ran_at = now() where ran_at < now() - interval '20 hours' returning 1) select exists (select 1 from run) $$;
revoke all on function public.claim_finder_run() from public, anon, authenticated;
grant execute on function public.claim_finder_run() to service_role;
