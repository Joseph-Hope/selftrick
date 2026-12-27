-- The daily check says how tense someone felt, so the database refuses it too.
alter table public.progress drop constraint health_hints_stay_on_device;
alter table public.progress add constraint health_hints_stay_on_device check (
  not (data ?| array['thoughts', 'focus', 'sessions', 'last', 'log'])
  and not (coalesce(data -> 'prefs', '{}'::jsonb) ?| array['adhd', 'letters', 'calm', 'size', 'night', 'sound'])
);
