# Schalter `projekte:lv_summe_tracker_1204` — Kopfzeile « Alle Lose » nach dem Tracker (C4-D2b, M10-C5, 04.12.2026)

Defekt C4-D2b : unter Tracker AN (Kästchen Nachtrag-Modell AUS) sagt die Kopfzeile von « LV & Lose » « Alle Lose : 0,00 € / 108.983,50 € ·
Rest 108.983,50 € », während das Cockpit desselben Bildschirms Rest 54.270,60 € zeigt (lvLose.js zählt nur bestätigte Rechnungen).
Entscheidung M10 pt 36 (Datei von M11, minimal). Schlüssel CLIENT (`read_from`), Standard AUS. Code : `trackerSchalter1204.js#lvSummeKopf`,
2 Zeilen in `LvLosePanel.jsx` (gleiche Darstellung, nur die drei Beträge). Keine Migration, keine Edge.

## AUS
Wie gestern (Banc `offenbach-tracker-1204-c5-kopf` : HTML identisch mit Schlüssel fehlt / « aus » / « true »).

## AN
Unter Tracker AN : bezahlt / Budget / Rest = die Werte des Tracker-Cockpits. Tracker AUS oder Rechenfehler : wie gestern.

## Kontrolle (M3, Staging)
Schlüssel AN → Projekt mit Tracker → LV & Lose : Kopfzeile = Cockpit.

## Rückweg
Schlüssel AUS (sofort). Nichts wird gespeichert.
