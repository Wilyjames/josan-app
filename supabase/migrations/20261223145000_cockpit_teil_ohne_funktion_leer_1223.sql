-- =============================================================================
-- 20261223145000 · C2-ROLLEN16 (23.12.2026) — LE COCKPIT DES ABLÄUFE NE FAIT PLUS DE 403 CHEZ UN PROFIL SANS FONCTION.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : qui ne voyait rien ne voit toujours rien.
--
-- CONSTAT (app montée, base inventée) : chaque ouverture de « Tagesbericht » par Teamleiter, Verwaltung, LN-Management, Material …
--   appelle netz_cockpit_teil ; un compte qui ne porte aucune fonction reçoit 42501, donc un 403 rouge en console, et l'écran cache la carte.
-- CORRECTIF : le même refus, en réponse : {"fehler": …, "code": "42501"}. L'app déjà en ligne lit ces deux champs (istFehler,
--   NetzCockpitLesen.jsx) et cache la carte comme avant. Les autres erreurs (55000 clé éteinte) remontent telles quelles.
-- GARDE : si la ligne attendue n'est pas là une seule fois, rien n'est changé et un avertissement le dit.
-- ROLLBACK : supabase/rollback/20261223145000_cockpit_teil_ohne_funktion_leer_1223_inverse.sql
-- BANC : src/modules/tagesbericht/__tests__/netz-t11-1204-pglite.test.js (A⑧)
-- =============================================================================
do $r16$
declare
  v_alt  constant text := 'l := public.netz_leitstand(null);';
  v_neu  constant text := 'begin l := public.netz_leitstand(null); exception when insufficient_privilege then return jsonb_build_object(''fehler'', sqlerrm, ''code'', ''42501''); end;';
  v_def  text;
begin
  if to_regprocedure('public.netz_cockpit_teil()') is null then raise warning '20261223145000 : netz_cockpit_teil() manque, rien à faire'; return; end if;
  v_def := pg_get_functiondef('public.netz_cockpit_teil()'::regprocedure);
  if position(v_neu in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_alt, ''))) <> length(v_alt) then
    raise warning '20261223145000 : corps inattendu de netz_cockpit_teil(), laissé tel quel'; return;
  end if;
  execute replace(v_def, v_alt, v_neu);   -- create or replace : propriétaire et droits gardés
end $r16$;
