# Runbook · Schalter `audit:nk_abschluss_ma` — der Mitarbeiter, der eine Abweichung meldet, erfährt den Abschluss

21.11.2026, M8.material (Nacht 20→21.11, n°154, Befund 10a4 / suite-D). Ja von M3 zum Codieren (yh6f-Reihe, F3). Nur Client, keine Migration, kein Recht geändert. Standard AUS ; der Schlüssel steht nicht auf der Produktionskarte 0951Z.

Befund : `schliessen` (src/lib/audit/nichtkonformitaeten.js) läutete nur beim Büro. Der Mitarbeiter, der die Abweichung gemeldet hatte, bekam nichts. Die Akte trug nur seinen Namen (`erfasstVon`), keine maId — eine Glocke an ihn war nicht möglich.

Code : `src/lib/audit/nkAbschlussMa.js` (`NK_ABSCHLUSS_MA_SCHALTER`, `nkAbschlussMaAn`, `nkErfasstMaId`, `nkAbschlussMaMeldung`, `nkAbschlussMaNach`) ; in `nichtkonformitaeten.js` vier Ersetzungen bestehender Zeilen (Import l.58, Erfassung l.591, `schliessen` l.1014 und l.1037) — keine Zeile verschoben (die Datei wird von kontrollen.mjs nach Zeilennummer zitiert).
Bank : `src/__tests__/m8-nuit-1121/nk-abschluss-ma-glocke.test.js` (beide Stellungen, Zeuge der Karten, stumme / werfende Tür ; rot auch mit der Produktionskarte 0951Z).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : wie heute, Byte für Byte — kein neues Feld, keine neue Glocke.
- EIN (`"an"`) :
  - Eine Erfassung mit Herkunft « Meldung » speichert die maId der Sitzung als `erfasstMaId` (andere Herkünfte : nichts).
  - Beim Abschluss geht an `ma:<erfasstMaId>` eine NEUTRALE Glocke `nk-abschluss-ma:<NK>` (normal) : « Deine Meldung ist abgeschlossen » — « Danke für deine Meldung — sie wurde bearbeitet und abgeschlossen. » Kein Titel, keine Ursache, keine Maßnahme, kein Name, kein Ziel (der Mitarbeiter hat das Register nicht).
  - Immer im HINTERGRUND : der Abschluss wartet nie auf die Glocke ; ein Fehler bleibt in der Konsole.

## Grenzen (erklärt)
- Alte Akten (vor dem Einschalten erfasst) haben keine maId : ihr Abschluss läutet bei niemandem zusätzlich. Kein Aufräumlauf — offene Altfälle → F3.
- Ergänzungen eines zweiten Mitarbeiters (`ergaenzungen`, nk:zweite_meldung) tragen keine maId : nur der Erstmelder wird benachrichtigt.
- Wiedereröffnung und erneuter Abschluss : dieselbe Kennung, die Glocke kommt ungelesen wieder (kein Zwilling).
- Die zwei neuen Sätze sind noch nicht in den sechs Sprachen (tt-Rückfall Deutsch).

## Einschalten
```sql
update public.app_config set value = value || '{"audit:nk_abschluss_ma": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen. Bereits gespeicherte `erfasstMaId` stören niemanden (kein Leser außer dieser Glocke).
