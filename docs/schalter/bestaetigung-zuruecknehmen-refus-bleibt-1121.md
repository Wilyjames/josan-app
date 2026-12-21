# Runbook · Schalter `bestaetigung:zuruecknehmen_refus_bleibt_1121` — « Bestätigung zurücknehmen » nimmt die Bestätigung zurück, die Absage bleibt

21.11.2026, M8.material (Nacht 20→21.11, n°181). Ja von M3 zum Codieren (Bus yh6f, DECISIONS-36 B). Nur Client, keine Migration, kein Recht geändert. Standard AUS.

Befund (planung/CIRCUITS, M6 Liste n°181) : « Bestätigung zurücknehmen » (Disposition, Plan / WhatsApp-Ansicht, Grund Pflicht) löschte den GANZEN Wocheneintrag des Mitarbeiters in `state:conf2` — auch eine Absage, die er für einen anderen Tag gegeben hatte (Status, Grund, Zeit, Fingerabdruck). Die abgesagte Schicht stand danach wieder auf « offen », die Bestätigung zeigte die Absage nicht mehr, und die Glocke « bitte bestätigen » ging auch für die abgesagte Schicht wieder hinaus.

Code : `src/modules/bestaetigung/zuruecknehmenRefus.js` (`ZURUECKNEHMEN_REFUS_BLEIBT_SCHALTER`, `zuruecknehmenRefusBleibtAn`, `nurAblehnungenBehalten`) ; in `src/modules/bestaetigung/repository.js` drei Ersetzungen am Ende bestehender Zeilen (Import ; `zuruecknehmen` : der Eintrag behält seine Absagen ; die Glocke nur für die wieder offenen Schichten) — 1145 Zeilen wie vorher.
Bank : `src/__tests__/m8-nuit-1121/zuruecknehmen-refus-bleibt.test.js` (beide Stellungen, Zeuge der Karten ; rot auch mit der Produktionskarte 0951Z).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte — der Wocheneintrag wird ganz gelöscht.
- EIN (`"an"`) :
  - Nur die Antworten, die KEINE Absage sind (bestätigt, pendeln), werden zurückgenommen ; jede Schicht « abgelehnt » bleibt unverändert im Wocheneintrag (Grund, Zeit, Fingerabdruck).
  - Ohne Absage in der Woche wird der Eintrag ganz gelöscht, wie heute.
  - Die Glocke « bitte bestätigen » geht nur für die Schichten hinaus, die wieder « offen » sind.
  - Der Grund bleibt Pflicht ; der Verlaufseintrag `bestaetigung_zurueckgenommen` ist unverändert.
- Kein neues Recht, kein neuer Text, keine Rechnung ändert sich. Die Woche-v1-Bestätigung (`state:conf`) wird wie heute entfernt.

## Grenzen (erklärt)
- Eine Absage, die die Disposition vorher stellvertretend in eine Bestätigung korrigiert hatte (`ablehnung_korrigiert`), wird nicht wiederhergestellt : zurückgenommen wird die Bestätigung, die Spur der Korrektur steht im Verlauf.
- « Entscheidung zurücknehmen » (Unbestätigt-Board, `rueckRepository.zuruecknehmen`) ist nicht betroffen : es setzt schon heute nur die betroffene Schicht zurück.
- Kein Aufräumlauf : vor dem Einschalten gelöschte Absagen kommen nicht zurück.

## Einschalten
```sql
update public.app_config set value = value || '{"bestaetigung:zuruecknehmen_refus_bleibt_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine behaltene Absage ist die Antwort, die der Mitarbeiter gegeben hat.
