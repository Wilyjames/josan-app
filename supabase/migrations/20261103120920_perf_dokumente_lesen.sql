-- =============================================================================
-- PERF 03.11.2026 — DIE WAHLKÖPFE UND DIE KETTEN DER DOKUMENTE OHNE DEN BLOB :
-- aus dem Kopf-Stand (dokumente_kopf_stand) bzw. den Zeilen (kv_zeilen), wenn
-- beide nachweislich DIESE Version des KV tragen ; sonst der Weg von heute.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., pg_stat_statements, lesend) :
--   dokumente_wahlkoepfe_lesen 930 Aufrufe Ø 654 ms (max 4,5 s),
--   dokumente_ketten_lesen     603 Aufrufe Ø 710 ms (max 4,6 s) :
--   beide lesen state:dokumente (2,29 Mo Text) und zerlegen ihn GANZ in jsonb
--   (a.value::jsonb), für 8 Felder je Fiche bzw. die Fiches einiger Wurzeln.
--   dokumente_koepfe_stand_lesen (157 ms × 3 206) liest schon den Kopf-Stand
--   (20261030240100) : unverändert (der Rest ist das Senden von 765 Ko Köpfen).
--
-- WAS :
--  ① dokumente_wahlkoepfe_lesen : liegt der Kopf-Stand für DIESE Zeile vor
--    (gueltig, version, am, laenge = die Zeile unter der RLS des Aufrufers —
--    DIESELBE Prüfung wie dokumente_koepfe_stand_lesen), wird aus seinen Köpfen
--    projiziert : dokument_kopf_aus lässt id, wurzel, version, zustand, vorlage,
--    baustelle, anr, zeitraum unberührt (es nimmt nur tabellen, kürzt felder,
--    ersetzt Bilder in unterschriften) ; ein Nicht-Objekt bleibt es selbst ; ein
--    Wert, der keine Liste ist, steht im Stand als er selbst. Ergebnis IDENTISCH
--    (Bank perf-0311 ; Prod lesend : md5 alt = neu). Sonst der Körper von
--    20261029160620 Wort für Wort.
--  ② dokumente_ketten_lesen : liegen Kopf-Stand (gueltig, eindeutig : nur
--    Fiche-Objekte, jede id einmal) UND dokumente_zeilen_stand (20261103120900 :
--    die Zeilen sind die Fiches dieser Version) für DIESE Zeile vor, kommen die
--    Fiches der Wurzeln aus kv_zeilen (Kennung aus dem Kopf, Reihenfolge der
--    Liste) — über dokumente_ketten_aus_zeilen (SECURITY DEFINER : kv_zeilen hat
--    kein Recht für Clients ; es prüft app_state_lesbar('state:dokumente') =
--    die Policy app_state_lesen, und dass Zeile, Stand und Kopf-Stand dieselbe
--    Version tragen ; fehlt eine Zeile → NULL). Sonst der Körper von
--    20261029160620 Wort für Wort.
--  Beide bleiben SECURITY INVOKER : die Zeile wird zuerst unter der RLS des
--  Aufrufers gelesen (verweigert → NULL wie heute).
--
-- Rechte : dokumente_ketten_aus_zeilen nur authenticated, service_role (nicht
-- anon) ; es gibt nie mehr als die Policy des KV. Keine Policy geändert.
-- Daten : nichts geschrieben, nichts gelöscht. REJOUABLE : create or replace.
-- ROLLBACK :
--   dokumente_wahlkoepfe_lesen und dokumente_ketten_lesen aus 20261029160620
--   (create or replace, language sql) ;
--   drop function if exists public.dokumente_ketten_aus_zeilen(text[], bigint, timestamptz, bigint);
-- =============================================================================

-- ① --------------------------------------------------------------------------
create or replace function public.dokumente_wahlkoepfe_lesen()
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_liste   jsonb;
begin
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  select s.liste into v_liste
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig
     and s.version = v_version and s.am is not distinct from v_am and s.laenge = v_laenge;
  if found then
    return jsonb_build_object(
      'liste', case when jsonb_typeof(v_liste) <> 'array' then v_liste else coalesce((
        select jsonb_agg(
                 case when jsonb_typeof(d.dok) <> 'object' then d.dok
                      else (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                              from jsonb_each(d.dok) f
                             where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
                 end
                 order by d.n)
          from jsonb_array_elements(v_liste) with ordinality d(dok, n)), '[]'::jsonb) end,
      'version', v_version,
      'am', v_am);
  end if;
  -- le chemin d'origine (20261029160620), mot pour mot
  return (
  with zeile as (
    select a.value::jsonb as liste, a.version, a.updated_at
      from public.app_state a
     where a.key = 'state:dokumente' and a.value is not null
  )
  select jsonb_build_object(
    'liste', case when jsonb_typeof(z.liste) <> 'array' then z.liste else coalesce((
      select jsonb_agg(
               case when jsonb_typeof(d.dok) <> 'object' then d.dok
                    else (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                            from jsonb_each(d.dok) f
                           where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
               end
               order by d.n)
        from jsonb_array_elements(z.liste) with ordinality d(dok, n)), '[]'::jsonb) end,
    'version', z.version,
    'am', z.updated_at)
    from zeile z);
end;
$$;
revoke all on function public.dokumente_wahlkoepfe_lesen() from public, anon;
grant execute on function public.dokumente_wahlkoepfe_lesen() to authenticated, service_role;

-- ② --------------------------------------------------------------------------
create or replace function public.dokumente_ketten_aus_zeilen(p_wurzeln text[], p_version bigint, p_am timestamptz, p_laenge bigint)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste jsonb;
  v_ids   text[];
  v_n     bigint;
  v_da    bigint;
  v_out   jsonb;
begin
  -- dieselbe Entscheidung wie die Policy app_state_lesen
  if not coalesce(public.app_state_lesbar('state:dokumente'), false) then return null; end if;
  perform 1 from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null
     and a.version = p_version and a.updated_at is not distinct from p_am and octet_length(a.value) = p_laenge;
  if not found then return null; end if;
  perform 1 from public.dokumente_zeilen_stand z
   where z.key = 'state:dokumente' and z.version = p_version and z.am is not distinct from p_am and z.laenge = p_laenge;
  if not found then return null; end if;
  select s.liste, s.ids into v_liste, v_ids
    from public.dokumente_kopf_stand s
   where s.key = 'state:dokumente' and s.gueltig and s.eindeutig is true and s.ids is not null
     and s.version = p_version and s.am is not distinct from p_am and s.laenge = p_laenge;
  if not found or jsonb_typeof(v_liste) is distinct from 'array'
     or cardinality(v_ids) is distinct from jsonb_array_length(v_liste) then
    return null;
  end if;
  with t as (
    select h.n, v_ids[h.n] as id
      from jsonb_array_elements(v_liste) with ordinality h(e, n)
     where coalesce(nullif(h.e ->> 'wurzel', ''), h.e ->> 'id') = any (coalesce(p_wurzeln, '{}'::text[]))
  )
  select count(*), count(z.daten), coalesce(jsonb_agg(z.daten order by t.n) filter (where z.daten is not null), '[]'::jsonb)
    into v_n, v_da, v_out
    from t
    left join public.kv_zeilen z
      on z.schluessel = 'state:dokumente' and z.teil = '' and z.eintrag_id = t.id and z.daten is not null;
  if v_n is distinct from v_da then return null; end if;   -- eine Zeile fehlt : der Blob
  return v_out;
end;
$$;
comment on function public.dokumente_ketten_aus_zeilen(text[], bigint, timestamptz, bigint) is
  'PERF 03.11.2026 : die Fiches der Wurzeln aus kv_zeilen, nur wenn KV-Zeile, dokumente_zeilen_stand und dokumente_kopf_stand dieselbe Version tragen ; NULL sonst. Unter app_state_lesbar.';
revoke all on function public.dokumente_ketten_aus_zeilen(text[], bigint, timestamptz, bigint) from public, anon;
grant execute on function public.dokumente_ketten_aus_zeilen(text[], bigint, timestamptz, bigint) to authenticated, service_role;

create or replace function public.dokumente_ketten_lesen(p_wurzeln text[])
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $$
declare
  v_version bigint;
  v_am      timestamptz;
  v_laenge  bigint;
  v_l       jsonb;
begin
  -- la ligne sous la RLS de l'appelant ; octet_length ne détoaste pas
  select a.version, a.updated_at, octet_length(a.value) into v_version, v_am, v_laenge
    from public.app_state a
   where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  begin
    v_l := public.dokumente_ketten_aus_zeilen(p_wurzeln, v_version, v_am, v_laenge);
  exception when others then
    v_l := null;
  end;
  if v_l is not null then
    return jsonb_build_object('liste', v_l, 'version', v_version, 'am', v_am);
  end if;
  -- le chemin d'origine (20261029160620), mot pour mot
  return (
  with zeile as (
    select a.value::jsonb as liste, a.version, a.updated_at
      from public.app_state a
     where a.key = 'state:dokumente' and a.value is not null
  )
  select jsonb_build_object(
    'liste', case when jsonb_typeof(z.liste) <> 'array' then '[]'::jsonb else coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(z.liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (coalesce(p_wurzeln, '{}'::text[]))), '[]'::jsonb) end,
    'version', z.version,
    'am', z.updated_at)
    from zeile z);
end;
$$;
revoke all on function public.dokumente_ketten_lesen(text[]) from public, anon;
grant execute on function public.dokumente_ketten_lesen(text[]) to authenticated, service_role;
