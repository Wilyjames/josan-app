-- JUMEAU-2 26.12. — D) Woher kommen die Stunden des Lohns seit Oktober? Nur lesen, nur Zahlen, keine Namen.
-- D1) Ist-Zeiten je Monat und Stand. Nur « ok » (freigegeben) zählt im Lohn ohne Durchführung.
select to_char(coalesce(updated_at, created_at) at time zone 'Europe/Berlin', 'YYYY-MM') monat, status::text stand, count(*) zeilen, max(updated_at) zuletzt from public.ist_zeiten where updated_at >= '2026-10-01' group by 1, 2 order by 1, 2;
-- D2) Woran hängt der Lohn je Monat? Zugesagte Schichten der Vergangenheit : mit Ist-Zeit, mit Feststellung, mit nichts von beidem (= nicht bezahlt).
with b as (select distinct on (woche_tag, namens_schluessel, schicht_key) woche_tag, namens_schluessel, schicht_key, status::text st,
    case when schnappschuss ->> 'd' ~ '^\d{4}-\d{2}-\d{2}' then left(schnappschuss ->> 'd', 10)::date end tag,
    substring(schicht_key from '^b(\d+)')::int bi, substring(schicht_key from ':t(\d+)')::int t, substring(schicht_key from ':p(\d+)$')::int p
  from public.schicht_bestaetigungen order by woche_tag, namens_schluessel, schicht_key, entschieden_am desc),
f as (select e.eintrag_id wk, s.key sk, s.value ->> 'st' st from public.durchfuehrung_kv_eintraege e, jsonb_each(case when jsonb_typeof(e.daten -> 'schichten') = 'object' then e.daten -> 'schichten' else '{}'::jsonb end) s where e.quelle = 'state:durchfuehrung'),
x as (select b.*, exists (select 1 from f where f.wk = b.woche_tag || '_' || b.namens_schluessel and f.sk = b.schicht_key) fest,
    (select i.status::text from public.ist_zeiten i where i.woche_tag = b.woche_tag and i.block_idx = b.bi and i.tag_idx = b.t and i.pos_idx = b.p limit 1) ist from b)
select to_char(tag, 'YYYY-MM') monat, count(*) schichten, count(*) filter (where st = 'bestaetigt') zugesagt, count(*) filter (where st = 'abgelehnt') abgesagt,
  count(*) filter (where st = 'bestaetigt' and fest) zugesagt_festgestellt, count(*) filter (where st = 'bestaetigt' and not fest and ist = 'ok') nur_ist_freigegeben,
  count(*) filter (where st = 'bestaetigt' and not fest and ist is not null and ist <> 'ok') ist_wartet, count(*) filter (where st = 'bestaetigt' and not fest and ist is null) zugesagt_ohne_beides
  from x where tag >= '2026-09-01' and tag < (now() at time zone 'Europe/Berlin')::date group by 1 order by 1;
-- D2b) Gegenprobe zu D2 : so viele Feststellungen finden ihre Zusage. Steht « mit_zusage » auf 0, passt der Schlüssel nicht, und D2 zählt nicht.
with f as (select e.eintrag_id wk, s.key sk from public.durchfuehrung_kv_eintraege e, jsonb_each(case when jsonb_typeof(e.daten -> 'schichten') = 'object' then e.daten -> 'schichten' else '{}'::jsonb end) s where e.quelle = 'state:durchfuehrung')
select count(*) feststellungen, count(*) filter (where exists (select 1 from public.schicht_bestaetigungen b where b.woche_tag || '_' || b.namens_schluessel = f.wk and b.schicht_key = f.sk)) mit_zusage from f;
-- D3) Lebt die Durchführung noch? Letzte Feststellung je Monat, aus dem Eintrag selbst (nicht aus updated_at).
select to_char((s.value ->> 'ts')::timestamptz at time zone 'Europe/Berlin', 'YYYY-MM') monat, s.value ->> 'st' stand, count(*) schichten, max(s.value ->> 'ts') zuletzt
  from public.durchfuehrung_kv_eintraege e, jsonb_each(case when jsonb_typeof(e.daten -> 'schichten') = 'object' then e.daten -> 'schichten' else '{}'::jsonb end) s where e.quelle = 'state:durchfuehrung' and coalesce(s.value ->> 'ts', '') ~ '^\d{4}-' group by 1, 2 order by 1, 2;
-- D4) Welche Monate sind abgeschlossen, und kam der Lohn aus Abrechnungsminuten?
select eintrag_id monat, daten ->> 'status' stand, updated_at from public.monatsabschluss_kv_eintraege where eintrag_id >= '2026-09' order by 1;
select to_char(tag, 'YYYY-MM') monat, count(*) befunde, count(*) filter (where nullif(btrim(coalesce(to_jsonb(z) ->> 'abrechnung', to_jsonb(z) -> 'daten' ->> 'abrechnung', '')), '') is not null) mit_abrechnungsminuten, max(updated_at) zuletzt from public.zeitbefunde z where tag >= '2026-09-01' group by 1 order by 1;
-- D5) Die Schlüssel, die hier mitreden.
select k.key schluessel, k.value stand from public.app_config c, jsonb_each_text(c.value::jsonb) k where c.key = 'read_from' and k.key in ('durchfuehrung', 'durchfuehrung:lage_zuerst_1223', 'durchfuehrung:masse_ohne_abwesende_1223', 'lohn:ist_schritte_schreiben_1117', 'lohn:ist_durchfuehrung_schreiben_1118', 'lohn:ist_gilt_bestaetigt_1117', 'abschluss.durchfuehrung_pflicht', 'schreib_zeile.durchfuehrung', 'lies_zeile.durchfuehrung') order by 1;
