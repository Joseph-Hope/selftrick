-- Runs the video search every day at 11:30 in Nairobi (08:30 UTC), just after YouTube's free daily limit starts again.
-- Kept out of migrations/ because the tests have no scheduler. Running it again replaces the old schedule.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('find-videos', '30 8 * * *', $$
  select net.http_post(url := 'https://xuuezservookckibnfam.supabase.co/functions/v1/find-videos', body := '{}'::jsonb, timeout_milliseconds := 150000);
$$);
