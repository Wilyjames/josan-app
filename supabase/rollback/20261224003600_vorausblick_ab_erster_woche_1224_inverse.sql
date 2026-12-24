-- Retour de 20261224003600 : zwilling_vorausblick_fakten reprend son texte d'hier, à l'octet (de nouveau 5 semaines au moins).
do $do$
declare
  v_def text; v_n int; r record;
begin
  if to_regprocedure('public.zwilling_vorausblick_fakten(int)') is null then raise notice '003600 inverse : zwilling_vorausblick_fakten fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.zwilling_vorausblick_fakten(int)'::regprocedure), E'\r', '');
  if position('r.echt' in v_def) = 0 then return; end if;
  for r in select * from (values
    ($q$(select count(*) from f where f.regel = r.regel and f.tag >= v_mon - 7 * w.i and f.tag < v_mon - 7 * (w.i - 1))::int as neu,
           v_mon - 7 * (w.i - 1) > (select min(f.tag) from f where f.regel = r.regel) as echt$q$,
     $q$(select count(*) from f where f.regel = r.regel and f.tag >= v_mon - 7 * w.i and f.tag < v_mon - 7 * (w.i - 1))::int as neu$q$),
    ($q$round(avg(r.neu) filter (where r.i <= 4 and r.echt), 1) as schnitt4$q$,
     $q$round(avg(r.neu) filter (where r.i <= 4), 1) as schnitt4$q$),
    ($q$percentile_cont(0.5) within group (order by r.neu) filter (where r.echt) as median$q$,
     $q$percentile_cont(0.5) within group (order by r.neu) as median$q$),
    ($q$percentile_cont(0.5) within group (order by abs(r.neu - s.median)) filter (where r.echt) as mad$q$,
     $q$percentile_cont(0.5) within group (order by abs(r.neu - s.median)) as mad$q$),
    ($q$'stand', case when ((v_mon - e.ab) + 6) / 7 >= 1 then$q$,
     $q$'stand', case when ((v_mon - e.ab) + 6) / 7 >= 5 then$q$),
    ($q$'prognose_naechste', case when ((v_mon - e.ab) + 6) / 7 >= 1 then$q$,
     $q$'prognose_naechste', case when ((v_mon - e.ab) + 6) / 7 >= 5 then$q$),
    ($q$'ungewoehnlich', ((v_mon - e.ab) + 6) / 7 >= 1$q$,
     $q$'ungewoehnlich', ((v_mon - e.ab) + 6) / 7 >= 5$q$),
    ($q$'mindest_wochen', 1)$q$,
     $q$'mindest_wochen', 5)$q$)) w(alt, neu) loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise warning '003600 inverse : Anker % mal gefunden (erwartet : 1), zwilling_vorausblick_fakten bleibt, wie es ist', v_n; return; end if;
    v_def := replace(v_def, r.alt, r.neu);
  end loop;
  execute v_def;
end
$do$;
