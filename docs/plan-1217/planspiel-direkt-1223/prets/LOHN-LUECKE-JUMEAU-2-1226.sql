-- JUMEAU-2 26.12. — E) Zugesagte Schichten ohne Feststellung UND ohne freigegebene Ist-Zeit : warum? Nur lesen, nur Zahlen, keine Namen.
-- Jede Schicht steht in genau EINER Zeile, in dieser Reihenfolge geprüft ; die Summe je Monat ist « zugesagt_ohne_beides » + « ist_wartet » aus D2.
with b as (select distinct on (woche_tag, namens_schluessel, schicht_key) woche_tag, namens_schluessel nk, schicht_key sk, status::text st, name, stellvertretend,
    case when schnappschuss ->> 'd' ~ '^\d{4}-\d{2}-\d{2}' then left(schnappschuss ->> 'd', 10)::date end tag, substring(schicht_key from '^(b\d+:t\d+:p\d+)') platz
  from public.schicht_bestaetigungen order by woche_tag, namens_schluessel, schicht_key, entschieden_am desc),
f as (select e.eintrag_id wk, s.key sk, s.value ->> 'st' st from public.durchfuehrung_kv_eintraege e, jsonb_each(case when jsonb_typeof(e.daten -> 'schichten') = 'object' then e.daten -> 'schichten' else '{}'::jsonb end) s where e.quelle = 'state:durchfuehrung'),
i as (select 'b' || block_idx || ':t' || tag_idx || ':p' || pos_idx platz, woche_tag, status::text st from public.ist_zeiten),
z as (select substring(z.source_key from '^plan:(.*):b\d+:t\d+:p\d+$') woche_tag, substring(z.source_key from '(b\d+:t\d+:p\d+)$') platz, s.status::text st, s.von, s.bis,
    lower(btrim(coalesce(nullif(btrim(z.abgerechnet_name), ''), z.gemeldet_name))) nk
  from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where z.source_key like 'plan:%'),
bezahlt as (select b.woche_tag, b.nk, substring(b.sk from ':t(\d+)') t, b.sk from b where b.st = 'bestaetigt'
    and (exists (select 1 from f where f.wk = b.woche_tag || '_' || b.nk and f.sk = b.sk and f.st = 'durchgefuehrt') or exists (select 1 from i where i.woche_tag = b.woche_tag and i.platz = b.platz and i.st = 'ok'))),
x as (select b.*, z.st plan_st, z.nk plan_nk, z.von, z.bis,
    (select a.daten ->> 'typ' from public.antraege_kv_eintraege a where a.quelle = 'state:antraege' and a.daten ->> 'status' = 'genehmigt' and lower(btrim(a.daten ->> 'name')) = b.nk
       and left(coalesce(nullif(a.daten ->> 'von', ''), '9999-12-31'), 10) <= b.tag::text and left(coalesce(nullif(a.daten ->> 'bis', ''), a.daten ->> 'von'), 10) >= b.tag::text limit 1) weg,
    exists (select 1 from bezahlt o where o.woche_tag = b.woche_tag and o.nk = b.nk and o.t = substring(b.sk from ':t(\d+)') and o.sk <> b.sk) andere_bezahlt,
    exists (select 1 from z o where o.woche_tag = b.woche_tag and o.nk = b.nk and substring(o.platz from ':t(\d+)') = substring(b.sk from ':t(\d+)') and o.platz <> b.platz) andere_im_plan,
    exists (select 1 from i where i.woche_tag = b.woche_tag and i.platz = b.platz) ist_da,
    exists (select 1 from public.zeitbefunde q where q.tag = b.tag and lower(btrim(q.ma_name)) = b.nk and q.praesenz = 'anwesend') praesenz_da
  from b left join z on z.woche_tag = b.woche_tag and z.platz = b.platz
  where b.st = 'bestaetigt' and b.tag >= '2026-10-01' and b.tag < (now() at time zone 'Europe/Berlin')::date
    and not exists (select 1 from f where f.wk = b.woche_tag || '_' || b.nk and f.sk = b.sk)
    and not exists (select 1 from i where i.woche_tag = b.woche_tag and i.platz = b.platz and i.st = 'ok')),
g as (select x.*, case
    when plan_nk is null and andere_im_plan then '1 Platz weg, Person an dem Tag an anderer Stelle im Plan'
    when plan_nk is null then '2 nicht mehr im Plan'
    when plan_nk <> nk and andere_im_plan then '3 Platz jetzt von jemand anderem, Person an anderer Stelle im Plan'
    when plan_nk <> nk then '4 Platz jetzt von jemand anderem'
    when plan_st in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt') then '5 ' || plan_st
    when weg is not null then '6 abwesend: ' || weg
    when andere_bezahlt then '7 andere Schicht am selben Tag schon festgestellt oder mit Ist-Zeit'
    when ist_da then '8 Ist-Zeit gemeldet, wartet auf Freigabe'
    when praesenz_da then '9 Präsenz eingetragen, nicht festgestellt'
    else '99 steht im Plan, nichts belegt: ohne Lohn' end grund from x)
select to_char(tag, 'YYYY-MM') monat, grund, count(*) schichten, count(distinct nk) personen, count(distinct woche_tag) wochen, count(*) filter (where stellvertretend) vom_buero_zugesagt,
  round((sum(case when von is null or bis is null then 0 else extract(epoch from (bis - von)) / 3600 + case when bis <= von then 24 else 0 end end))::numeric, 1) stunden_brutto from g group by 1, 2 order by 1, 2;
-- E2) Gegenprobe : so viele Zusagen der letzten Monate finden ihren Platz im Plan (Schlüssel passt?).
select count(*) zusagen, count(*) filter (where exists (select 1 from public.schicht_zeilen z where z.source_key = 'plan:' || b.woche_tag || ':' || substring(b.schicht_key from '^(b\d+:t\d+:p\d+)'))) platz_im_plan from public.schicht_bestaetigungen b where b.schnappschuss ->> 'd' >= '2026-10-01';
