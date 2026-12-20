-- INVERSE de concept-v2-dossier-statistik-1220.sql (BESOIN COORD2, lot 12, compte 3, 20.12.2026). À poser en
-- supabase/rollback/<même nom que la migration>_inverse.sql. Retire les fonctions ; la table reste (nie löschen), sans aucun accès.
drop function if exists public.zwilling_entscheidung_bezuege_lesen(text[]);
drop function if exists public.zwilling_entscheidung_bezug_setzen(text, text, numeric, text, uuid, uuid);
drop function if exists public.v2_dossier_statistik_an();
