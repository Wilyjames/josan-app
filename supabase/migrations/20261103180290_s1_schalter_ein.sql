-- =============================================================================
-- LOT S1 SÉCURITÉ (03.11.2026) — LES INTERRUPTEURS EIN. À poser APRÈS le test
-- staging de 20261103180000 (Inhaber). Rejouable.
--  · la session Mitarbeiter ne lit que sa liste blanche (lesen_scharf) ;
--  · un profil Dispo n'écrit pas une clé sans ligne de matrice / lacune /
--    Ergänzung, ni une clé qu'il ne lit pas (schreiben_scharf) ;
--  · les lignes S1 de la Lesematrix et state:eventlog* s'arment.
-- Banc : src/__tests__/s1/s1-rls-fermer-pglite.test.js (EIN = ce fichier).
-- ROLLBACK (instantané, sans migration) :
--   update public.app_state_ma_schalter set lesen_scharf = false;
--   update public.app_state_matrix_schalter set schreiben_scharf = false;
--   update public.app_state_lesematrix set scharf = false where notiz like 'S1 %' or grundschluessel = 'state:eventlog*';
-- =============================================================================
do $do$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'app_state_ma_schalter' and column_name = 'lesen_scharf') then
    update public.app_state_ma_schalter set lesen_scharf = true;
  else
    raise notice 'S1 EIN : app_state_ma_schalter.lesen_scharf fehlt (Welt ohne Phase 1 / ohne 20261103180000)';
  end if;
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'app_state_matrix_schalter' and column_name = 'schreiben_scharf') then
    update public.app_state_matrix_schalter set schreiben_scharf = true;
  end if;
  if to_regclass('public.app_state_lesematrix') is not null then
    update public.app_state_lesematrix set scharf = true
     where notiz like 'S1 %' or grundschluessel = 'state:eventlog*';
  end if;
end
$do$;
