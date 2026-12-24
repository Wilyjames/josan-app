-- =============================================================================
-- 20261223671000 · SRV2-SCHNELL (24.12.2026, compte 4) — L'APP DU MITARBEITER : UNE SEMAINE N'EST PLUS CALCULÉE DEUX FOIS, NI RELUE POUR RIEN.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN DROIT NE CHANGE, chaque réponse est la même à l'octet. Aucune clé neuve.
--
-- CONSTAT (26 semaines à l'ouverture) :
--   1. app_state_ma_projektion choisit entre « la semaine à lui » et « la semaine vide » dans UNE expression. Les deux fonctions sont IMMUTABLE :
--      PostgreSQL calcule donc les deux d'avance, pour chaque semaine, puis en jette une.
--   2. app_state_b6_woche_sichtbar relit la semaine et la liste des envois avant de dire qu'une semaine entièrement passée est visible, ce qui est vrai dans tous les cas.
-- CORRECTIF : 1. la semaine est choisie d'abord (if), calculée ensuite. 2. la date d'une semaine passée est regardée en premier ; sinon tout le texte d'hier.
-- GARDE : chaque ancre doit se trouver une fois, sinon avertissement et cette fonction reste. Rejouable. Droits d'exécution inchangés.
-- INVERSE : supabase/rollback/20261223671000_ma_woche_nur_eine_sicht_1224_inverse.sql
-- BANC : src/__tests__/srv2-schnell2-1223/ma-woche-eine-sicht.test.js
-- =============================================================================
do $do$
declare
  r record; v_def text; v_n int;
begin
  for r in select * from (values
    ('public.app_state_ma_projektion(text,text,jsonb)', $q$  return case p_art
    when 'plan_woche'  then $q$, $q$  if p_art = 'plan_woche' then   -- 20261223671000 : erst wählen, dann nur diese eine Sicht rechnen
    if public.app_state_b6_woche_sichtbar(p_key, v_akte.ma_name) then return public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name); end if;
    return public.app_state_b6_woche_leer(p_wert);
  end if;
$q$),
    ('public.app_state_b6_woche_sichtbar(text,text)', $q$  if v_tag <> '' and v_tag <> p_key then
$q$, $q$  -- 20261223671000 : eine ganz vergangene Woche ist in jedem Fall sichtbar (Variante b, unten) ; dafür wird nichts gelesen
  v_m := regexp_match(v_tag, '^([0-9]{1,2})\.([0-9]{1,2})-([0-9]{1,2})\.([0-9]{1,2})\.([0-9]{2})$');
  if v_m is not null then
    begin
      if make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end, v_m[2]::int, v_m[1]::int) + 6
         < (now() at time zone 'Europe/Berlin')::date then return true; end if;
    exception when others then null;
    end;
  end if;
$q$)) w(f, anker, davor) loop
    if to_regprocedure(r.f) is null then raise notice '671000 : % fehlt, nichts zu tun', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(r.f::regprocedure), E'\r', '');
    if position('20261223671000' in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.anker, ''))) / length(r.anker);
    if v_n <> 1 then raise warning '671000 : Anker % mal gefunden in % (erwartet : 1), sie bleibt, wie sie ist', v_n, r.f; continue; end if;
    execute replace(v_def, r.anker, r.davor || r.anker);
  end loop;
end
$do$;
