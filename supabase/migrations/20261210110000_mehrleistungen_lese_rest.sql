-- =============================================================================
--  rot-f (10.12.2026) · state:mehrleistungen dans app_state_lese_rest — la ligne oubliée du lot Nachtrag terrain
--
--  CONSTAT (banc src/__tests__/m2-audit-serveur/aus-06-08-anciens-constats.test.js, « EIN : personne ne perd une
--  clé connue ») : state:mehrleistungen est née le 08.12 (20261208011700, projekte:nachtrag_terrain_1208). Elle a
--  reçu ses lignes d'ÉCRITURE dans app_state_schreibmatrix (nachtrag, nachtrag_nachweis), mais AUCUNE ligne de
--  LECTURE : ni app_state_lesematrix, ni app_state_lese_rest. Sous read_from["app_state.lesbar_ohne_else"] = "ein"
--  (AUS-06, 20261111429500 — allumé en prod, cf. 20261116140100), une clé sans ligne est fermée à la Dispo, en
--  lecture ET en écriture (app_state_schreibbar → app_state_dispo_schreib_urteil = droit ET app_state_lesbar) :
--  « Mehrleistung melden » et la liste du Projektmanager étaient refusées à tout profil Dispo, master compris.
--
--  CORRECTIF : une ligne, même audience que state:nachtraege, sa sœur du même circuit (« * » = tout profil Dispo,
--  c'est-à-dire ce que le « true » final donnait sous AUS-06 AUS). L'écriture reste jugée par la schreibmatrix
--  (nachtrag / nachtrag_nachweis) et par les portes du repository. Session MA : inchangée (le juge lese_rest est
--  muet hors session Dispo). Aucune donnée réécrite, aucune table neuve, aucune clé neuve. Rejouable.
--
--  Inverse : supabase/rollback/20261210110000_mehrleistungen_lese_rest_inverse.sql (ferme la ligne : l'état d'avant).
-- =============================================================================
do $do$
begin
  if to_regclass('public.app_state_lese_rest') is null then
    raise notice 'rot-f 20261210110000 : app_state_lese_rest absente (AUS-06 non posée) — rien à faire';
    return;
  end if;
  insert into public.app_state_lese_rest (muster, permission, notiz) values
    ('state:mehrleistungen', '*',
     'rot-f (10.12.2026) : née au 20261208011700 (Nachtrag terrain) après la mesure AUS-06 ; même audience que state:nachtraege ; écriture : schreibmatrix nachtrag / nachtrag_nachweis.')
  on conflict (muster) do update set permission = excluded.permission, notiz = excluded.notiz;
end
$do$;
