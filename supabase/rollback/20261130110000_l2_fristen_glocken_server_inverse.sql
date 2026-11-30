-- =============================================================================
-- INVERSE de 20261130110000_l2_fristen_glocken_server.sql — M3 lot L2, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Retrait IMMÉDIAT sans rien jouer : laisser (ou remettre) les deux clés read_from absentes —
--   update public.app_config set value = value - 'material:miete_glocke_server_1130'
--     - 'notation:stellungnahme_erinnerung_1130' where key = 'read_from';
--   le tick tourne alors à vide (ni pose, ni retrait).
-- Retrait COMPLET : le job puis les cinq fonctions (dont les deux juges de date). Aucune autre fonction n'est touchée.
-- Les cloches déjà posées restent (jamais de DELETE) ; pour les retirer de la cloche :
--   update public.notifications set zurueckgezogen_am = now()
--    where zurueckgezogen_am is null
--      and typ in ('material_miete_rueckgabe_faellig', 'material_miete_kaution_offen',
--                  'stellungnahme_erinnerung', 'stellungnahme_ohne_antwort');
-- Rejouable.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'l2-fristen-glocken') then
    perform cron.unschedule('l2-fristen-glocken');
  end if;
end $$;
drop function if exists public.l2_fristen_glocken_ticken(timestamptz);
drop function if exists public._l2_stellungnahme_soll(jsonb, timestamptz, boolean);
drop function if exists public._l2_miete_soll(jsonb, timestamptz);
drop function if exists public._l2_berliner_tag(text);
drop function if exists public._l2_tag(text);
