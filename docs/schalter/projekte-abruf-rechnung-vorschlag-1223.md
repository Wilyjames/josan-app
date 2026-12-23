# Schalter `projekte:abruf_rechnung_vorschlag_1223` — Rechnungs-Nr. im Los vorschlagen statt neu tippen (P4-LN-AUTO, 23.12.2026)

Heute bestätigt das LN-Management die Rechnung am Kasten, und im LV des Projekts muss dieselbe Nummer am LN noch einmal getippt werden.
Schlüssel CLIENT (`read_from`), Standard AUS. Keine Migration. Empfehlung: an.
Code: `src/lib/lv/lnRechnungVorschlag1223.js` (rein), `src/modules/projekte/components/AbrufRechnungVorschlag.jsx`.

## AUS
Wie gestern: nur das Eingabefeld.

## AN
Im Los (Tabelle « Erfassung ») und im Nachtrag-Modell: neben einem LN ohne Rechnung steht « Rechnung <Nr.> übernehmen », wenn für die Kästen dieses LN genau EINE Rechnung bestätigt ist.
Ein Klick schreibt sie über die bestehende Tür des Loses. Ohne Klick ändert sich nichts. Mehrere oder keine Rechnung: kein Vorschlag, das Feld bleibt.

## Kontrolle (Staging)
LN eines Büro-Projekts freigeben → Abruf übernehmen → Rechnung am Kasten bestätigen → im Los erscheint der Knopf → Klick → die Nummer steht am LN.

## Rückweg
Schlüssel AUS (sofort). Eine übernommene Nummer bleibt und lässt sich wie jede andere korrigieren.
