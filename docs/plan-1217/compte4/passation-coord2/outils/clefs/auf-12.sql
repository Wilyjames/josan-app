update public.app_config set value = value || '{"fix:karte_ruhig_1224":"an","ma:schrift_folgt_1224":"an","fix:josan_planbar_frage_1224":"an"}'::jsonb where key='read_from';
select (select count(*) from jsonb_each_text((select value from public.app_config where key='read_from')) e where e.value='an') as an;
