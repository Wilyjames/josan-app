-- C2-BLOCKADEN, 23.12.2026 : « An 263 Stellen geht es nicht weiter, 1934 warten » — LA PREUVE EN UNE SEULE LECTURE. À jouer par COORD2.
-- Lecture seule : aucun nom, aucun motif, aucun montant, aucune écriture. Marche AVANT et APRÈS chaque pose (n'appelle aucune fonction nouvelle).
-- vorher : lu en production le 23.12. vers 13:00 (BLOCKADEN-263-1223.md) ; vide = jamais compté, le premier passage donne le nombre de départ.
-- nachher : ce qui doit rester ; « ab » : après quelle pose. Le tableau complet, écran compris : prets/C2-BLOCKADEN-NACHWEIS.md
with k as (
  select coalesce((select value from public.app_config where key = 'read_from'), '{}'::jsonb) v
), a as (   -- les ordres du Zwilling encore ouverts, sans la paie
  select x.* from public.zwilling_auftraege x
   where x.status in ('vorschlag', 'wartet_ja') and coalesce(x.ablauf, '') !~* 'lohn|vorschuss|gehalt|pfaendung'
     and not exists (select 1 from public.zwilling_ablauf_domaene d where d.ablauf_id = x.ablauf and d.domaene = 'lohn')
), n as (   -- les cloches encore ouvertes des comptes du bureau
  select x.*, coalesce(p.aktiv, true) konto_aktiv from public.notifications x join public.profiles p on p.id = x.empfaenger_id
   where p.role = 'disposition' and x.zurueckgezogen_am is null and x.bestaetigt_am is null
), konto as (   -- par compte ; le compte le plus chargé est celui de la phrase
  select empfaenger_id, count(*) alte_regel, count(*) filter (where prioritaet = 'kritisch' or (prioritaet = 'wichtig' and gelesen_am is null)) regel_der_app
    from n where konto_aktiv group by empfaenger_id order by 2 desc limit 1
), dossier as (
  select e ->> 'id' id from public.app_state s, jsonb_array_elements(coalesce(nullif(s.value, ''), '[]')::jsonb) e
   where s.key = 'state:ketten' and e ->> 'kette' = 'funktion_folge' and coalesce(jsonb_typeof(e -> 'abgebrochen'), 'null') = 'null'
     and public.alt_ablauf_weg(coalesce(nullif(e #>> '{kontext,folge,modell,id}', ''), split_part(e ->> 'id', ':', 2)))
)
select * from (values
  (1, 'Meldungen des vollsten Kontos, alte Regel (so entstanden 206 und 1340)', 1959, (select alte_regel::int from konto), null::int, 'sinkt mit Zeile 6; hält nichts mehr auf, sobald die App mit Los 1 und 7 läuft'),
  (2, 'Dasselbe Konto, Regel der App: was wirklich offen ist', 22, (select regel_der_app::int from konto), 22, 'höchstens so viele, plus neue seit dem 23.12.'),
  (3, 'Vorschläge des Zwillings ohne Antwort (ohne Lohn)', 332, (select count(*)::int from a), null, 'Zeile 4 geht ab; der Rest braucht ein Ja oder Nein und endet nach 14 Tagen'),
  (4, 'davon doppelt: ein neuerer Auftrag für dieselbe Sache ist da', null, (select coalesce(sum(z.c - 1), 0)::int from (select count(*) c from a
        where a.geste in ('vw.nachweisAblauf.dokumentAnfordern', 'pl.anforderungen.anforderungStellen.anforderungErinnern', 'st.feldAendern')
        group by a.geste, regexp_replace(a.schluessel, ':[^:]*$', '')) z), 0, '143000 und zwilling:selbst_aufraeumen_1223, nach einer Stunde'),
  (5, 'Vorschläge älter als 14 Tage', null, (select count(*)::int from a where a.stufe in (2, 3) and a.erstellt_am < now() - interval '14 days' and a.schluessel !~ '^(ereignis|v2dossier):'), 0,
        '143000 und zwilling:selbst_aufraeumen_1223, nach einer Stunde; ein zurückgekehrter Auftrag zählt hier neu 14 Tage mit'),
  (6, 'Alte Informationen im Büro, über 14 Tage', null, (select count(*)::int from n where n.created_at < now() - interval '14 days' and n.prioritaet <> 'kritisch' and coalesce(n.an, '') <> 'dispo:lohn'
        and n.typ = any (array['zuweisung_status', 'kraftstoff_freigabe', 'kraftstoff_freigabe_korrigiert', 'fz_protokoll', 'unterkunft_zugewiesen', 'unterkunft_beendet', 'unterkunft_belegung_beendet',
          'unterkunft_zuordnung_geaendert', 'unterkunft_zuordnung_beendet', 'unterkunft_zuordnung_wieder_geoeffnet', 'unterkunft_entscheidung', 'unterkunft_problem_erledigt', 'antrag_entschieden', 'antrag_entfallen',
          'antrag_geloescht', 'antrag_wiederhergestellt', 'statistik_entscheidung', 'statistik_kosten_zurueck', 'statistik_regeln', 'statistik_zeitraum_geaendert', 'statistik_zeitraum_zurueck',
          'statistik_zuordnungen_entschieden', 'statistik_zuordnungen_zurueck'])), 0, '143100 und zwilling:meldungen_ablegen_1223; 1000 je Stunde'),
  (7, 'Meldungen bei gesperrten Konten', null, (select count(*)::int from n where not n.konto_aktiv and (n.gelesen_am is null or n.prioritaet = 'kritisch') and n.an like 'dispo:%' and n.an <> 'dispo:lohn'
        and n.typ !~* 'lohn|vorschuss|gehalt|pfaendung'), 0, '143100 und zwilling:selbst_aufraeumen_1223; 400 je Stunde'),
  (8, 'Offene Dossiers der am 17.12. entfernten Abläufe', 28, (select count(*)::int from dossier), 0, '143000, dann von Hand zwilling_alte_dossiers_schliessen(true)'),
  (9, 'Hinweise, die seit 7 Tagen niemand mehr meldet', 74, (select count(*)::int from public.zwilling_fakten z where z.offen and z.quelle in ('kompass', 'assistent') and z.letzte_am < now() - interval '7 days'), 0,
        '142000 und zwilling:selbst_aufraeumen_1223, nach einer Stunde (74 zählte schon ab 24 Stunden)'),
  (10, 'Von selbst zurückgezogen, mit Grund, nichts gelöscht', 0, (select count(*)::int from public.zwilling_auftraege x where x.ergebnis ? 'selbst_zu') + (select count(*)::int from public.notifications x
        where x.zurueckgezogen_am is not null and x.daten ->> 'zurueck_grund' in ('info_abgelegt', 'konto_inaktiv', 'erledigt', 'vorbei')), null, 'steigt um das, was in den Zeilen 1 und 3 bis 7 von selbst verschwindet'),
  (11, 'Eingeschaltete Schlüssel von C2-BLOCKADEN (von 5)', 0, (select count(*)::int from k, jsonb_each_text(k.v) e where e.value = 'an' and e.key in ('zwilling:vorschlag_ja_1223', 'zwilling:ersatz_person_1223',
        'zwilling:warum_stau_1223', 'zwilling:selbst_aufraeumen_1223', 'zwilling:meldungen_ablegen_1223')), 5, 'wenn alle geschaltet sind')
) t(nr, was, vorher, jetzt, nachher, ab) order by nr;
