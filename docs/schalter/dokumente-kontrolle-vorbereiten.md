# Runbook · Schalter `dokumente:kontrolle_vorbereiten` — C9 legt den Kontrollbogen ab (FAUTE-A2-partiels-06)

24.12.2026 zurückgeholt (C4-LOTS-VILLE): „Kontrolle jetzt machen“ des Quality Managers braucht es. Ursprung: 13.11.2026, M2.a2-partiels (Audit 1113, lot partiels). Client + Migration 20261224000600 (Nummer A.mig, bus …060s).

Befund : das Recht `sonder.kontrolle_vorbereiten` (QCM C9, Migration 20261031137000 : administrator, einsatzleiter,
qualitaetsmanagement, projektmanager ; rechteKatalog.js:158 « … legt ihn ab, auch ohne das Schreibrecht „Dateien &
Postfach“ ») war tot : die Tür `dokumentAblage.nachfuehren` prüfte nur « dateien », und der Server
(app_state_teilrecht, Teil « dateien » von state:dokumente, 030200) hängt an schreiben.dateien. QM und PM : abgelehnt.

Code : `src/lib/dokument/kontrolleVorbereitenTuer.js` (Schalter, `c9Sitzung`, `c9Fremd`),
`src/lib/dokument/ablage.js` (nachfuehren : innere Wache + Export-Wache). Migration : neue Teilrecht-Zeile
('state:dokumente', 'kontrolle_vorbereiten', recht 'sonder.kontrolle_vorbereiten'), Form « schalter ».
Bank : `src/__tests__/audit-a2-partiels-1113/dokumente-kontrolle-vorbereiten-pglite.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute. Client : die Tür prüft « dateien ». Server : Teil « aus » = gleich (lässt
  nichts zusätzlich durch) ; im Banc für 16 Profile × 3 Schreibfälle identisch mit/ohne Migration.
- EIN (`"ein"` ; das Client liest « an » ODER « ein », die Base nur « ein » → **"ein" setzen**) : wer C9 trägt, darf
  einen Kontrollbogen (Vorlage JOS-QM-FB-IBK-001) ANLEGEN und einen NICHT eingefrorenen Kontrollbogen AKTUALISIEREN ;
  nie ein anderes Dokument, nie einen signierten/archivierten Bogen, nie etwas entfernen.

Es ist ein HINZUGEFÜGTES Recht (Entscheidung C9 des Eigentümers) ; trotzdem AUS geliefert, A schaltet nach Beweis.

## Reihenfolge
1. Migration 20261224000600 (staging, dann production), Sonde vorher/nachher : nur die Zeile
   `state:dokumente|kontrolle_vorbereiten` kommt hinzu (md5 regel = 69968f803c23a53d5151ff60a06ab5e4 im PGlite) ;
   alle anderen Teile unverändert (z. B. dateien = 6b2163b46c133bd574558ffecb31f1aa).
2. Code ausgerollt (Train 37).
3. Einschalten :
```sql
update public.app_config set value = value || '{"dokumente:kontrolle_vorbereiten": "ein"}'::jsonb where key = 'read_from';
```

## Rücksprung
```sql
update public.app_config set value = value - 'dokumente:kontrolle_vorbereiten' where key = 'read_from';
```
Migration (nur wenn nötig) : `delete from public.app_state_teilrecht where grundschluessel = 'state:dokumente' and bereich = 'kontrolle_vorbereiten';`

## Beweis
Als QM eine Kontrolle öffnen, « Kontrollbogen vorbereiten » : vorher Refus « Keine Berechtigung … Dateien », nachher
« Neue Version des Kontrollbogens angelegt ». Als QM ein anderes Dokument anlegen : weiterhin abgelehnt.
