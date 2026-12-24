-- =============================================================================
-- 20261224011800 · Z1 (24.12.2026, compte 4, audit du serveur V5) : LES REMPLAÇANTS D'UNE SCHICHT, SANS RELIRE CHAQUE NOM DES MILLIERS DE FOIS.
-- ÉCRITE SEULEMENT : COORD la pose, sans ordre imposé. Aucune clé.
--
-- CONSTAT (production, 24.12., de 16:48 à 17:50 UTC) : zwilling_ersatz_optionen, 57 appels, 621 ms en moyenne, 35 s en une heure.
--   La liste des Mitarbeiter est décrite une fois dans la requête, mais PostgreSQL la recopiait dans chaque comparaison : le nom de chaque
--   personne était nettoyé de nouveau pour chaque case nommée de la semaine, cinq fois (banc, 120 personnes et 540 cases : 73 500 fois par appel).
-- CORRECTIF : la liste est calculée une fois et gardée (`materialized`). Banc : 922 → 170 ms.
-- CE QUI NE CHANGE PAS : la réponse, au caractère ; gardes, droits, signature, volatilité, SECURITY DEFINER, search_path.
-- ROLLBACK : supabase/rollback/20261224011800_ersatz_optionen_schnell_1224_inverse.sql
-- BANC : src/__tests__/serveur-1224/ersatz-optionen-schnell-pglite.test.js
-- =============================================================================
do $z1$
declare
  v_alt constant text := $a$), mitarbeiter as (
    select m.n,$a$;
  v_neu constant text := $b$), mitarbeiter as materialized (   -- 20261224011800 : chaque nom nettoyé une fois
    select m.n,$b$;
  v_def text;
begin
  if to_regprocedure('public.zwilling_ersatz_optionen(text,integer,integer,integer)') is null then raise warning 'Z1 20261224011800 : zwilling_ersatz_optionen fehlt'; return; end if;
  v_def := pg_catalog.pg_get_functiondef(to_regprocedure('public.zwilling_ersatz_optionen(text,integer,integer,integer)'));
  if position(v_neu in v_def) > 0 then return; end if;   -- déjà posée
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then
    raise warning 'Z1 20261224011800 : zwilling_ersatz_optionen n''est pas le corps attendu, laissée telle quelle'; return;
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
