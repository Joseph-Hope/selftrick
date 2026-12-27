-- Short videos are often filmed upright, so the player needs to know the shape.
alter table public.videos add column tall boolean not null default false;
