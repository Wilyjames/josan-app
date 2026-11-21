# Runbook · Schalter `fuhrpark:schaden_monat_zu_warnung_1121` — ein Schaden aus einem abgeschlossenen Monat wird angenommen, mit Hinweis

21.11.2026 (Nacht 1121, Nr. 179, Entscheidung 9A ; M8.fuhrpark ; Zweig `m8/nuit-schaden-monat-zu-1121`, gestapelt auf
Nr. 178 `m8/nuit-schaden-handfahrt-1121` @6532d6f7ec — dieselben Dateien).
Client: `src/modules/fuhrpark/schadenMelden.js` (`schadenMonatZuWarnungAn`, `SCHADEN_TEXTE.monatZu`),
`src/modules/fuhrpark/repository.js` (`schadenMelden`), `src/modules/fuhrpark/components/SchadenMelden.jsx`. KEINE Migration:
die Tür am Server (`fuhrpark_schaden_melden`) hat den Monatsabschluss nie geprüft — nur der Client hat abgelehnt.
KEINE Lohn-Schreibung: weder `state:monatsabschluss` noch ein Lohn-Schlüssel wird berührt ; der Lohnabzug-Vorschlag des
Fuhrparks (`abzugTuer.js`) behält seine eigene Monatswache.
Bänke: `src/__tests__/t02-schaden/m8-nuit-monat-zu.test.js` (Client, EIN + Zeuge der Karten),
`src/__tests__/t02-schaden/m8-nuit-monat-zu-pglite.test.js` (Mitarbeiterkonto, Tür am Server, Glocke in der Tabelle, AUS und EIN).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Liegt der gemeldete Tag in einem abgeschlossenen Monat, lehnt der
  Client ab: „Monat 2026-10 ist geschlossen — Schaden melden nicht mehr moeglich. Erst den Monatsabschluss oeffnen.“
  Beim Fuhrpark kommt nichts an.
- EIN: die Meldung geht durch. Der Mitarbeiter liest zusätzlich „Der Monat ist bereits abgeschlossen — der Fuhrpark prüft
  deine Meldung gesondert.“ ; die Glocke des Fuhrparks endet mit „· Monat 2026-10 abgeschlossen“ ; der Verlauf trägt
  `monatGeschlossen`. Am Ereignis selbst wird kein neues Feld gespeichert.
- Gilt für jeden abgeschlossenen Monat des gemeldeten Tages, auch für den laufenden (`abschluss.laufender_monat_zu`).
- Nur der genaue Wert `"an"` schaltet ein (fehlend, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS).

## Einschalten
```sql
update public.app_config set value = value || '{"fuhrpark:schaden_monat_zu_warnung_1121": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fuhrpark:schaden_monat_zu_warnung_1121' where key = 'read_from';
```
Keine Daten nachzuspielen: bereits angenommene Meldungen bleiben beim Fuhrpark stehen.
