-- INVERSE de 20261223150100 : les deux cibles d'avant, au caractère. Rejouable. Aucune donnée.
do $greffe$
declare
  r record;
  v_def text;
begin
  for r in select * from (values
      ('public.autopilot_terrain_1214_lauf_b(timestamptz)',
       $a$jsonb_build_object('view', case when v_ziel = 'sakra' then 'heute' else 'dispo' end)$a$,
       $n$case when v_ziel = 'sakra' then jsonb_build_object('view', 'heute') else jsonb_build_object('view', 'durchfuehrung', 'weekTag', (regexp_match(r.zref, '^(.+):\d+:\d+:[^:]+$'))[1], 'bi', (regexp_match(r.zref, ':(\d+):\d+:[^:]+$'))[1]::int) end /* 150100 */$n$),
      ('public.signale_v2_digest_zustellen()', $a$'{"view":"notifications"}'::jsonb$a$, $n$'{"view":"todos"}'::jsonb$n$)) x(fn, neu, alt)
  loop
    if to_regprocedure(r.fn) is null then raise exception '20261223150100 inverse : % fehlt', r.fn using errcode = 'P0001'; end if;
    v_def := pg_get_functiondef(to_regprocedure(r.fn));
    if strpos(v_def, r.neu) > 0 then continue; end if;   -- déjà retirée
    if (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt) <> 1 then
      raise exception '20261223150100 inverse : unbekannte Fassung von %, nichts geändert', r.fn using errcode = 'P0001';
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$greffe$;
