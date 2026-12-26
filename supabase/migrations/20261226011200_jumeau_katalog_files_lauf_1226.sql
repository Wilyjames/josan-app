-- =============================================================================
-- 20261226011200_jumeau_katalog_files_lauf_1226 · LOTS-RESTES — DELTA après 20261216400000 (en prod, jamais réécrite ; liste des
-- deltas : scripts/adapt-jumeau-1216/deltas-1218.mjs). Même modèle que 20261218460000.
-- Le code : « Files: Lauf » (src/lib/files.js) n'est pas un geste d'une personne. C'est le renvoi automatique d'un fichier en attente ;
-- la personne fait « Files: Save File » (lib_files#1), qui reste. Le scan ne le lit plus (NACHSENDEN, scripts/ablaeufe-1216/code-scannen.mjs).
--  · jumeau_katalog_1216 : la ligne (lib_files, 3) est retirée SEULEMENT si plus rien ne la cite (signale_v2_plan.ablauf,
--    netz_motor_stufen.element, netz_schutz_klassen.element : « lib_files#3 »). Encore citée → elle RESTE (notice).
--    L'Ablauf « Files » garde ses pas 1 et 2 : ce qui cite l'Ablauf entier reste valable.
-- Données du catalogue seulement ; aucune fonction, aucun schéma, aucune clé, aucune paie, aucun fichier d'une personne. Idempotente.
-- Inverse : supabase/rollback/20261226011200_jumeau_katalog_files_lauf_1226_inverse.sql (la ligne revient).
-- Banc : src/lib/zwilling/__tests__/jumeau-files-lauf-1226-pglite.test.js
-- =============================================================================
do $files_lauf$
declare
  zitiert boolean := false;
  n_weg int := 0;
begin
  if to_regclass('public.jumeau_katalog_1216') is null then return; end if;
  -- chaque table dans son propre « if » : une table absente n'est jamais préparée
  if to_regclass('public.signale_v2_plan') is not null then
    zitiert := zitiert or exists (select 1 from public.signale_v2_plan p where p.ablauf = 'lib_files#3');
  end if;
  if to_regclass('public.netz_motor_stufen') is not null then
    zitiert := zitiert or exists (select 1 from public.netz_motor_stufen s where s.art = 'schritt' and s.element = 'lib_files#3');
  end if;
  if to_regclass('public.netz_schutz_klassen') is not null then
    zitiert := zitiert or exists (select 1 from public.netz_schutz_klassen s where s.art = 'schritt' and s.element = 'lib_files#3');
  end if;
  if not zitiert then
    delete from public.jumeau_katalog_1216 k where k.ablauf_id = 'lib_files' and k.nr = 3 and k.titel = 'Files: Lauf';
    get diagnostics n_weg = row_count;
  end if;
  raise notice '1226011200 : % ligne(s) retirée(s)%', n_weg, case when zitiert then ', ligne encore citée gardée' else '' end;
end
$files_lauf$;
