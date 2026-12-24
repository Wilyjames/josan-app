update public.app_config set value = value || '{"perf:ma_heute_sofort_1223":"an","ma:entwurf_bleibt_1224":"an","fix:frist_kunde_1222":"an"}'::jsonb where key='read_from';
select (select count(*) from jsonb_each_text((select value from public.app_config where key='read_from')) e where e.value='an') as an;
