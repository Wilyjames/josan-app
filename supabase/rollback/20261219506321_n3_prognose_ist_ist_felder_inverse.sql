-- =============================================================================
-- INVERSE de 20261219506321_n3_prognose_ist_ist_felder.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- REFUSE (55000) si une ligne porte déjà une valeur dans ist_art, regel_version ou quellen : une définition d'Ist gardée est
-- une donnée ; la retirer est une décision humaine à part, hors de l'inverse. Sinon retire les trois colonnes (toutes nulles :
-- aucune donnée perdue) et leurs contraintes. Aucun droit touché (GRANT, RLS, policy, fonctions : inchangés).
-- =============================================================================
do $inv$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'n3_prognose_ist' and column_name = 'ist_art')
     and exists (select 1 from public.n3_prognose_ist where ist_art is not null or regel_version is not null or quellen is not null) then
    raise exception 'Inverse 20261219506321 refusé : des prévisions portent déjà leur Ist' using errcode = '55000';
  end if;
end
$inv$;

alter table public.n3_prognose_ist
  drop column if exists ist_art,
  drop column if exists regel_version,
  drop column if exists quellen;
