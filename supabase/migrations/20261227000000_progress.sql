-- One row for each person: everything Selftrick saves to their account.
create table public.progress (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  rev integer not null default 1 check (rev > 0),
  constraint data_is_object check (jsonb_typeof(data) = 'object'),
  constraint data_is_small check (octet_length(data::text) < 2000000),
  -- ADHD mode, reading settings and parked thoughts could hint at someone's health, so the database refuses them.
  constraint health_hints_stay_on_device check (
    not (data ?| array['thoughts', 'focus', 'sessions', 'last'])
    and not (coalesce(data -> 'prefs', '{}'::jsonb) ?| array['adhd', 'letters', 'calm', 'size', 'night', 'sound'])
  )
);

alter table public.progress enable row level security;
revoke all on public.progress from public, anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;

create policy "Read my own progress" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Save my own progress" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change my own progress" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete my own progress" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

-- Deletes the account of the person who asks, and their row with it. It takes no input, so it cannot reach anyone else.
create function public.delete_my_account() returns void
language sql security definer set search_path = ''
as $$ delete from auth.users where id = (select auth.uid()) $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
