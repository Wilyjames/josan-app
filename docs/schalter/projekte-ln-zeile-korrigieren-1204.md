# Schalter `projekte:ln_zeile_korrigieren_1204` — LN-Zeile im Los korrigieren / entfernen (C4-D6a, M10-C5, 04.12.2026)

Defekt C4-D6a : eine gespeicherte LN-Zeile des Loses lässt sich nicht korrigieren (Mengen, LN-Nr., Datum, Rechnungs-Nr.) und nicht entfernen ;
`trackerDaten.js#lnFeldPatch` kennt nur Bemerkung, bezahlt am, Rechnung brutto. Entscheidung M10 pt 36 (Datei von M11, minimal).
Schlüssel CLIENT (`read_from`), Standard AUS. Code : `trackerSchalter1204.js`, `trackerDaten.js` (`lnFeldPatch` erweitert,
`lnZeileEntfernenPatch` neu). Beide liefern einen Patch für die Tür « aendern » des Projekts (dieselbe wie heute → Verlauf des Projekts).
**NUR die Datenschicht** : der Knopf « korrigieren / entfernen » im Bildschirm (TrackerLos.jsx, Darstellung von M11) fehlt noch → M11.

## AUS
Wie gestern (« Unbekanntes LN-Feld », Entfernen abgelehnt).

## AN
`lnFeldPatch` nimmt zusätzlich `ln`, `datum` (ISO), `rechnungNr`, `mengen` ({Position: Zahl ≥ 0}, 0 = entfernt) ; `lnZeileEntfernenPatch`
entfernt die Zeile. Negative Mengen werden abgelehnt.

## Kontrolle (M3, Staging)
Seit dem 06.12 mit Knopf : siehe Nachtrag unten.

## Rückweg
Schlüssel AUS (sofort). Geänderte Zeilen bleiben geändert (Verlauf des Projekts).

## Nachtrag 06.12 (M40-W2, Mission 4 von M3) : der Knopf im Bildschirm
Der fehlende Knopf ist jetzt da, unter **demselben** Schlüssel (kein neuer Schlüssel ; laut Karte von M3 vom 06.12, 15:20Z, ist er in der Prod AN : **der Knopf ist also ab der Einspielung sichtbar**).
- Ort : `TrackerLos.jsx`, Tabelle « Erfassung (Leistungsnachweise) » (Los-Ansicht im LV & Lose **und** im Nachtrag-Modell).
- Nur mit Schreibrecht (`darf`, wie die übrigen Felder der Zeile) : je LN-Zeile ein Knopf « Korrigieren » (44 px) in der Zelle LN-Nr. (keine neue Spalte : der Knopf ist ohne seitliches Scrollen sichtbar).
- Der Knopf öffnet unter der Tabelle eine Karte : LN-Nr., LN-Datum, Rechnungs-Nr., Mengen je Position des LV (leer oder 0 = keine Menge) ;
  « Korrektur speichern », « Abbrechen », « Zeile entfernen » (mit Rückfrage « Ja, entfernen » / « Nein »).
- Geschrieben wird über dieselbe Tür wie heute (`aendern` → Verlauf des Projekts, `projekt_geaendert`), mit den Patches von M10-C5.
  Die Tür liest den Stand frisch ; hat sich die Zeile inzwischen geändert (anderer Tab), wird **nichts** geschrieben (« Diese LN-Zeile wurde inzwischen geändert »).
- Negative Mengen werden abgelehnt und genannt. Rechte unverändert.
- AUS oder ohne Schreibrecht : Bildschirm von gestern, aufs Byte (Bank `offenbach-ln-zeile-geste-1206-aus`). Bank des Geste : `offenbach-ln-zeile-geste-1206`.

### Kontrolle (M3, Staging)
Projekt mit Nachtrag-Modell, Los öffnen, Zeile « Korrigieren » : eine Menge ändern, speichern → Zeile und Verlauf des Projekts zeigen die Änderung.
Zweiter Tab mit derselben Zeile : dort speichern → Meldung « inzwischen geändert », nichts geschrieben. « Zeile entfernen » → Rückfrage, dann weg.

