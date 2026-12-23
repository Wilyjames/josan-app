-- INVERSE de 20261223152000_plansperre_haupt_1223 : les corps d'avant, sans l'interrupteur général. La clé, si elle existe, est retirée :
-- la Sperre redevient celle des cases. planbar / gesperrte_funktionen se remettent au prochain passage complet du Wächter (une heure au plus).
do $flick$
declare v_def text;
begin
  v_def := pg_get_functiondef('public.dokument_typ_gedeckt(uuid,uuid)'::regprocedure);
  if position('not public.plansperre_haupt_ein() or ' in v_def) > 0 then
    execute replace(v_def, 'not public.plansperre_haupt_ein() or ', '');
  end if;
  if to_regprocedure('public.waechter_ablauf_stempel_1223()') is not null then
    v_def := pg_get_functiondef('public.waechter_ablauf_stempel_1223()'::regprocedure);
    if position('plansperre.haupt_1223' in v_def) > 0 then
      execute replace(replace(v_def, ', c.value -> ''plansperre.haupt_1223''', ''), ' ''plansperre_haupt_ein'',', '');
    end if;
  end if;
end
$flick$;
drop function if exists public.plansperre_haupt_setzen(boolean);
drop function if exists public.plansperre_haupt_ein();
update public.app_config set value = value - 'plansperre.haupt_1223' where key = 'read_from' and jsonb_typeof(value) = 'object' and value ? 'plansperre.haupt_1223';
