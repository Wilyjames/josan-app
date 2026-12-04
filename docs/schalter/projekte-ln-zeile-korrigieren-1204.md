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
Erst wenn M11 den Knopf gesetzt hat. Vorher : nichts sichtbar.

## Rückweg
Schlüssel AUS (sofort). Geänderte Zeilen bleiben geändert (Verlauf des Projekts).
