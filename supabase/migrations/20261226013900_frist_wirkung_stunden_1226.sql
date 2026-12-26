-- 20261226013900 (SMART-1, 26.12.2026) : DIE NACHRECHNUNG EINER FRIST BEKOMMT STUNDEN (Schlüssel zwilling:quer_wirkung_1226).
--  VORHER : zwilling_frist_wirkung liest die Stunden aus zwilling_fakten.daten->stunden ; kein Fakt der App schreibt sie dort (nur die Schicht, daten->sid).
--  Also : « Wirkung in Stunden: nicht berechenbar », bei jeder Frist.
--  JETZT : fehlen sie im Fakt, kommen sie aus der Schicht : Nettozeit des Plans (netto_minuten) × eingetragene Personen ; ein Fakt über EINE Person zählt eine.
--  Es sind geplante Stunden, darum zählt der Fall als « geschätzt » (die App schreibt « Etwa »). Keine Schicht, keine Uhrzeit : weiter ohne Stunden.
--  Schlüssel AUS : zwilling_fall_stunden_1226 gibt null, die Antwort ist die von gestern. Keine Daten, keine Rechte, kein Schlüssel geändert.
--  Kein ganzer Rumpf : zwei Stellen werden ausgetauscht, wo sie genau einmal stehen (149100 und 655000 stehen je nach Reihenfolge schon darin).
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

do $c$
declare d text;
begin
  if to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)') is null then raise warning '20261226013900 : zwilling_frist_wirkung fehlt, nichts gesetzt'; return; end if;
  d := replace(pg_get_functiondef(to_regprocedure('public.zwilling_frist_wirkung(text, numeric, integer, text)')), E'\r', '');
  if position('20261226013900' in d) > 0 then return; end if;
  if (length(d) - length(replace(d, $a$case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden$a$, ''))) <> length($a$case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden$a$) or (length(d) - length(replace(d, $a$coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt$a$, ''))) <> length($a$coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt$a$) then
    raise warning '20261226013900 : unerwarteter Stand (zwilling_frist_wirkung), nichts gesetzt'; return;
  end if;
  execute replace(replace(d, $a$case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end stunden$a$, $b$coalesce(case when jsonb_typeof(z.daten -> 'stunden') = 'number' then (z.daten ->> 'stunden')::numeric end, public.zwilling_fall_stunden_1226(z.daten, z.objekt_art, z.objekt_ref)) /* 20261226013900 */ stunden$b$), $a$coalesce(z.daten ->> 'geschaetzt', '') = 'true' geschaetzt$a$, $b$(coalesce(z.daten ->> 'geschaetzt', '') = 'true' or jsonb_typeof(z.daten -> 'stunden') is distinct from 'number') /* 20261226013900 */ geschaetzt$b$);
end $c$;
