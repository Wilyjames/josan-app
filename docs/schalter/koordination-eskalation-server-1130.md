# Schalter `koordination:eskalation_server_1130` — die Eskalation einer Aufgabe ohne Rückmeldung kommt vom Server

30.11.2026, Lot L7 (C43-AUFG). Migration `20261130131000_l7_aufgabe_eskalation_server.sql`, Client `src/modules/koordination/eskalationServer.js` (lu par `components/KoordinationWaechter.jsx`). Standard AUS.

Befund : Die Glocke « Aufgabe eskaliert — keine Rückmeldung » (kritisch, an den Auftraggeber und die Geschäftsführung, 24 h nach der Vergabe ohne Organisation und ohne Status) entstand nur im Browser (`KoordinationWaechter`). Ohne angemeldetes Profil : keine Eskalation. Die Fristerinnerung selbst läuft schon serverseitig (`notify_auto_taeglich`, T44).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute. `aufgabe_eskalation_fuehren()` rendet `{lauf:"aus"}` und schreibt nichts ; der Browser führt die Familie.
- EIN (`"an"`) : die Wächter-Uhr (`waechter_uhr_ticken`, alle 5 min, Schritt ⑥) legt die Eskalationen mit DENSELBEN Kennungen (`aufgabe-eskal:<id>:<rolle>`), Texten und Zielen wie der Browser und zieht die nicht mehr fälligen zurück (`zurueckgezogen_am`, nie gelöscht). Der Browser legt und räumt dann nichts mehr : nie zwei Absender.

## Einschalten
```sql
update public.app_config set value = value || '{"koordination:eskalation_server_1130": "an"}'::jsonb where key = 'read_from';
```
Staging zuerst. Probe : eine vergebene Aufgabe mit `createdAt` älter als 24 h, Status `offen`, ohne Organisation → nach dem nächsten Tick eine Glocke bei `dispo:<Auftraggeber>` und `dispo:chefin` ; Status `in_arbeit` setzen → beim nächsten Tick zurückgezogen. `waechter_uhr.letzte_zahlen.aufgabe_eskalation` zeigt den Lauf.

## Rücksprung
Eintrag entfernen. Der Browser übernimmt beim nächsten Rendern wieder ; die vom Server gelegten Glocken tragen dieselben Kennungen und werden von ihm weitergeführt.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5577` (`KoordinationWaechter`).
