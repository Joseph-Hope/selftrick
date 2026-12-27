-- Courses keep one order: the videos added first come first.
alter table public.videos add column added_at timestamptz not null default now();
update public.videos set added_at = checked_at;

-- A course now has short and long videos. Someone has finished it when they have watched all the short ones.
create or replace function public.course_totals() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins where user_id = (select auth.uid())) then
    raise exception 'admins only' using errcode = '42501';
  end if;
  return (
    with clips as (
      select path, count(*) filter (where seconds < 240) as n from public.videos where status = 'approved' and path like 'by-%' group by path
    ),
    watched as (
      select p.user_id, v.path, count(*) filter (where v.seconds < 240) as n
      from public.progress p
      join public.videos v on v.status = 'approved' and v.path like 'by-%' and coalesce(p.data -> 'seen', '[]'::jsonb) ? v.id
      group by p.user_id, v.path
    ),
    totals as (
      select c.path, count(w.user_id) as started, count(w.user_id) filter (where c.n > 0 and w.n = c.n) as finished
      from clips c left join watched w on w.path = c.path group by c.path
    )
    select json_build_object(
      'people', (select count(*) from public.progress),
      'courses', coalesce((select json_agg(json_build_object(
        'path', path,
        'started', case when started >= 5 then started end,
        'finished', case when finished >= 5 then finished end) order by path) from totals), '[]'::json))
  );
end $$;
