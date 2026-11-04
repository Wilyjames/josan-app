-- =============================================================================
-- LOT H · 03.11.2026 — chat_faden_bilanz : LA RLS SUR LES CLÉS DEMANDÉES,
-- PLUS SUR TOUTE LA TABLE.
-- =============================================================================
-- BEFUND (nur lesend, Prod 03.11.2026, pg_stat_statements + EXPLAIN ANALYZE
--  als administrator) : chat_faden_bilanz 487 Aufrufe, Ø 587,7 ms (EL 897 ms,
--  Staging 1 727 ms). Prod trägt 8 Fäden `chat:konv:%`, zusammen 4 339 Byte :
--  die Zeit liegt NICHT im JSON. Der Plan :
--    Seq Scan on app_state  Filter: (app_state_lesbar(key) AND (key ~~ 'chat:konv:%'))
--    Rows Removed by Filter: 378   — 396 ms für 386 Zeilen
--  `textlike` (~~) ist nicht leakproof : unter RLS wertet Postgres die Policy
--  `app_state_lesbar(key)` (SECURITY DEFINER, ~1–2 ms je Aufruf als
--  authenticated) auf JEDER Zeile der Tabelle aus, bevor der LIKE filtert ;
--  der Join `a.key = g.key` kam nicht vor die Policy.
--
-- WAS : dieselbe Funktion, dieselbe Signatur, dasselbe Ergebnis. Nur die Quelle
--  `s` ändert sich : die angefragten Schlüssel (schon auf `chat:konv:%`
--  gefiltert, auf der Seite der Anfrage) werden ein Array, und app_state wird
--  mit `key = any(<array>)` gelesen — `texteq` ist leakproof, der Index
--  app_state_pkey trägt die Bedingung, die Policy läuft nur auf den gefundenen
--  Zeilen (höchstens 200 × 200 angefragte Schlüssel, in Prod ≤ 28). Die Zeilen
--  werden danach wie vorher an die Gruppen gehängt (eine Zeile je (Gruppe,
--  Position), auch wenn ein Schlüssel doppelt angefragt ist).
--  Gleich geblieben : SECURITY INVOKER (die RLS von app_state entscheidet, wie
--  ein GET), STABLE, Grenzen 200 × 200, Dedup, Ungelesen, letzte, von_ma,
--  archiviert_*, Rechte (anon nein, authenticated + service_role ja).
--  Bank : src/__tests__/lot-h/chat-faden-bilanz-index-pglite.test.js (die alte
--  Funktion aus 20261030390200 gegen die neue, 16 Rollen, mit/ohne p_mich,
--  mit/ohne Dedup — Zeile für Zeile gleich ; der Plan nimmt den Index).
--
-- NICHT GEÄNDERT : keine Tabelle, keine Policy, kein Index, kein Recht,
--  app_state_lesbar, chat_kv_nachrichten (die Tabelle trägt weder die
--  Reihenfolge im Faden noch archiviertAm/Von : sie ergäbe nicht dasselbe
--  Ergebnis), der Client (src/modules/chat/** unberührt).
--
-- ROLLBACK : 20261030390200_ext32_chat_faden_bilanz.sql erneut ausführen (die
--  alte Fassung, gleiche Signatur, create or replace). Rejouierbar.
-- =============================================================================

create or replace function public.chat_faden_bilanz(p_gruppen jsonb, p_mich text default null, p_dedup boolean default true)
returns table (gruppe int, versionen jsonb, anzahl int, ungelesen int, letzte jsonb, von_ma jsonb,
               archiviert_am jsonb, archiviert_von jsonb)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with g as (
    select (gi - 1)::int as gruppe, (ki - 1)::int as pos, k #>> '{}' as key
      from jsonb_array_elements(case when jsonb_typeof(p_gruppen) = 'array' then p_gruppen else '[]'::jsonb end)
           with ordinality as gg(arr, gi)
     cross join lateral jsonb_array_elements(case when jsonb_typeof(gg.arr) = 'array' then gg.arr else '[]'::jsonb end)
           with ordinality as kk(k, ki)
     where gi <= 200 and ki <= 200 and jsonb_typeof(kk.k) = 'string'
  ), z as materialized (
    -- LOT H : der Index zuerst (texteq ist leakproof), die RLS nur auf den gefundenen Zeilen
    select a.key, a.version, a.value
      from public.app_state a
     where a.key = any ((select coalesce(array_agg(distinct g.key), '{}'::text[]) from g where g.key like 'chat:konv:%')::text[])
       and a.value is not null
  ), s as (
    select g.gruppe, g.pos, z.key, z.version, z.value::jsonb as w
      from g join z on z.key = g.key
  ), m as (
    select s.gruppe, s.pos, e.i, e.m,
           case when e.m -> 'id' is null or e.m -> 'id' in ('null', 'false', '0', '""') then null
                else e.m ->> 'id' end as mid
      from s
     cross join lateral jsonb_array_elements(case when jsonb_typeof(s.w -> 'messages') = 'array'
                                                  then s.w -> 'messages' else '[]'::jsonb end)
           with ordinality as e(m, i)
     where e.m not in ('null', 'false', '0', '""')
  ), md as (
    select distinct on (m.gruppe, case when p_dedup and m.mid is not null then 'i:' || m.mid
                                       else 'p:' || m.pos::text || ':' || m.i::text end) m.*
      from m
     order by m.gruppe, case when p_dedup and m.mid is not null then 'i:' || m.mid
                             else 'p:' || m.pos::text || ':' || m.i::text end, m.pos, m.i
  ), erste as (
    select distinct on (s.gruppe) s.gruppe, s.pos, s.w from s order by s.gruppe, s.pos
  )
  select e.gruppe,
         (select jsonb_object_agg(s.key, s.version) from s where s.gruppe = e.gruppe),
         (select count(*) from md where md.gruppe = e.gruppe)::int,
         (select count(*) from md
           where md.gruppe = e.gruppe
             and not (p_mich is not null and md.m -> 'vonId' = to_jsonb(p_mich))
             and (p_mich is null or not (
                   case jsonb_typeof(md.m -> 'gelesenVon')
                     when 'array'  then (md.m -> 'gelesenVon') @> jsonb_build_array(p_mich)
                     when 'string' then strpos(md.m ->> 'gelesenVon', p_mich) > 0
                     else false end)))::int,
         (select jsonb_build_object('ts', m.m -> 'ts',
                                    'text', case when jsonb_typeof(m.m -> 'text') = 'string'
                                                 then to_jsonb(left(m.m ->> 'text', 2000)) else m.m -> 'text' end,
                                    'vonName', m.m -> 'vonName', 'vonRolle', m.m -> 'vonRolle')
            from m where m.gruppe = e.gruppe and m.pos = e.pos order by m.i desc limit 1),
         (select coalesce(jsonb_agg(x.o order by x.i desc), '[]'::jsonb) from (
            select m.i, jsonb_build_object('vonName', m.m -> 'vonName', 'vonId', m.m -> 'vonId') as o
              from m where m.gruppe = e.gruppe and m.pos = e.pos
               and (m.m -> 'vonRolle' is null or m.m -> 'vonRolle' in ('null', 'false', '0', '""'))
               and jsonb_typeof(m.m -> 'vonName') = 'string' and m.m ->> 'vonName' <> '—'
               and btrim(m.m ->> 'vonName') <> ''
             order by m.i desc limit 5) x),
         e.w -> 'archiviertAm',
         e.w -> 'archiviertVon'
    from erste e
   order by e.gruppe;
$$;

comment on function public.chat_faden_bilanz(jsonb, text, boolean) is
  'EXT-32 (28.10.2026, audit P10/P11) : bilan de fils chat:konv:% par groupe (compte, non-lus selon chatBilanz, derniere ligne, '
  'archive) sans le contenu. SECURITY INVOKER : la RLS de app_state decide, comme pour un GET. 200 groupes x 200 cles au plus. '
  'LOT H (03.11.2026) : app_state lu par key = any(cles demandees) — index d abord, la RLS sur les seules lignes trouvees.';

revoke all on function public.chat_faden_bilanz(jsonb, text, boolean) from public, anon;
grant execute on function public.chat_faden_bilanz(jsonb, text, boolean) to authenticated, service_role;
