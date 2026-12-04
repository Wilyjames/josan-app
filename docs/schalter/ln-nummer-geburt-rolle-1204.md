# Schalter `ln:nummer_geburt_rolle_1204` — LN-Nummer bei der Geburt, auch auf dem Gerät der Einsatzleitung (D-C2-1, M10-C5, 04.12.2026)

Entscheidung M10 pt 56 : « le numéro est tiré par le serveur à la naissance quel que soit le rôle autorisé à faire naître le LN (D-C2-1),
sans élargir les droits d'écriture ». Defekt D-C2-1 (C2, am Bildschirm) : die Einsatzleitung plant den Kasten, planFolger lässt den Büro-LN
auf IHREM Gerät entstehen, `ln_nummer_ziehen` verlangt `schreiben.ln` (master, chefin, lnb) → 42501, der LN bleibt ohne Nummer.
Schlüssel SERVER (`read_from`, von SQL gelesen), Standard AUS. Migration `20261204202030_ln_nummer_geburt_rolle_1204.sql` :
`ln_nummer_ziehen` und `ln_nummer_zuordnen` neu definiert (gleiche Signatur, Körper von 20261204000100 mit Journal, NUR die Rechteprüfung
erweitert) ; Inverse `supabase/rollback/20261204202030_…_inverse.sql` (Körper von 20261204000100). **Migration posieren** (M3). Keine Edge.

## AUS
Wie gestern (nur `schreiben.ln`).

## AN
Zusätzlich darf ziehen / zuordnen, wer `state:dokumente` schreiben darf (`app_state_schreibbar`, dieselbe Regel wie das Schreiben des LN) —
also wer den LN entstehen lassen darf. Kein Schreibrecht wird erweitert ; die Regeln « Büro-Projekt mit Buchstabe », Journal, Einmaligkeit bleiben.

## Kontrolle (M3, Staging)
Schlüssel AN → als Einsatzleitung den Kasten eines Büro-Projekts mit Buchstabe planen → der LN entsteht mit Nummer (Journal : gezogen_von = EL).

## Rückweg
Schlüssel AUS (sofort). Gezogene Nummern bleiben (Zähler, Journal). Funktionen zurück : Inverse-Datei (M3).
