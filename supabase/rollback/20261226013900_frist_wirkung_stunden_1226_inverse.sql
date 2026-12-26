-- Umkehr von 20261226013900 : zwilling_frist_wirkung und zwilling_hebel_rejeu wie vorher, die zwei Hilfsfunktionen fallen weg.
do $c$
declare
  d text;
  von text[] := array[
    $x$coalesce(case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end, public.zwilling_fall_stunden_1226(z.daten, z.objekt_art, z.objekt_ref)) /* 20261226013900 */ stunden$x$,
    $x$(coalesce(z.daten ->> 'geschaetzt', '') = 'true' or jsonb_typeof(z.daten -> 'stunden') is distinct from 'number') /* 20261226013900 */ geschaetzt, public.zwilling_fall_montag_1226(z.daten, z.frist) montag$x$,
    $x$      case when f.montag is not null and v_art = 'nach_woche' then (public.zwilling_werktage((f.montag + 6)::timestamp at time zone 'Europe/Berlin', f.ende) - v_hier)::numeric
        when f.montag is not null and v_art = 'vor_woche' then ((f.ende at time zone 'Europe/Berlin')::date - f.montag + 1 + v_hier)::numeric else /* 20261226013900 */ case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end end mass$x$];
  nach text[] := array[
    $x$case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden$x$,
    $x$coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt$x$,
    $x$      case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end mass$x$];
begin
  if to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)') is null then raise warning '20261226013900 : zwilling_frist_wirkung fehlt, nichts gesetzt'; return; end if;
  d := replace(pg_get_functiondef(to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)')), E'\r', '');
  if position('20261226013900' in d) = 0 then return; end if;
  for i in 1..cardinality(von) loop
    if length(d) - length(replace(d, von[i], '')) <> length(von[i]) then raise warning '20261226013900 : unerwarteter Stand (zwilling_frist_wirkung, Stelle %), nichts gesetzt', i; return; end if;
    d := replace(d, von[i], nach[i]);
  end loop;
  execute d;
end $c$;
do $c$
declare
  d text;
  von text[] := array[
    $x$coalesce(z.geschlossen_am, now()) ende, z.frist, public.zwilling_fall_montag_1226(z.daten, z.frist) montag
$x$,
    $x$      case when f.montag is not null and v_art = 'nach_woche' then (public.zwilling_werktage((f.montag + 6)::timestamp at time zone 'Europe/Berlin', f.ende) - v_hier)::numeric
        when f.montag is not null and v_art = 'vor_woche' then ((f.ende at time zone 'Europe/Berlin')::date - f.montag + 1 + v_hier)::numeric else /* 20261226013900 */ case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end end mass$x$];
  nach text[] := array[
    $x$coalesce(z.geschlossen_am, now()) ende, z.frist
$x$,
    $x$      case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end mass$x$];
begin
  if to_regprocedure('public.zwilling_hebel_rejeu(text, numeric, integer)') is null then raise warning '20261226013900 : zwilling_hebel_rejeu fehlt, nichts gesetzt'; return; end if;
  d := replace(pg_get_functiondef(to_regprocedure('public.zwilling_hebel_rejeu(text, numeric, integer)')), E'\r', '');
  if position('20261226013900' in d) = 0 then return; end if;
  for i in 1..cardinality(von) loop
    if length(d) - length(replace(d, von[i], '')) <> length(von[i]) then raise warning '20261226013900 : unerwarteter Stand (zwilling_hebel_rejeu, Stelle %), nichts gesetzt', i; return; end if;
    d := replace(d, von[i], nach[i]);
  end loop;
  execute d;
end $c$;
drop function if exists public.zwilling_fall_stunden_1226(jsonb, text, text);
drop function if exists public.zwilling_fall_montag_1226(jsonb, date);
