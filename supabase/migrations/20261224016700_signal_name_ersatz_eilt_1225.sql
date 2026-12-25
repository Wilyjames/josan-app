-- =============================================================================
-- 20261224016700 · Z1 (25.12.2026, compte 4) : LE SERVEUR CONNAÎT LE NOM DE LA CLOCHE « Ersatz jetzt entscheiden ».
-- ÉCRITE SEULEMENT : COORD la pose, après 20261224015700. Aucune clé.
--
-- CONSTAT : l'app écrit cette cloche (zwillingNacht/sofortStufe.js) et la nomme ; signal_namen_1223 ne la connaissait pas : dans une Sammelmeldung elle serait « Weitere Meldung ».
-- CORRECTIF : une ligne de plus dans la liste des noms. Le reste du corps est celui de la base.
-- ROLLBACK : supabase/rollback/20261224016700_signal_name_ersatz_eilt_1225_inverse.sql
-- BANC : src/modules/signale1216/__tests__/signal-name-server-1223-pglite.test.js
-- =============================================================================
do $z1$
declare
  v_def text;
  v_alt text := $a$    ('ersatz_information', 'Ersatz eingeplant', true),
$a$;
  v_neu text := $b$    ('ersatz_eilt', 'Ersatz jetzt entscheiden', false),
    ('ersatz_information', 'Ersatz eingeplant', true),
$b$;
begin
  if to_regprocedure('public.signal_namen_1223()') is null then raise exception '20261224016700 : signal_namen_1223 fehlt'; end if;
  v_def := replace(pg_get_functiondef('public.signal_namen_1223()'::regprocedure), E'\r', '');   -- fins de ligne Windows : comparé et rendu sans elles
  if position('(''ersatz_eilt'',' in v_def) > 0 then return; end if;
  if length(v_def) - length(replace(v_def, v_alt, '')) <> length(v_alt) then raise exception '20261224016700 : Anker nicht genau einmal : nichts geändert'; end if;
  execute replace(v_def, v_alt, v_neu);
end
$z1$;
