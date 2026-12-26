-- Umkehr von 20261226013900 : zwilling_frist_wirkung wie vorher, die Hilfsfunktion fällt weg.
do $c$
declare d text;
begin
  if to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)') is null then raise warning '20261226013900 : zwilling_frist_wirkung fehlt, nichts gesetzt'; return; end if;
  d := replace(pg_get_functiondef(to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)')), E'\r', '');
  if position('20261226013900' in d) = 0 then return; end if;
  execute replace(replace(d, $b$coalesce(case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end, public.zwilling_fall_stunden_1226(z.daten, z.objekt_art, z.objekt_ref)) /* 20261226013900 */ stunden$b$, $a$case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden$a$), $b$(coalesce(z.daten ->> 'geschaetzt', '') = 'true' or jsonb_typeof(z.daten -> 'stunden') is distinct from 'number') /* 20261226013900 */ geschaetzt$b$, $a$coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt$a$);
end $c$;
drop function if exists public.zwilling_fall_stunden_1226(jsonb, text, text);
