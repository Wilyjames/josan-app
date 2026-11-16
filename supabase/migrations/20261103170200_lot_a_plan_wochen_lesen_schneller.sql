-- =============================================================================
-- LOT A « Planung tout en lignes » (03.11.2026) — plan_wochen_lesen : EIN
-- RECHT, EINE ABFRAGE FÜR ALLE WOCHEN, JSON STATT JSONB.
-- =============================================================================
-- BEFUND (Prod, nur lesend, 03.11. abends, als EL unter RLS) :
--  · plan_wochen_lesen (20261029160000) ist eine Schleife : je Woche
--    plan_woche_lesen, also je Woche authorize() (≈ 5 ms gemessen) und ein
--    eigener Lauf über plan_wochen / plan_bloecke / schichten. pg_stat_statements :
--    1 896 Aufrufe, Mittel 126,5 ms, max 802 ms ; gemessen 5 Wochen 85–88 ms.
--  · EXPLAIN (ANALYZE, BUFFERS) der Darstellung : kein Plattenzugriff
--    (read = 0), die Zeit liegt im Aufbau des großen jsonb (≈ 120 kB für fünf
--    Wochen : jsonb_agg + jsonb_object_agg ≈ 25 ms von 63 ms).
--  · plan_wochen hat 11 Zeilen (eine Seite) : der Seq Scan IST der beste Plan
--    (0,03 ms) ; der Zähler (152 637 Seq Scans, 681 in 2 min) kommt von der
--    Zahl der Aufrufe — je Woche einer —, nicht von einem fehlenden Index
--    (plan_wochen_tag_key existiert). Kein neuer Index.
--
-- WAS : plan_wochen_lesen(text[]) wird neu gebaut (Rückgabe json statt jsonb ;
--  PostgREST liefert denselben Text) :
--  · dieselbe Grenze (höchstens 60, doppelte und NULL weg), dasselbe Recht
--    (plan.select oder plan.write), EINMAL geprüft ; ohne Recht je Tag
--    { woche: null, gelesen: null, version: null, grund: 'kein_recht' } wie
--    plan_woche_lesen ;
--  · EINE Abfrage für alle Wochen (plan_wochen einmal), je Kasten derselbe
--    Aufbau wie plan_woche_lesen (Tage 0..max(wochentag), Zeilen 0..n-1 × 7) ;
--  · Antwort je Tag = plan_woche_lesen(tag), Inhalt für Inhalt (geprüft in
--    Prod und Staging, nur lesend : alle Wochen + ein unbekannter Tag, gleich).
--  · SECURITY DEFINER (wie plan_woche_lesen, dieselbe Prüfung im Kopf) statt
--    INVOKER-Schleife über eine DEFINER-Funktion : kein Recht mehr als vorher.
--  Gemessen (Prod, nur lesend, 5 Wochen) : vorher 85–88 ms, nachher
--  Darstellung 35–37 ms + authorize 5 ms.
--
-- NICHT GEÄNDERT : plan_woche_lesen (die Schreibwege rufen sie), die
--  Tabellen, Indizes, Rechte anderer Funktionen. Keine Daten.
--
-- ROLLBACK : drop function public.plan_wochen_lesen(text[]); dann den Körper
--  aus 20261029160000_r33_plan_wochen_lesen_gebuendelt.sql einspielen (jsonb).
--  Der Client fällt bei PGRST202 ohnehin auf plan_woche_lesen je Woche zurück.
-- Rejouierbar : drop if exists + create.
-- Bank : src/__tests__/lot-a-planung/zwei-planer-pglite.test.js (Gleichheit, Zeit)
-- =============================================================================

drop function if exists public.plan_wochen_lesen(text[]);

create function public.plan_wochen_lesen(p_tags text[])
returns json
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_aus json;
begin
  if p_tags is null then return '{}'::json; end if;
  if cardinality(p_tags) > 60 then
    raise exception 'plan_wochen_lesen : höchstens 60 Wochen je Aufruf (%)', cardinality(p_tags)
      using errcode = '22023';
  end if;
  if not (public.authorize('plan.select') or public.authorize('plan.write')) then
    select coalesce(json_object_agg(x, json_build_object('woche', null, 'gelesen', null, 'version', null, 'grund', 'kein_recht')), '{}'::json)
      into v_aus from (select distinct t as x from unnest(p_tags) t where t is not null) d;
    return v_aus;
  end if;
  with t as (select distinct x as tag from unnest(p_tags) x where x is not null),
  w as (select pw.id, pw.tag, pw.kopf, pw.struktur_hash, pw.version
          from public.plan_wochen pw join t on t.tag = pw.tag
         where pw.deleted_at is null and pw.kopf is not null),
  bl as (
    select b.woche_id, b.block_index, b.inhalt_hash,
           coalesce(b.kasten, '{}'::jsonb) || jsonb_build_object('d', d.tage, 'p', p.zeilen, 'm', coalesce(b.material, '[]'::jsonb)) as j
      from public.plan_bloecke b
      join w on w.id = b.woche_id
      cross join lateral (
        select coalesce(jsonb_agg(coalesce(s.roh, 'null'::jsonb) order by g.t), '[]'::jsonb) as tage
          from generate_series(0, (select coalesce(max(x.wochentag), -1) from public.schichten x where x.block_id = b.id)) as g(t)
          left join public.schichten s on s.block_id = b.id and s.wochentag = g.t
      ) d
      cross join lateral (
        select coalesce(jsonb_agg(r.zeile order by r.pi), '[]'::jsonb) as zeilen
          from (select pi.pi, jsonb_agg(coalesce(z.roh, 'null'::jsonb) order by g.t) as zeile
                  from generate_series(0, b.zeilen_anzahl - 1) as pi(pi)
                  cross join generate_series(0, 6) as g(t)
                  left join (public.schichten s2 join public.schicht_zeilen z on z.schicht_id = s2.id)
                         on s2.block_id = b.id and s2.wochentag = g.t and z.zeilen_index = pi.pi
                 group by pi.pi) r
      ) p
  ),
  agg as (
    select bl.woche_id, json_agg(bl.j order by bl.block_index) as blocks,
           json_agg(bl.inhalt_hash order by bl.block_index) as hashes
      from bl group by bl.woche_id
  )
  select coalesce(json_object_agg(t.tag, case
           when w.id is null then json_build_object('woche', null, 'gelesen', null, 'version', null)
           else json_build_object(
             'woche', case
               when jsonb_typeof(w.kopf) <> 'object' then (w.kopf || jsonb_build_object('blocks', coalesce(agg.blocks::jsonb, '[]'::jsonb)))::json
               when (w.kopf - 'blocks') = '{}'::jsonb then ('{"blocks": ' || coalesce(agg.blocks::text, '[]') || '}')::json
               else (left((w.kopf - 'blocks')::text, -1) || ', "blocks": ' || coalesce(agg.blocks::text, '[]') || '}')::json end,
             'gelesen', json_build_object('struktur', w.struktur_hash, 'bloecke', coalesce(agg.hashes, '[]'::json)),
             'version', w.version) end), '{}'::json)
    into v_aus
    from t left join w on w.tag = t.tag left join agg on agg.woche_id = w.id;
  return v_aus;
end;
$$;

revoke execute on function public.plan_wochen_lesen(text[]) from public, anon;
grant execute on function public.plan_wochen_lesen(text[]) to authenticated, service_role;
comment on function public.plan_wochen_lesen(text[]) is
  'LOT A (03.11.2026) : mehrere Wochen in EINER Abfrage, Recht einmal geprüft (plan.select/plan.write, ohne : kein_recht je Tag) ; je Woche Inhalt = plan_woche_lesen. json, max. 60.';
