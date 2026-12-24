-- LOTS-RESTES, 24.12.2026, pour COORD. LECTURE SEULE : des nombres, aucun nom de personne, aucun montant, aucune écriture.
-- Une seule requête, trois questions (LECTURES.md, n° 4, 5 et 6). Colonnes : frage, was, zahl.
--   4 · Kaiserlei, LN préparé qui couvre le 14.12. : ses lignes contre le Wochenplan des mêmes jours, et la Schicht 20:00–06:00.
--       « Schichten im Plan, nicht am LN » > 0 : ce jour resterait « Fehlend » ; b553a9053b0 le corrige quand la ligne se prend.
--   5 · LN archivés comptés sous Kaiserlei : quel lieu le papier nomme-t-il ?
--   6 · LN préparés qui gardent « Arbeitszeit fehlt » alors que le Wochenplan a l'heure : le bouton de h198 les ferme d'un clic.
-- Les trois rangements des LN sont lus (liste vivante, table des documents, versions sorties) ; un document compte une fois, sa dernière version seule.
with liste as (select case when jsonb_typeof(value::jsonb) = 'string' then (value::jsonb #>> '{}')::jsonb else value::jsonb end w from public.app_state where key = 'state:dokumente'),
roh as (select 1 rang, d from liste, jsonb_array_elements(case when jsonb_typeof(w) = 'array' then w else '[]' end) d
        union all select 2, coalesce(daten, '{}'::jsonb) || jsonb_build_object('id', id, 'wurzel', wurzel, 'version', version, 'vorlage', vorlage, 'baustelle', baustelle, 'zustand', zustand, 'sids', to_jsonb(sids), 'zeitraum', zeitraum, 'felder', felder, 'tabellen', tabellen, 'zuErgaenzen', zu_ergaenzen) from public.ausgangsdokumente
        union all select 3, daten_text::jsonb from public.dokumente_versionen where daten_text like '{%'),
einmal as (select distinct on (d ->> 'id') d ->> 'id' id, coalesce(nullif(d ->> 'wurzel', ''), d ->> 'id') kette, coalesce((d ->> 'version')::int, 1) version, d ->> 'zustand' zustand, d ->> 'baustelle' kasten,
               coalesce(d ->> 'lnProjekt', '') projekt, coalesce(d #>> '{felder,baustelle,wert}', '') ort, d #>> '{zeitraum,von}' von, d #>> '{zeitraum,bis}' bis,
               case when jsonb_typeof(d -> 'sids') = 'array' then d -> 'sids' else '[]' end sids, case when jsonb_typeof(d -> 'zuErgaenzen') = 'array' then d -> 'zuErgaenzen' else '[]' end offen,
               case when jsonb_typeof(d -> 'tabellen') = 'object' then d -> 'tabellen' else '{}' end tabellen, case when jsonb_typeof(d -> 'unterschriften') = 'array' then jsonb_array_length(d -> 'unterschriften') else 0 end unterschriften,
               coalesce(d -> 'entscheidungen', '[]') @> '[{"art":"freigabe"}]' frei
          from roh where coalesce(d ->> 'vorlage', '') ilike 'LNW%' order by d ->> 'id', rang),
dok as (select distinct on (kette) * from einmal order by kette, version desc),
plan as (select s.id, s.datum, s.von, s.bis, s.projekt_nr, w.tag || '|' || p.block_index kasten, p.kasten -> 't' ->> s.wochentag titel,
                coalesce(nullif(btrim(s.sid), ''), '—') sid,
                (select count(*) from public.schicht_zeilen z where z.schicht_id = s.id and coalesce(btrim(z.gemeldet_name), '') <> '') personen
           from public.schichten s join public.plan_bloecke p on p.id = s.block_id join public.plan_wochen w on w.id = p.woche_id and w.deleted_at is null),
-- 4
kai as (select * from dok where zustand in ('Entwurf', 'zu ergänzen') and (projekt = 'offenbach-g011513011' or ort ilike '%Kaiserlei%') and '2026-12-14' between von and coalesce(bis, von)),
kai_zeilen as (select k.id, count(*) n from kai k, jsonb_each(k.tabellen) t, jsonb_array_elements(case when jsonb_typeof(t.value) = 'array' then t.value else '[]' end) z where t.key ~ '^blatt\d+$' and coalesce(z ->> 'name', '') <> '' group by 1),
kai_plan as (select distinct p.*, exists (select 1 from kai k where k.sids ? p.sid) am_ln from plan p join kai k on p.datum::text between k.von and coalesce(k.bis, k.von) where (p.projekt_nr = 'G011513011' or p.titel ilike '%Kaiserlei%') and p.personen > 0),
nacht as (select k.id, k.von, k.bis, k.unterschriften, k.frei, p.sid, z.gemeldet_name wer, p.datum,
            (select string_agg(coalesce(r ->> 'von', '') || '-' || coalesce(r ->> 'bis', ''), ',') from jsonb_each(k.tabellen) t, jsonb_array_elements(case when jsonb_typeof(t.value) = 'array' then t.value else '[]' end) r
              where t.key ~ '^blatt\d+$' and lower(btrim(coalesce(r ->> 'name', ''))) = lower(btrim(z.gemeldet_name)) and left(r ->> 'datumLang', 3) = to_char(p.datum, 'DD') || '.') am_ln
            from kai k join kai_plan p on not p.am_ln and p.datum::text between k.von and coalesce(k.bis, k.von) join public.schicht_zeilen z on z.schicht_id = p.id and coalesce(btrim(z.gemeldet_name), '') <> ''),
-- 5
arch as (select d.*, exists (select 1 from plan p where p.kasten = d.kasten and (p.projekt_nr = 'G011513011' or p.titel ilike '%Kaiserlei%')) kasten_kai from dok d where d.zustand = 'archiviert'),
-- 6 : le manque nomme la personne et le jour (« Arbeitszeit — Name, TT.MM.JJJJ »)
zeit as (select d.id, d.projekt, d.sids, m[1] wer, to_date(m[2], 'DD.MM.YYYY') tag from dok d, jsonb_array_elements(d.offen) o, regexp_match(o ->> 'label', '^Arbeitszeit — (.+), (\d{2}\.\d{2}\.\d{4})$') m
          where d.zustand in ('Entwurf', 'zu ergänzen') and d.unterschriften = 0 and not d.frei and o ->> 'feld' like 'zeit\_%' and coalesce(o -> 'pflicht', 'false') = 'true' and coalesce(o -> 'quittung', 'null') = 'null' and m is not null),
zeit_plan as (select z.*, (select bool_or(p.von is not null and p.bis is not null) from plan p join public.schicht_zeilen s on s.schicht_id = p.id where p.datum = z.tag and z.sids ? p.sid and btrim(s.gemeldet_name) = btrim(z.wer)) im_plan from zeit z)
select * from (values
  (41, '4 Kaiserlei', 'vorbereitete LN, die den 14.12. decken', (select count(*) from kai)),
  (42, '4 Kaiserlei', 'Zeilen mit Person am LN', (select coalesce(sum(n), 0)::bigint from kai_zeilen)),
  (43, '4 Kaiserlei', 'Schichten im Plan an diesen Tagen', (select count(*) from kai_plan)),
  (44, '4 Kaiserlei', 'Personen im Plan an diesen Tagen', (select coalesce(sum(personen), 0)::bigint from kai_plan)),
  (45, '4 Kaiserlei', 'Schichten im Plan, nicht am LN', (select count(*) from kai_plan where not am_ln)),
  (46, '4 Kaiserlei', 'Personen in diesen fehlenden Schichten', (select coalesce(sum(personen), 0)::bigint from kai_plan where not am_ln)),
  (47, '4 Kaiserlei', 'Schichten 20:00-06:00 im Plan', (select count(*) from kai_plan where von = '20:00' and bis = '06:00')),
  (48, '4 Kaiserlei', 'davon am LN', (select count(*) from kai_plan where von = '20:00' and bis = '06:00' and am_ln)),
  (49, '4 Kaiserlei', 'Schichten ohne gespeicherte Nummer (dann sagt Zeile 45 nichts)', (select count(*) from kai_plan where sid = '—')),
  (401, '4 Kaiserlei', 'Tage im Zeitraum des LN (hoechstens ein Monat)', (select max(coalesce(bis, von)::date - von::date + 1)::bigint from kai)),
  (402, '4 Kaiserlei', 'LN schon unterschrieben oder freigegeben (dann keine Knoepfe)', (select count(*) from kai where unterschriften > 0 or frei)),
  (403, '4 Kaiserlei', 'fehlende Personen, an dem Tag nicht am LN: Zeile aufnehmen', (select count(*) from nacht where am_ln is null)),
  (404, '4 Kaiserlei', 'fehlende Personen, an dem Tag mit 20:00-06:00 am LN: Schicht uebernehmen', (select count(*) from nacht where am_ln like '%20:00-06:00%')),
  (405, '4 Kaiserlei', 'fehlende Personen, an dem Tag mit anderer oder ohne Uhrzeit am LN', (select count(*) from nacht where am_ln is not null and am_ln not like '%20:00-06:00%')),
  (51, '5 Archiv', 'archivierte LN im Kasten oder Projekt Kaiserlei', (select count(*) from arch where kasten_kai or projekt = 'offenbach-g011513011')),
  (52, '5 Archiv', 'davon: das Papier nennt Kaiserlei', (select count(*) from arch where (kasten_kai or projekt = 'offenbach-g011513011') and ort ilike '%Kaiserlei%')),
  (53, '5 Archiv', 'davon: das Papier nennt Offenbach, nicht Kaiserlei', (select count(*) from arch where (kasten_kai or projekt = 'offenbach-g011513011') and ort ilike '%Offenbach%' and ort not ilike '%Kaiserlei%')),
  (54, '5 Archiv', 'davon: ein anderer Ort oder keiner', (select count(*) from arch where (kasten_kai or projekt = 'offenbach-g011513011') and ort not ilike '%Offenbach%' and ort not ilike '%Kaiserlei%')),
  (55, '5 Archiv', 'davon: mit dem Projekt selbst verbunden', (select count(*) from arch where projekt = 'offenbach-g011513011')),
  (61, '6 Uhrzeit', 'vorbereitete LN mit fehlender Arbeitszeit', (select count(distinct id) from zeit_plan)),
  (62, '6 Uhrzeit', 'davon LN der vier Offenbach-Projekte', (select count(distinct id) from zeit_plan where projekt like 'offenbach-g01151301%')),
  (63, '6 Uhrzeit', 'fehlende Zeilen gesamt', (select count(*) from zeit_plan)),
  (64, '6 Uhrzeit', 'Zeilen: der Wochenplan hat die Uhrzeit (ein Klick)', (select count(*) from zeit_plan where im_plan)),
  (65, '6 Uhrzeit', 'Zeilen: auch im Wochenplan ohne Uhrzeit', (select count(*) from zeit_plan where im_plan = false)),
  (66, '6 Uhrzeit', 'Zeilen: Person oder Schicht nicht mehr so im Plan', (select count(*) from zeit_plan where im_plan is null))
) r(nr, frage, was, zahl) order by nr;
