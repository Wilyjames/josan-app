-- =============================================================================
-- INVERSE de 20261220700000_v2_pilot_passage_1220 (lot 26, compte 3, 20.12.2026).
-- NOM PROPOSÉ : supabase/rollback/20261220700000_v2_pilot_passage_1220_inverse.sql — posé par COORD2 seulement.
-- Retire EXACTEMENT ce que la migration a créé (table, politiques, déclencheur, 5 fonctions, ligne tabellen_klassen).
-- Les validations posées (point, oui/non, profil, compte, heure ; aucun nom, aucun montant) partent avec la table.
-- Idempotent : une 2e exécution ne change rien. Aucune fonction ni table existante touchée.
-- =============================================================================
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'v2_pilot_passage_validierung';
end
$kl$;
drop table if exists public.v2_pilot_passage_validierung;   -- emporte politiques, index et déclencheur
drop function if exists public.v2_pilot_passage_stempel();
drop function if exists public.v2_pilot_passage_darf(text);
drop function if exists public.v2_pilot_passage_sieht();
drop function if exists public.v2_pilot_passage_profil(text);
drop function if exists public.v2_pilot_passage_an();
