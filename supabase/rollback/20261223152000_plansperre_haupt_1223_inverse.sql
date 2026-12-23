-- INVERSE de 20261223152000_plansperre_haupt_1223 : les corps d'avant, sans l'interrupteur général. La clé, si elle existe, est retirée :
-- la Sperre redevient celle des cases. planbar / gesperrte_funktionen se remettent au prochain passage complet du Wächter (une heure au plus).
-- ORDRE : l'inverse de 20261223152100 D'ABORD. Ses cloches demandent plansperre_haupt_ein() ; retirée sous elles, les rappels de la nuit
-- s'arrêteraient. Tant que 152100 est en place, cet inverse refuse et ne change rien.
do $flick$
declare v_def text;
begin
  if to_regprocedure('public.dokument_ablauf_sperrt(uuid)') is not null then
    raise exception 'inverse 20261223152000 : jouer d''abord l''inverse de 20261223152100';
  end if;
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
