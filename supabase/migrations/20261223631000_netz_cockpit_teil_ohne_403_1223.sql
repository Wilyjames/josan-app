-- =============================================================================
-- 20261223631000 · SRV2-SCHNELL (23.12.2026) — LE COCKPIT EN LECTURE NE REND PLUS 403 À UN PROFIL SANS FONCTION DU RÉSEAU
-- (QM, LN-Manager, …) : il rend {"darf": false}. SOUS read_from["fix:403_cockpit_1223"] = "an" SEULEMENT.
-- =============================================================================
-- CONSTAT : netz_cockpit_teil() est appelée à l'ouverture par tout profil du bureau hors direction (cockpitAlleDarf) ;
--   son juge (netz_leitstand) refuse 42501 un compte sans fonction. Qui a une fonction, seul le serveur le sait
--   (tagesbericht_funktion_abteilungen) : le client ne peut pas décider avant d'appeler.
-- CE QUE CE FICHIER POSE : une greffe autour de l'appel du juge, comme 20261218560000. Le juge est le même et joué une
--   seule fois ; son refus devient la réponse {"darf": false}, sans aucune donnée. Aucun droit changé ; tout autre
--   refus (55000 : clés du réseau éteintes) remonte tel quel. Clé AUS : le corps d'aujourd'hui.
-- ORDRE : l'app qui comprend « darf: false » D'ABORD (cockpitAlle.js), la clé ENSUITE. Une app plus ancienne écrirait
--   « Cockpit: nicht gelesen. » à la place de rien.
-- INVERSE : supabase/rollback/20261223631000_netz_cockpit_teil_ohne_403_1223_inverse.sql (la clé d'abord : l'effet
--   s'arrête tout de suite).
-- BANC : src/__tests__/srv2-schnell2-1223/cockpit-ohne-403.test.js
-- =============================================================================
do $do$
declare
  v_oid regprocedure := to_regprocedure('public.netz_cockpit_teil()');
  v_def text; v_n int;
  c_alt constant text := $q$  l := public.netz_leitstand(null);$q$;
  c_neu constant text := $q$  -- 631000 FIX-403 : sous read_from["fix:403_cockpit_1223"] = "an", le refus du juge devient {"darf": false}
  begin
  l := public.netz_leitstand(null);
  exception when insufficient_privilege then
    if coalesce((select c.value ->> 'fix:403_cockpit_1223' from public.app_config c where c.key = 'read_from'), '') = 'an' then
      return jsonb_build_object('darf', false);
    end if;
    raise;
  end;$q$;
begin
  if v_oid is null then raise notice '631000 : netz_cockpit_teil() absente — rien'; return; end if;
  v_def := pg_get_functiondef(v_oid);
  if position('631000 FIX-403' in v_def) > 0 then return; end if;
  v_n := (length(v_def) - length(replace(v_def, c_alt, ''))) / length(c_alt);
  if v_n <> 1 then
    raise warning '631000 : l''appel du juge trouvé % fois (attendu : 1) — rien n''est changé', v_n; return;
  end if;
  execute replace(v_def, c_alt, c_neu);
end
$do$;
