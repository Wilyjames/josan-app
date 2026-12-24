-- =============================================================================
-- 20261223678000 · DEUX LECTURES REDONNENT LEUR FORME VIDE AU LIEU DE 42501 (P1-GARDES, 24.12.2026). À poser par COORD2.
--
-- CONSTAT (banc rouges-403-1218/fix-403-rest, 24.12) : 20261218560000 a donné à neuf lectures une forme vide pour un compte que leur garde refuse
--   (clé fix:403_rest_1218). Deux ont été réécrites ensuite sans cette greffe, et refusent de nouveau 42501 à un Mitarbeiter ou à un compte sans profil :
--     · zwilling_eine_hand_lesen()       par 20261222125100 ;
--     · zwilling_auftraege_lesen(text[]) par 20261223140000.
-- ICI : la même greffe, au même effet, dans leur corps d'aujourd'hui. Pour la première elle passe AVANT l'aiguillage de vitesse, qui sort plus tôt.
--   Clé AUS : rien ne change. Clé AN : la garde est jouée ; refusée → la forme vide ; sinon le corps d'aujourd'hui, à l'octet.
--   Aucun droit élargi, aucune donnée de plus, aucune fonction neuve, aucune clé touchée. Rejouable.
-- GARDE : une fonction dont le texte n'est pas celui attendu → erreur, rien n'est changé.
-- Inverse : supabase/rollback/20261223678000_fix_403_zwei_lesungen_1224_inverse.sql
-- =============================================================================
do $do$
declare
  v_oid regprocedure; v_def text; v_n int; r record;
begin
  for r in select * from (values
    ('public.zwilling_eine_hand_lesen()', '678000 FIX-403', $q$  if public.perf_zwilling_eine_hand_lesen_1222_an() then return public.zwilling_eine_hand_lesen_1222(); end if;$q$,
$q$  -- 678000 FIX-403 : la greffe de 20261218560000 (clé fix:403_rest_1218), avant l'aiguillage de vitesse
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_eine_hand_garde();
    exception when insufficient_privilege then return jsonb_build_object('kette', '{}'::jsonb, 'modell', '{}'::jsonb, 'dauerauftrag', null, 'band', '{}'::jsonb);
    end;
  end if;
$q$),
    ('public.zwilling_auftraege_lesen(text[])', 'FIX-403', $q$  ich := public.zwilling_regler_garde();
$q$,
$q$  -- 678000 FIX-403 : la greffe de 20261218560000 (clé fix:403_rest_1218)
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$)
  ) as t(f, marke, anker, greffe) loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise exception '678000 : % fehlt', r.f using errcode = 'P0001'; end if;
    v_def := pg_get_functiondef(v_oid);
    if position(r.marke in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.anker, ''))) / length(r.anker);
    if v_n <> 1 then raise exception '678000 : repère trouvé % fois dans % (attendu : 1), rien changé', v_n, r.f using errcode = 'P0001'; end if;
    execute replace(v_def, r.anker, r.greffe || r.anker);
  end loop;
end
$do$;
