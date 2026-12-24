update public.app_config set value = value || '{"fix:monat_ungelesen_1224":"an","netz:lese_bremse_1224":"an","seite:ein_block_1224":"an"}'::jsonb where key='read_from';
select (select count(*) from jsonb_each_text((select value from public.app_config where key='read_from')) e where e.value='an') as an;
