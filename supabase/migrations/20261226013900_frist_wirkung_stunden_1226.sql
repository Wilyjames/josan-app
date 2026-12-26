-- 20261226013900 (SMART-1, 26.12.2026) : DIE NACHRECHNUNG EINER FRIST BEKOMMT STUNDEN (Schlüssel zwilling:quer_wirkung_1226).
--  VORHER : zwilling_frist_wirkung liest die Stunden aus zwilling_fakten.daten->stunden ; kein Fakt der App schreibt sie dort (nur die Schicht, daten->sid).
--  Also : « Wirkung in Stunden: nicht berechenbar », bei jeder Frist.
--  JETZT : fehlen sie im Fakt, kommen sie aus der Schicht : Nettozeit des Plans (netto_minuten) × eingetragene Personen ; ein Fakt über EINE Person zählt eine.
--  Es sind geplante Stunden, darum zählt der Fall als « geschätzt » (die App schreibt « Etwa »). Keine Schicht, keine Uhrzeit : weiter ohne Stunden.
--  UND DER TERMIN STIMMT : zwilling_fakten.frist ist der TAG DER SCHICHT, nicht der Termin. Gestern hieß es darum « zu spät » ab dem Tag nach der Schicht,
--  auch wenn die Frist « 4 Werktage nach der Woche » lautet. JETZT dieselbe Rechnung wie leitstand/ziele.js#istSpaet : nach_woche ab dem Sonntag dieser Woche,
--  vor_woche bis zum Montag dieser Woche (ln_3t und plan_bestaetigt ; die Fristen nach dem Alter eines Falls bleiben, wie sie sind).
--  zwilling_hebel_rejeu (Leitstand : dieselbe Frage, nur Fälle) rechnete genauso und bekommt dieselbe Regel.
--  Schlüssel AUS : beide Hilfen geben null, die Antwort ist die von gestern. Keine Daten, keine Rechte, kein Schlüssel geändert.
--  Kein ganzer Rumpf : vier Stellen (im Leitstand drei) werden ausgetauscht, wo sie genau einmal stehen (149100 und 655000 stehen je nach Reihenfolge schon darin).
--  UMKEHR : supabase/rollback/20261226013900_frist_wirkung_stunden_1226_inverse.sql
create or replace function public.zwilling_fall_stunden_1226(p_daten jsonb, p_art text, p_ref text)
returns numeric language plpgsql stable security definer set search_path = '' as $$
declare
  v_sid text := coalesce(nullif(btrim(p_daten ->> 'sid'), ''), case when p_art = 'schicht' then nullif(btrim(p_ref), '') end);
  v_teile text[];
  v_eine boolean := coalesce(btrim(p_daten ->> 'person'), '') <> '';
  v_id uuid;
  v_min int;
  v_leute int;
begin
  if v_sid is null or coalesce((select c.value ->> 'zwilling:quer_wirkung_1226' from public.app_config c where c.key = 'read_from'), '') <> 'an' then return null; end if;
  select s.id, public.netto_minuten(s.von, s.bis) into v_id, v_min from public.schichten s where s.sid = v_sid order by s.updated_at desc nulls last limit 1;
  if v_id is null then   -- die Adresse einer Person im Wochenplan : Woche_Block_Tag_Platz
    v_teile := regexp_match(v_sid, '^([0-9]{2}\.[0-9]{2}-[0-9]{2}\.[0-9]{2}\.[0-9]{2})_([0-9]+)_([0-9]+)_([0-9]+)$');
    if v_teile is null then return null; end if;
    v_eine := true;
    select s.id, public.netto_minuten(s.von, s.bis) into v_id, v_min from public.schichten s where s.source_key = 'plan:' || v_teile[1] || ':b' || v_teile[2] || ':t' || v_teile[3] limit 1;
  end if;
  if v_id is null or coalesce(v_min, 0) <= 0 then return null; end if;
  if v_eine then return round(v_min / 60.0, 2); end if;
  select count(*) into v_leute from public.schicht_zeilen z where z.schicht_id = v_id and coalesce(btrim(z.gemeldet_name), '') <> '';
  return case when v_leute > 0 then round(v_min * v_leute / 60.0, 2) end;
end;
$$;
revoke all on function public.zwilling_fall_stunden_1226(jsonb, text, text) from public, anon, authenticated;
grant execute on function public.zwilling_fall_stunden_1226(jsonb, text, text) to service_role;

-- der Montag der Woche, in der die Schicht liegt ; Schlüssel aus oder kein Tag bekannt : null (die Rechnung von gestern)
create or replace function public.zwilling_fall_montag_1226(p_daten jsonb, p_frist date)
returns date language sql stable security definer set search_path = '' as $$
  select case when coalesce((select c.value ->> 'zwilling:quer_wirkung_1226' from public.app_config c where c.key = 'read_from'), '') = 'an'
    then date_trunc('week', coalesce(case when p_daten ->> 'tag' ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9])$' then (p_daten ->> 'tag')::date end, p_frist)::timestamp)::date end;
$$;
revoke all on function public.zwilling_fall_montag_1226(jsonb, date) from public, anon, authenticated;
grant execute on function public.zwilling_fall_montag_1226(jsonb, date) to service_role;

do $c$
declare
  d text;
  von text[] := array[
    $x$case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden$x$,
    $x$coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt$x$,
    $x$      case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end mass$x$];
  nach text[] := array[
    $x$coalesce(case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end, public.zwilling_fall_stunden_1226(z.daten, z.objekt_art, z.objekt_ref)) /* 20261226013900 */ stunden$x$,
    $x$(coalesce(z.daten ->> 'geschaetzt', '') = 'true' or jsonb_typeof(z.daten -> 'stunden') is distinct from 'number') /* 20261226013900 */ geschaetzt, public.zwilling_fall_montag_1226(z.daten, z.frist) montag$x$,
    $x$      case when f.montag is not null and v_art = 'nach_woche' then (public.zwilling_werktage((f.montag + 6)::timestamp at time zone 'Europe/Berlin', f.ende) - v_hier)::numeric
        when f.montag is not null and v_art = 'vor_woche' then ((f.ende at time zone 'Europe/Berlin')::date - f.montag + 1 + v_hier)::numeric else /* 20261226013900 */ case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end end mass$x$];
begin
  if to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)') is null then raise warning '20261226013900 : zwilling_frist_wirkung fehlt, nichts gesetzt'; return; end if;
  d := replace(pg_get_functiondef(to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)')), E'\r', '');
  if position('20261226013900' in d) > 0 then return; end if;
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
    $x$coalesce(z.geschlossen_am, now()) ende, z.frist
$x$,
    $x$      case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end mass$x$];
  nach text[] := array[
    $x$coalesce(z.geschlossen_am, now()) ende, z.frist, public.zwilling_fall_montag_1226(z.daten, z.frist) montag
$x$,
    $x$      case when f.montag is not null and v_art = 'nach_woche' then (public.zwilling_werktage((f.montag + 6)::timestamp at time zone 'Europe/Berlin', f.ende) - v_hier)::numeric
        when f.montag is not null and v_art = 'vor_woche' then ((f.ende at time zone 'Europe/Berlin')::date - f.montag + 1 + v_hier)::numeric else /* 20261226013900 */ case v_art
        when 'alter' then case v_einheit$x$,
    $x$      end end mass$x$];
begin
  if to_regprocedure('public.zwilling_hebel_rejeu(text, numeric, integer)') is null then raise warning '20261226013900 : zwilling_hebel_rejeu fehlt, nichts gesetzt'; return; end if;
  d := replace(pg_get_functiondef(to_regprocedure('public.zwilling_hebel_rejeu(text, numeric, integer)')), E'\r', '');
  if position('20261226013900' in d) > 0 then return; end if;
  for i in 1..cardinality(von) loop
    if length(d) - length(replace(d, von[i], '')) <> length(von[i]) then raise warning '20261226013900 : unerwarteter Stand (zwilling_hebel_rejeu, Stelle %), nichts gesetzt', i; return; end if;
    d := replace(d, von[i], nach[i]);
  end loop;
  execute d;
end $c$;
