# Schalter `projekte:rechnung_mehrere_ln_1204` — eine Rechnung für mehrere LN (M10 pt 33, M10-C5, 04.12.2026)

Entscheidung M10 pt 33 (DECISIONS-M10-1204.md) : « une même facture peut couvrir plusieurs LN sans passer en ⚠ Doppelt (seul un même LN-Nr.
deux fois est un doublon) ». Heute markieren Tracker T51 (`tracker.js#lnStatusProjekt`) und Nachtrag-Modell (`nachtragModell.js#modellLn`)
eine zweite Zeile mit derselben Rechnungs-Nr. als « ⚠ Doppelt » und zählen sie nicht. Dateien von M11 : minimale Korrektur (pt 36).
Schlüssel CLIENT (`read_from`), Standard AUS. Code : `trackerSchalter1204.js`, je eine Bedingung in `tracker.js` und `nachtragModell.js`.

## AUS
Wie gestern (gleiche Rechnungs-Nr. zweimal = « ⚠ Doppelt »).

## AN
Nur dieselbe LN-Nr. zweimal ist ein Doppel. Zeilen mit derselben Rechnungs-Nr. und verschiedenen LN zählen jede für sich (jede mit dem
Bruttobetrag, der in IHRER Zeile steht — wer eine Rechnung auf mehrere LN verteilt, trägt je Zeile den Anteil ein).

## Kontrolle (M3, Staging)
Schlüssel AN → Los mit zwei LN derselben Rechnung → beide « Bezahlt » ; dieselbe LN-Nr. zweimal → « ⚠ Doppelt ».

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
