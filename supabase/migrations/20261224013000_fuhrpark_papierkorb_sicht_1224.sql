-- =============================================================================
-- 20261224013000 · JUMEAU-3 (24.12.2026) — LA CORBEILLE DU FUHRPARK RESTE CHEZ
-- QUI LIT TOUT LE FUHRPARK.
--
-- Le client range ce qu'on supprime dans state:fuhrpark.papierkorb (clé
-- fuhrpark:papierkorb_1224) : polices, Kfz-Kosten, pièces, voitures. La part
-- « dispo » de cette clé RETIRE des champs nommés ; un champ neuf y serait donc
-- visible de tous les profils du bureau, coûts compris. Ici il est retiré,
-- sauf pour fuhrpark.voll_lesen (qui lit déjà la ligne entière).
-- La part du Mitarbeiter est une liste blanche : rien à y faire.
--
-- Trois endroits portent la même liste : la spec en vigueur, l'état d'avant gardé
-- pour le retour (fuhrpark_fs_vorher) et la fonction qui la récrit à chaque
-- bascule (fuhrpark_fs_anwenden). Les trois reçoivent la même règle.
-- Rejouable. Aucune donnée de la maison touchée, aucun droit changé.
-- À POSER AVANT d'allumer la clé. Retour : le fichier …_inverse.sql du dossier
-- supabase/rollback.
-- =============================================================================
do $do$
declare
  v_regel constant jsonb := '{"recht": "fuhrpark.voll_lesen", "pfade": [["papierkorb"]]}'::jsonb;
  v_def text;
  v_alt text := E'                                  ''pfade'', ''[["fahrzeugAnfragen"]]''::jsonb),\n';
  v_neu text := v_alt || E'               jsonb_build_object(''recht'', ''fuhrpark.voll_lesen'', ''pfade'', ''[["papierkorb"]]''::jsonb),\n';
begin
  update public.app_state_eigen_spec
     set spec = jsonb_set(spec, '{dispo,ohne}', (spec #> '{dispo,ohne}') || v_regel)
   where grundschluessel = 'state:fuhrpark' and jsonb_typeof(spec #> '{dispo,ohne}') = 'array'
     and not (spec #> '{dispo,ohne}') @> jsonb_build_array(v_regel);
  if to_regclass('public.fuhrpark_fs_vorher') is not null then
    update public.fuhrpark_fs_vorher
       set dispo = jsonb_set(dispo, '{ohne}', (dispo -> 'ohne') || v_regel)
     where id = 1 and jsonb_typeof(dispo -> 'ohne') = 'array' and not (dispo -> 'ohne') @> jsonb_build_array(v_regel);
  end if;
  if to_regprocedure('public.fuhrpark_fs_anwenden()') is null then return; end if;
  v_def := pg_get_functiondef('public.fuhrpark_fs_anwenden()'::regprocedure);
  if position('[["papierkorb"]]' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'papierkorb fuhrpark : le motif « fahrzeugAnfragen » de fuhrpark_fs_anwenden est introuvable ou multiple' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
