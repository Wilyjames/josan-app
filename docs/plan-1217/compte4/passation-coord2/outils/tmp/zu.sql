select jsonb_build_object(
 'offen_buero', (select count(*) from public.notifications where an like 'dispo:%' and zurueckgezogen_am is null and bestaetigt_am is null),
 'glocken_ma_offen', (select count(*) from public.notifications where an not like 'dispo:%' and zurueckgezogen_am is null and bestaetigt_am is null),
 'fenster_offen', (select count(*) from public.zwilling_auftraege where status in ('faellig','reserviert','wartet_ja','vorschlag')),
 'status', (select jsonb_object_agg(status, n) from (select status, count(*) n from public.zwilling_auftraege group by 1) x),
 'arbeitsunfall', (select value->>'ma:arbeitsunfall' from public.app_config where key='read_from'),
 'sieben', (select value->>'glocke:erledigt_sieben_1223' from public.app_config where key='read_from'))
