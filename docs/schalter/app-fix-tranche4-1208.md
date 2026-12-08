# Schalter `app:fix_tranche4_1208` (Client) — Befunde der Volllektüre App.jsx, Zeilen 16900–22520

08.12.2026, M3 (Mission M3, Bericht `AUDIT-COMPLET-1208/app-16900-22520.md`). Branche `m3/fix-app4-1208`.
**Standard AUS** (fehlt in `read_from`). Keine Migration, keine Edge, kein neuer dynamischer Import.

## Was der Schalter tut
- **AUS:** die App von gestern. Bank `app-tranche4-render.test.jsx`: alle acht Adressen der MA-App
  (`/ma/heute` … `/ma/profil`), und `ZertPflege` rendern Byte für Byte wie vor dem Patch
  (md5 gleich, gegen eine lokale Kopie der App von gestern gemessen). Jeder Geste der Bank
  `app-tranche4-quelle.test.js`: AUS = dieselben Aufrufe in derselben Reihenfolge.
- **AN:** die folgenden Korrekturen.

| Nr. | Wo | AN |
|---|---|---|
| 1 (BLOQUANT) | Finanzen › Baustellen, „Rechnungs-Nr. (Kasten)“ | Das Feld trägt `key` = Nr.: nach „Vorschlag übernehmen“ oder einer Änderung von anderswo zeigt es die echte Nr.; ein Fokus/Blur entfernt keine Zuordnung mehr. |
| 3 | `setKasten` | Abgerechnete Woche (`abschluss[tag].abgerechnet`) → Ablehnung mit Toast, nichts geschrieben (wie `reSync`/`propagateNr`). |
| 10 | Manuell erfasste Rechnung „×“ | Frage (`gefahr`) vor dem Entfernen. |
| 14 | `computeFuel` | Ein Fehler in Woche n: die schon berechneten Wochen werden gespeichert, Toast, keine unbehandelte Promise. |
| 16, 17, 18 | Finanzen, Texte | „Tab „Stammdaten““; Vorjahr = `selM − 1`; Titel „WOCHENBERICHT“ im Wochenmodus. |
| 38 (Teil) | Pauschale „×“ | Frage vor dem Entfernen (die Schreibrecht-Garde bleibt beim Server; nicht geändert). |
| 39 | Rechnungs-Vorschläge | `clean(x.anr)` wie die manuelle Liste. |
| 40 | `KM`-Memo | hängt an `fin`/`sd` statt am jedes Mal neuen `F` (Ergebnis gleich). |
| 11 | Zugänge „Deaktivieren“ | Frage vor dem Sperren (Aktivieren ohne Frage). |
| 15 | Konto › Geburtstag | „Zukunft“ gegen den Berliner Tag (`isoDay`), nicht den UTC-Tag. |
| 44 | Konto › Speichern | ohne `setDispoProfiles` kein „Gespeichert“; Ablehnung der Zusage → Toast. |
| 36 (Teil) | Konstante Texte | „E-Mail eingeben“, „Reset“, „Noch kein Konto …“, „Rechnungs-Nr. entfernt“, „Krankmeldung gesendet …“/„Antrag gesendet“ über `tt`. |
| 30 | Antrag, `!tor.ok` | Das Modal bleibt offen (Regel n°124). |
| 43 | AntragModal | Ein Rejet von `onSubmit` entsperrt den Knopf und zeigt den Fehler. |
| 41 | MaChat (Rückfall `ma.team=alt`) | `setMsgs` funktional. |
| 7 | MaAntraege | Lesefehler `state:lnanfragen` → Hinweis. |
| 12 | FirstLogin | „Willkommen …“ erst nach dem Verdikt (`rueckmeldung`, wie MaProfil). |
| 25 | ZertPflege, `austrittGesperrteMelden`, `planHinweiseMelden` | `logEreignis` abgelehnt → `console.warn` + Toast „Verlauf konnte nicht geschrieben werden.“ |

## Nicht geändert: nicht montierte Schirme
`MaProfil` (`MQ_PROFIL=true`, App.jsx:654 → `ProfilMaquette`), `MaUnterkunftPanel` und `MaFahrgemeinschaftPanel`
(nur unter `!MQ_PROFIL`) und `MaStunden` (`MQ2.stunden=true`, eingefroren → `maDesign2/stunden/Stunden.jsx`) werden
nicht gerendert. Die Befunde 2, 4, 5, 6, 8, 9, 19, 22, 23, 24 (Profil/FG), 27, 28, 29 betreffen nur diese toten
Zweige: hier unverändert (der Bank `t44-mq-profil/pw-hinweis-10` verlangt das sogar für 19). Ob die lebenden
Nachfolger dieselben Lücken haben, ist eine eigene Prüfung (Modul-Tranche).

Rechnungs-Nr.: kein Betrag ändert sich (Anzeige und Eingabe; `reSync`/`propagateNr`/Register unberührt).

## Bänke
`src/__tests__/m3-fix-app4-1208/app-tranche4-quelle.test.js` (Gesten aus der Quelle gelesen, AUS/AN) und
`src/__tests__/m3-fix-app4-1208/app-tranche4-render.test.jsx` (Render der MA-App; mit `APP_FIX4_BASIS=<Kopie der App von gestern>`
zusätzlich md5-Vergleich mit gestern) — UTC und Europe/Berlin.

## Einschalten / Zurück (Regel der Eigentümerin 08.12: wird AN ausgeliefert)
Einschalten (Staging, dann Produktion):
```sql
update public.app_config set value = value || jsonb_build_object('app:fix_tranche4_1208','an') where key='read_from';
```
Zurück (der Schlüssel bleibt der Rückweg):
```sql
update public.app_config set value = value - 'app:fix_tranche4_1208' where key='read_from';
```
Wirkung beim Einschalten auf die Daten: **keine Zeile, keine Glocke, keine Aufgabe** — alle Punkte wirken erst bei der
nächsten Geste (Frage, Ablehnung, Hinweis, Toast). Keine Lohnrechnung berührt (lohn.js, lohn/logic.js unverändert;
`computeFuel` speichert nur Kraftstoff-Wochen, die ohnehin berechnet wurden).
Zählung (nur lesen, nur Anzahlen) — wie viele Gesten AN anders beantwortet:
`wochen_abgerechnet`, `kaesten_mit_nr_in_abgerechneten_wochen` (dort lehnt `setKasten` künftig ab),
`manuelle_rechnungen`, `pauschalen` (dort fragt „ד künftig) — SQL in der Übergabe (M3 08.12).
