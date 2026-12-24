-- C4-ABNAHME-3 · 24.12.2026 — LESEN, NICHTS SCHREIBEN. Vor 20261223500000 spielen : wie viele alte « LN fehlt » wird sie schließen, wie viele bleiben, und warum ? Kein Name, keine Baustelle im Ergebnis.
-- Eigene Rechnung, nicht die der Migration : je Zeile alle Schichten ihres Kastens bis heute. « schliesst » muss genau die Zahl im NOTICE der Migration sein.
begin transaction read only;
with recursive heute as materialized (select (now() at time zone 'Europe/Berlin')::date h),
alt as materialized (select z.id, z.objekt_ref, z.frist, (z.daten ->> 'anzahl')::int n from public.zwilling_fakten z where z.offen and z.quelle = 'assistent' and z.herkunft = 'ln_postfach_radar' and z.regel = 'ln_fehlt' and not (z.daten ? 'nr')),
kasten as materialized (select distinct w.kopf ->> 'tag' || '|' || b.block_index k, w.monday, w.id wid, b.id bid, b.block_index bi, w.kopf ->> 'tag' wt, b.kasten kj from public.plan_wochen w join public.plan_bloecke b on b.woche_id = w.id where w.deleted_at is null and coalesce(w.kopf ->> 'tag', '') <> ''),
fnv(k, i, h1, h2) as (select distinct k, 0, 2166136261::bigint, 374761393::bigint from kasten
  union all select k, i + 1, ((h1 # ascii(substr(k, i + 1, 1))) * 16777619) & 4294967295, ((h2 # ascii(substr(k, i + 1, 1))) * 16777619) & 4294967295 from fnv where i < length(k)),
kennung as materialized (select k, lpad(to_hex(h1), 8, '0') || lpad(to_hex(h2), 8, '0') ref from fnv where i = length(k)),
schicht as materialized (select k.k, k.monday, s.wochentag d, k.monday + s.wochentag datum, public.netz_plan_sid(to_jsonb(s.sid), k.wt, k.bi, s.wochentag) sid
  from kasten k join kennung q on q.k = k.k and q.ref in (select objekt_ref from alt) join public.schichten s on s.block_id = k.bid cross join heute where s.wochentag between 0 and 6 and k.monday + s.wochentag <= h and jsonb_typeof(s.roh) = 'array' and lower(btrim(coalesce(s.roh ->> 6, ''))) <> 'storniert'
   and (public.netz_plan_js_wahr(s.roh -> 0) or public.netz_plan_js_wahr(s.roh -> 1) or public.netz_plan_js_wahr(s.roh -> 2) or public.netz_plan_js_wahr(k.kj -> 't' -> s.wochentag))),
ln as materialized (select n.eintrag_id e, n.st, n.daten, coalesce(btrim(n.file_id), '') <> '' or case when jsonb_typeof(n.daten -> 'dateien') = 'array' then jsonb_array_length(n.daten -> 'dateien') > 0 else false end datei, substring(n.eintrag_id from '^(.*)\|[0-6]$') k from public.ln_kv_nachweise n where n.quelle = 'state:ln'),
dok as materialized (select distinct x.sid from public.app_state a, jsonb_array_elements(case when jsonb_typeof(a.value::jsonb) = 'array' then a.value::jsonb else '[]'::jsonb end) d(e), jsonb_array_elements_text(case when jsonb_typeof(d.e -> 'sids') = 'array' then d.e -> 'sids' else '[]'::jsonb end) x(sid)
  where a.key = 'state:dokumente' and d.e ->> 'zustand' in ('unterschrieben', 'zurück erhalten') and d.e ->> 'vorlage' like 'LNW-%' and not public.netz_plan_js_wahr(d.e -> 'deletedAt')),
je as materialized (select s.k, s.monday, exists (select 1 from ln where e = s.k || '|' || s.d and st = 'abgelehnt') abgelehnt,
   exists (select 1 from ln where (e = s.k || '|' || s.d or ln.k = s.k and to_char(s.datum, 'YYYY-MM-DD') between daten -> 'zeitraum' ->> 'von' and daten -> 'zeitraum' ->> 'bis') and (st = 'geprueft' or st in ('hochgeladen', 'digital', 'whatsapp', 'excel') and datei))
   or exists (select 1 from dok where dok.sid = s.sid) da from schicht s),
z as (select a.id, a.n, n.k, count(j.k) schichten, count(j.k) filter (where j.da and not j.abgelehnt) mit_ln, count(j.k) filter (where j.abgelehnt) abgelehnt, count(distinct j.monday) wochen, min(j.monday) montag, a.frist
  from alt a left join kennung n on n.ref = a.objekt_ref left join je j on j.k = n.k group by a.id, a.n, n.k, a.frist)
select case when k is null then 'bleibt offen : Kasten nicht mehr im Plan' when schichten = 0 then 'bleibt offen : keine Schicht bis heute' when wochen > 1 or frist is null or frist not between montag and montag + 6 then 'bleibt offen : Woche nicht eindeutig'
            when mit_ln = schichten then 'SCHLIESST : jeder LN ist da' else 'bleibt offen : mindestens ein LN fehlt wirklich' end urteil,
       count(*) zeilen, sum(schichten) schichten, sum(mit_ln) mit_ln, sum(abgelehnt) abgelehnt from z group by 1 order by 1;
rollback;
