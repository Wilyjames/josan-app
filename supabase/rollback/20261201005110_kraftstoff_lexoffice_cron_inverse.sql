-- =============================================================================
-- INVERSE de 20261201005110_kraftstoff_lexoffice_cron.sql — M9, 01.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. À jouer AVANT l'inverse de 20261201005100.
-- REFUSE (55000) tant que read_from["kraftstoff:lexoffice_1201"] = "an" : éteindre d'abord.
-- Retire le job pg_cron « kraftstoff-lexoffice » s'il existe ; sans pg_cron, rien. Rien d'autre. Rejouable.
-- =============================================================================
do $$
begin
  if coalesce((select value->>'kraftstoff:lexoffice_1201' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261201005110 refusé : kraftstoff:lexoffice_1201 est an' using errcode = '55000';
  end if;
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'kraftstoff-lexoffice') then
    perform cron.unschedule('kraftstoff-lexoffice');
  end if;
end $$;
