-- Runs the video search every day at 03:00 in Nairobi (midnight UTC). Kept out of migrations/ because the tests have no scheduler.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('find-videos', '0 0 * * *', $$
  select net.http_post(url := 'https://xuuezservookckibnfam.supabase.co/functions/v1/find-videos', body := '{}'::jsonb, timeout_milliseconds := 60000);
$$);
