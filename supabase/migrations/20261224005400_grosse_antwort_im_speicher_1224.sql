-- =============================================================================
-- 20261224005400 · Z1 (24.12.2026, compte 4, audit du serveur V4) : UNE GRANDE RÉPONSE RESTE EN MÉMOIRE.
-- ÉCRITE SEULEMENT : COORD la pose. Aucune réponse ne change, aucun droit, aucune donnée.
--
-- CONSTAT (production : 433 Go de fichiers temporaires depuis le 22.10. ; banc PostgreSQL 17) : une fonction qui rend des lignes range sa
--   réponse avant de la donner. Au-delà de work_mem (4 à 7 Mo), elle part dans un fichier : 8,3 Mo écrits puis relus à CHAQUE lecture de
--   state:dokumente. Mesuré au banc : 138 → 114 ms, fichiers temporaires : 1 par appel → 0.
-- CORRECTIF : work_mem = 32 Mo pour ces deux lectures seulement (comme 20261216100900 pour les documents). C'est un plafond, pas une réserve.
-- ATTENTION : un « create or replace function » ultérieur sans « set work_mem » retire ce réglage : le reposer dans la nouvelle définition.
-- ROLLBACK : supabase/rollback/20261224005400_grosse_antwort_im_speicher_1224_inverse.sql
-- =============================================================================
do $wm$
declare f text;
begin
  foreach f in array array['public.kv_zeilen_lesen(text[])', 'public.kv_tabellen_lesen(text[])'] loop
    if to_regprocedure(f) is null then raise warning 'Z1 20261224005400 : % fehlt', f; continue; end if;
    execute format('alter function %s set work_mem = %L', f, '32MB');
  end loop;
end
$wm$;
