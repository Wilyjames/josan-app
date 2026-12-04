# Schalter `projekte:ln_menge_ab_null_1204` — LN-Mengen ≥ 0 bei der Erfassung (C4-D6b, M10-C5, 04.12.2026)

Defekt C4-D6b: « Leistungsnachweis erfassen » im Los nimmt « -180 » als Menge an ; Spez. Erfassung: Dezimalzahl ≥ 0.
Entscheidung M10 pt 36 (Datei von M11). Schlüssel CLIENT (`read_from`), Standard AUS. Code: `trackerSchalter1204.js`, eine Bedingung in
`src/modules/projekte/eingabe.js#lnMengenAusEingabe`. Keine Migration, keine Edge.

## AUS
Wie gestern : eine negative Menge wird übernommen.

## AN
Eine negative Menge wird abgelehnt und genannt (wie ein unlesbarer Wert) ; 0 bleibt « leer », Dezimalzahlen wie bisher.

## Kontrolle (M3, Staging)
Schlüssel AN → Los › Leistungsnachweis erfassen › « -180 » → Hinweis auf die Position, nichts gespeichert.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
