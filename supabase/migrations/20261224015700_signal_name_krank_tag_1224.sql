-- =============================================================================
-- 20261224015700 · Z1 (24.12.2026, compte 4, demandé par COORD) : LE SERVEUR CONNAÎT LE NOM DE LA CLOCHE « Trotz Krankmeldung gearbeitet ».
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224015200. Aucune clé.
--
-- CONSTAT : l'app écrit cette cloche (durchfuehrung/krankTag1224.js) et la nomme ; signal_namen_1223 ne la connaissait pas : dans une Sammelmeldung elle serait « Weitere Meldung ».
-- CORRECTIF : une ligne de plus dans la liste des noms. Le reste du corps est celui de la base.
-- ROLLBACK : supabase/rollback/20261224015700_signal_name_krank_tag_1224_inverse.sql
-- BANC : src/modules/signale1216/__tests__/signal-name-server-1223-pglite.test.js
-- =============================================================================
do $z1$
declare
  v_def text;
  v_alt text := $a$    ('krankmeldung_neu', 'Krankmeldung eingegangen', false),
$a$;
  v_neu text := $b$    ('krank_tag_gearbeitet', 'Trotz Krankmeldung gearbeitet', false),
    ('krankmeldung_neu', 'Krankmeldung eingegangen', false),
$b$;
begin
  if to_regprocedure('public.signal_namen_1223()') is null then raise exception '20261224015700 : signal_namen_1223 fehlt'; end if;
  v_def := replace(pg_get_functiondef('public.signal_namen_1223()'::regprocedure), E'\r', '');   -- fins de ligne Windows : comparé et rendu sans elles
  if position('(''krank_tag_gearbeitet'',' in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise exception '20261224015700 : Anker nicht genau einmal : nichts geändert'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
