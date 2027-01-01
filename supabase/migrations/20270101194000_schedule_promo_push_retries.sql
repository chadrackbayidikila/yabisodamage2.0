select cron.schedule(
  'retry-promo',
  '*/5 * * * *',
  $$ select net.http_post(
    url := 'https://scpsiqejnhxfzieklqeq.supabase.co/functions/v1/promo-push',
    body := '{"retry":true}'::jsonb
  ); $$
);