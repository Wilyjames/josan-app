-- =============================================================================
-- 20261113433160 · GEL 39 (correction du train 38, décision M4 11:08Z ; A.mig, 14.11.2026, ordre du propriétaire relayé par CTRL 10:57Z) —
-- ORPHELINS A2' : la marque app_state_datei_waise est recalculée CHAQUE HEURE (pg_cron).
-- =============================================================================
-- CONSTAT : 20261113432750 a posé app_state_datei_waisen_berechnen() (service_role seulement, rend des
--   compteurs, n'efface rien), mais aucun job ne l'appelle : sans calcul, l'allumage n°5
--   (read_from["app_state.datei_waise_eng"] = "ein") lirait des marques absentes ou anciennes.
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée métier touchée ; AUCUNE fonction neuve) :
--   un job pg_cron « waisen-berechnen-stuendlich » à la minute 23 de chaque heure (minute décalée : pas sur
--   :00, loin des jobs de :00/:15/:30/:45). Le job ne calcule QUE si app_state_datei_waise_an() (432750) est vrai :
--   sous AUS (aujourd'hui) il ne lit rien d'autre que app_config et ne fait rien. Coût sous AUS : une lecture
--   par clé primaire par heure.
--   Sans pg_cron (banc PGlite) : NOTICE, rien (comme 20261112402130).
-- ALLUMAGE : n°5 (datei_waise_eng) → la marque est calculée au plus tard 1 h après, puis n°6.
-- ROLLBACK : select cron.unschedule('waisen-berechnen-stuendlich');
-- Banc : src/__tests__/t39-cron/waisen-stuendlich-pglite.test.js.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.schedule('waisen-berechnen-stuendlich', '23 * * * *',
      $job$ select public.app_state_datei_waisen_berechnen() where public.app_state_datei_waise_an() $job$);
  else
    raise notice 'pg_cron absent — job "waisen-berechnen-stuendlich" à activer au staging/prod.';
  end if;
end $$;
