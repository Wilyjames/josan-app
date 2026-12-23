-- Umkehr von 20261223661200 : beide Funktionen wortgleich wie davor, die Wache weg.
do $do$
declare r record; v_def text; v_n int;
begin
  for r in select * from (values
    ('netz_pause_fragt_setzen()', $r$  perform public.planspiel_stopp_garde();   -- RECHTE-1223 : der Satz
  v_wer := public.netz_steuerung_leitung();$r$, $r$  v_wer := public.netz_steuerung_leitung();$r$),
    ('zwilling_bereich_stopp_setzen(text,text)', $r$  perform public.planspiel_stopp_garde();   -- RECHTE-1223 : der Satz
  ich := public.zwilling_regler_garde();$r$, $r$  ich := public.zwilling_regler_garde();$r$)
  ) as t(name, alt, neu) loop
    v_def := pg_get_functiondef(('public.' || r.name)::regprocedure);
    if position(r.alt in v_def) = 0 then continue; end if;   -- schon zurück
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception 'RECHTE-1223: % hat einen anderen Text als erwartet (% Stellen)', r.name, v_n; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
drop function if exists public.planspiel_stopp_garde();
