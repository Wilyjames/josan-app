-- =============================================================================
-- 20261128270000 · M3 audit FG (28.11.2026) — LES PARTS MA DE LA FAHRGEMEINSCHAFT SANS REPLI PAR LE NOM
-- QUAND LE NOM EST PORTÉ PAR DEUX FICHES ACTIVES.
-- =============================================================================
-- CONSTAT (code + pglite, monde aux droits de production) :
--   read_from["ma:homonym_kein_namensrueckfall"] = "an" en production (lu 28.11, lecture seule). A22
--   (20261113433730) n'a greffé la règle « un nom non unique ne sert plus de repli » (app_state_a22_name_ok,
--   resserrée aux fiches ACTIVES par 20261128090000) que dans app_state_ma_kvd_nk_sicht et
--   app_state_ma_wkarte_sicht. Les trois parts FG (r35, 20261029180600 / 20261029180700) reconnaissent
--   « sa » Fahrt par l'id OU par le nom (app_state_ma_ich) : deux Mitarbeiter actifs homonymes lisaient
--   chacun la Fahrt / la Fahrgemeinschaft de l'autre EN ENTIER (Fahrer, Mitfahrer, Abfahrtsort =
--   Wohnadresse, Treffpunkt) et ses signalements. Les Fahrten et Fahrgemeinschaften portent toujours
--   fahrerId / fahrer.maId / mitfahrer[].maId (relevé staging : 0 entrée sans id) ; les problèmes ne
--   portent que `von` (le nom).
-- CE QUE CE FICHIER POSE (rejouable, aucune donnée, aucun déclencheur, droits inchangés) :
--   les trois corps ACTUELS de production (pg_get_functiondef, 28.11), avec en tête la même greffe que A22 :
--   « if p_name is not null and not app_state_a22_name_ok(p_name) then p_name := null ». STABLE au lieu
--   d'IMMUTABLE (la greffe lit mitarbeiter et app_config). Seul appelant : app_state_ma_projektion
--   (SECURITY DEFINER) ; aucune n'est exécutable par anon / authenticated (inchangé).
--   Effet AN + homonyme actif : Fahrten / FG → par l'id seulement (les siennes restent) ; problèmes au nom
--   → part vide (fail-closed, comme nk ; le signalement s'écrit toujours : einblenden garde le caché).
--   Nom unique, homonyme inactif ou clé AUS : octet pour octet comme avant.
-- ROLLBACK : rejouer les corps de 20261029180600 (fahrgem) et 20261029180700 (fahrt, fg_probleme).
-- BANC : src/modules/fahrgemeinschaft/__tests__/fg-homonym-kein-namensrueckfall-pglite.test.js.
-- =============================================================================

create or replace function public.app_state_ma_fahrgem_sicht(p_wert jsonb, p_id text, p_name text)
 returns jsonb
 language plpgsql
 stable
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if p_name is not null and not public.app_state_a22_name_ok(p_name) then p_name := null; end if;   -- 1128270000 FG
  if jsonb_typeof(p_wert) is distinct from 'object' or jsonb_typeof(p_wert -> 'fahrgemeinschaften') is distinct from 'array' then
    return case when jsonb_typeof(p_wert) = 'object' then jsonb_build_object('fahrgemeinschaften', '[]'::jsonb) else p_wert end;
  end if;
  return jsonb_build_object('fahrgemeinschaften', coalesce((select jsonb_agg(case
           when jsonb_typeof(f.e) <> 'object' then f.e
           when public.app_state_ma_ich(f.e -> 'fahrer', array['maId'], array['name'], p_id, p_name)
             or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(f.e -> 'mitfahrer') = 'array'
                                                                then f.e -> 'mitfahrer' else '[]'::jsonb end) m
                         where public.app_state_ma_ich(m, array['maId'], array['name'], p_id, p_name))
           then f.e
                || (select coalesce(jsonb_object_agg(feld, (select coalesce(jsonb_object_agg(k, case
                           when k = coalesce(p_id, '#') or public.app_state_ma_namensschluessel(k) = p_name then v
                           when jsonb_typeof(v) = 'object' then v - 'grund' else v end), '{}'::jsonb)
                         from jsonb_each(f.e -> feld) y(k, v))), '{}'::jsonb)
                      from unnest(array['absagen', 'empfangZurueckgezogen']) feld
                     where jsonb_typeof(f.e -> feld) = 'object')
           else public.app_state_ma_nur(f.e, array['id', 'datum', 'baustelle', 'zielOrt', 'abfahrtZeit', 'uhrzeit', 'status', 'plaetze'])
                || jsonb_build_object('freiePlaetze', greatest(0,
                     coalesce(case when (f.e ->> 'plaetze') ~ '^\d+(\.\d+)?$' then (f.e ->> 'plaetze')::numeric end, 0)
                     - coalesce(case when jsonb_typeof(f.e -> 'mitfahrer') = 'array' then jsonb_array_length(f.e -> 'mitfahrer') end, 0)))
         end order by f.n) from jsonb_array_elements(p_wert -> 'fahrgemeinschaften') with ordinality f(e, n)), '[]'::jsonb));
end;
$function$;

create or replace function public.app_state_ma_fahrt_sicht(p_wert jsonb, p_id text, p_name text)
 returns jsonb
 language plpgsql
 stable
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if p_name is not null and not public.app_state_a22_name_ok(p_name) then p_name := null; end if;   -- 1128270000 FG
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  return jsonb_build_object('fahrten', coalesce((select jsonb_agg(f.e order by f.n)
           from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'fahrten') = 'array' then p_wert -> 'fahrten' else '[]'::jsonb end)
                with ordinality f(e, n)
          where public.app_state_ma_ich(f.e, array['fahrerId'], array['fahrerName'], p_id, p_name)
             or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(f.e -> 'mitfahrer') = 'array'
                                                                then f.e -> 'mitfahrer' else '[]'::jsonb end) m
                         where public.app_state_ma_ich(m, array['maId'], array['name'], p_id, p_name))), '[]'::jsonb));
end;
$function$;

create or replace function public.app_state_ma_fg_probleme_sicht(p_wert jsonb, p_id text, p_name text)
 returns jsonb
 language plpgsql
 stable
 set search_path to 'public', 'pg_temp'
as $function$
begin
  if p_name is not null and not public.app_state_a22_name_ok(p_name) then p_name := null; end if;   -- 1128270000 FG
  if jsonb_typeof(p_wert) is distinct from 'object' then return p_wert; end if;
  return jsonb_build_object('probleme', coalesce((select jsonb_agg(f.e order by f.n)
           from jsonb_array_elements(case when jsonb_typeof(p_wert -> 'probleme') = 'array' then p_wert -> 'probleme' else '[]'::jsonb end)
                with ordinality f(e, n)
          where public.app_state_ma_ich(f.e, null, array['von'], p_id, p_name)), '[]'::jsonb));
end;
$function$;

revoke all on function public.app_state_ma_fahrgem_sicht(jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_fahrt_sicht(jsonb, text, text) from public, anon, authenticated;
revoke all on function public.app_state_ma_fg_probleme_sicht(jsonb, text, text) from public, anon, authenticated;
