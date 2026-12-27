-- An admin switches whole channels on or off instead of checking every video. The id is the one after "by-" in videos.path.
create table public.channels (id text primary key check (id ~ '^[a-z]+$'), active boolean not null default false);
alter table public.channels enable row level security;
revoke all on public.channels from public, anon, authenticated;
grant select on public.channels to anon, authenticated, service_role;
grant update (active) on public.channels to authenticated;
create policy "Everyone sees which channels are on" on public.channels for select to anon, authenticated using (true);
create policy "Admins switch channels" on public.channels for update to authenticated
  using (exists (select 1 from public.admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins where user_id = (select auth.uid())));
insert into public.channels (id, active) values
  ('buffett', true), ('hormozi', true), ('doac', true), ('sanchez', true), ('cardone', true), ('betdavid', true), ('squibb', true),
  ('thembekwayo', true), ('garyvee', true), ('patel', true), ('hubspot', true), ('futur', true), ('jeffsu', true), ('wolfe', true),
  ('futurepedia', true), ('centonomy', true), ('abdaal', true), ('robbins', true), ('vinh', true), ('charisma', true), ('ted', true),
  ('toastmasters', true), ('stoic', true), ('sinek', true), ('howes', true), ('wisdom', true), ('million', true), ('ferriss', true),
  ('adriene', true), ('blender', true), ('bodycoach', true), ('nippard', true), ('mayo', true), ('limes', true), ('kylie', true),
  ('simple', true), ('eagle', true), ('lawshelf', true), ('omwansa', false), ('smallfirm', true), ('smbteam', true), ('suits', true),
  ('movieclips', true), ('sharktank', true);

-- A reported video is hidden from everyone until an admin looks. One that an admin kept is not hidden by a report again.
alter table public.videos drop constraint videos_status_check;
alter table public.videos add constraint videos_status_check check (status in ('suggested', 'approved', 'rejected', 'reported'));
alter table public.videos add column kept boolean not null default false;
create function public.keep_after_report() returns trigger language plpgsql set search_path = ''
as $$ begin
  if old.status = 'reported' and new.status = 'approved' then new.kept := true; end if;
  return new;
end $$;
create trigger keep_after_report before update of status on public.videos for each row execute function public.keep_after_report();

-- Videos of a channel that is off are not shown.
drop policy "Everyone sees approved videos" on public.videos;
create policy "Everyone sees approved videos" on public.videos for select to anon using (
  status = 'approved' and (path not like 'by-%' or exists (select 1 from public.channels c where c.id = substr(path, 4) and c.active)));
drop policy "Admins see every video" on public.videos;
create policy "Admins see every video" on public.videos for select to authenticated using (
  (status = 'approved' and (path not like 'by-%' or exists (select 1 from public.channels c where c.id = substr(path, 4) and c.active)))
  or exists (select 1 from public.admins where user_id = (select auth.uid())));

create table public.reports (
  user_id uuid not null references auth.users (id) on delete cascade,
  video text not null references public.videos (id) on delete cascade,
  why text not null check (why in ('unsafe', 'upsetting', 'unfit')),
  made_at timestamptz not null default now(),
  primary key (user_id, video)
);
create index reports_by_video on public.reports (video);
alter table public.reports enable row level security;
revoke all on public.reports from public, anon, authenticated;

-- One report from someone who is signed in hides a video. Five a day each, so nobody can empty the app.
create function public.report_video(video_id text, reason text) returns void
language plpgsql security definer set search_path = ''
as $$
declare me uuid := (select auth.uid());
begin
  if me is null then raise exception 'sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext(me::text)); -- one at a time for each person, so the limit holds
  if (select count(*) from public.reports where user_id = me and made_at > now() - interval '1 day') >= 5 then
    raise exception 'too many reports today' using errcode = 'P0001';
  end if;
  insert into public.reports (user_id, video, why) values (me, video_id, reason) on conflict do nothing;
  update public.videos set status = 'reported' where id = video_id and status = 'approved' and not kept;
end $$;
revoke all on function public.report_video(text, text) from public, anon;
grant execute on function public.report_video(text, text) to authenticated;

-- What admins see about reports: how many and why. Never who.
create function public.report_counts() returns table (video text, why text, n bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins where user_id = (select auth.uid())) then
    raise exception 'admins only' using errcode = '42501';
  end if;
  return query select r.video, r.why, count(*) from public.reports r join public.videos v on v.id = r.video where v.status = 'reported' group by r.video, r.why;
end $$;
revoke all on function public.report_counts() from public, anon;
grant execute on function public.report_counts() to authenticated;

-- Channels are approved as a whole now, so nothing from them waits. The few that waited had sensitive titles.
update public.videos set status = 'rejected' where status = 'suggested' and path like 'by-%';
