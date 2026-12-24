-- =============================================================================
-- 20261223666000 · SRV2-SCHNELL (24.12.2026, compte 4) — DEUX LECTURES DU ZWILLING RENDENT DE NOUVEAU « VIDE » AU LIEU D'UNE ERREUR 403.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE : un compte refusé ne reçoit toujours aucune donnée.
--
-- CONSTAT : 20261218560000 (clé fix:403_rest_1218) rend une forme vide à un compte que la garde refuse. Deux migrations plus récentes ont réécrit
--   la fonction à partir du texte d'avant et ont effacé ce geste : 20261222125100 (zwilling_eine_hand_lesen) et 20261223140000 (zwilling_auftraege_lesen).
-- CORRECTIF : la même garde, la même forme vide, la même clé, remises dans le corps d'aujourd'hui. Le chemin rapide de 20261222125100 et les
--   1 000 lignes de 20261223140000 restent. Clé éteinte : exactement comme avant.
-- GARDE : l'ancre doit se trouver une fois, sinon avertissement et rien ne change. Rejouable. Droits d'exécution inchangés.
-- ROLLBACK : supabase/rollback/20261223666000_zwilling_403_wieder_leer_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/zwilling-403-wieder-leer.test.js
-- =============================================================================
do $do$
declare
  v_oid regprocedure; v_def text; v_n int; r record;
begin
  for r in select * from (values
    ($q$public.zwilling_auftraege_lesen(text[])$q$, $q$  ich := public.zwilling_regler_garde();
$q$, $q$  -- 666000 FIX-403 (24.12.2026) : wie 20261218560000 : unter read_from["fix:403_rest_1218"] = "an" bekommt ein Konto, das die Prüfung unten ablehnt, die LEERE Form statt 42501 ; sonst wie vorher
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.zwilling_eine_hand_lesen()$q$, $q$  if public.perf_zwilling_eine_hand_lesen_1222_an() then return public.zwilling_eine_hand_lesen_1222(); end if;$q$, $q$  -- 666000 FIX-403 (24.12.2026) : wie 20261218560000 : unter read_from["fix:403_rest_1218"] = "an" bekommt ein Konto, das die Prüfung unten ablehnt, die LEERE Form statt 42501 ; sonst wie vorher
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_eine_hand_garde();
    exception when insufficient_privilege then return jsonb_build_object('kette', '{}'::jsonb, 'modell', '{}'::jsonb, 'dauerauftrag', null, 'band', '{}'::jsonb);
    end;
  end if;
$q$)
  ) as t(f, anker, greffe) loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise notice '666000 : % absente, rien', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
    if position('666000 FIX-403' in v_def) > 0 then continue; end if;
    if position('560000 FIX-403' in v_def) between 1 and position(r.anker in v_def) then continue; end if;   -- la greffe d'hier est là, avant l'ancre : rien à faire
    v_n := (length(v_def) - length(replace(v_def, r.anker, ''))) / length(r.anker);
    if v_n <> 1 then raise warning '666000 : ancre trouvée % fois dans % (attendu : 1), laissée telle quelle', v_n, r.f; continue; end if;
    execute replace(v_def, r.anker, r.greffe || r.anker);
  end loop;
end
$do$;
