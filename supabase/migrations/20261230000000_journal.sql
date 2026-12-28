-- A copy of a person's journal and progress photos, only for people who choose to keep one in their account.
create table public.entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  kind text not null check (kind in ('journal', 'photo')),
  day date not null,
  body text not null default '' check (length(body) <= 5000),
  img text check (img like 'data:image/jpeg;base64,%' and octet_length(img) < 400000),
  gone boolean not null default false, -- removed on one device, so other devices remove it too
  at timestamptz not null,
  primary key (user_id, id),
  constraint nothing_is_left_of_a_removed_entry check (not gone or (body = '' and img is null))
);
alter table public.entries enable row level security;
revoke all on public.entries from public, anon, authenticated;
grant select, insert, update, delete on public.entries to authenticated;
create policy "Read my own journal" on public.entries for select to authenticated using ((select auth.uid()) = user_id);
create policy "Write my own journal" on public.entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change my own journal" on public.entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete my own journal" on public.entries for delete to authenticated using ((select auth.uid()) = user_id);

-- The free plan holds 500 MB in all. Pictures stop before that, so that everyone's progress can still be saved.
create function public.room_for_entry() returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.img is not null and (tg_op = 'INSERT' or old.img is null) then
    perform pg_advisory_xact_lock(hashtext('entries' || new.user_id::text));
    if (select count(*) from public.entries where user_id = new.user_id and id <> new.id and img is not null) >= 60 then
      raise exception 'sixty pictures' using errcode = 'P0001';
    end if;
    if pg_total_relation_size('public.entries') > 300000000 then
      raise exception 'no room' using errcode = 'P0001';
    end if;
  end if;
  if tg_op = 'INSERT' and (select count(*) from public.entries where user_id = new.user_id and id <> new.id) >= 3000 then
    raise exception 'too many entries' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.room_for_entry() from public, anon, authenticated;
create trigger room_for_entry before insert or update on public.entries for each row execute function public.room_for_entry();
