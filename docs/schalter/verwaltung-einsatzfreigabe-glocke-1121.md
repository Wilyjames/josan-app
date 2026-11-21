# Runbook · Schalter `verwaltung:einsatzfreigabe_glocke_1121` — eine Glocke pro Stand der Einsatz-Freigabe

21.11.2026, M8.personal (Nacht 20→21.11, FILE n°155). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS (der Lot nimmt eine Glocke weg, die der Mitarbeiter sieht).

Befund : Die Einsatzleitung entscheidet die Einsatz-Freigabe → beim Mitarbeiter läutet « Urlaub: du bist aus deinen Schichten freigegeben » (oder « Urlaub: deine Schichten bleiben bestehen »), Glocke `einsatzfreigabe-ma:<Antrag>`. Wird die Entscheidung zurückgenommen, läutet « Einsatz-Freigabe wird erneut geprüft » (`einsatzfreigabe-zurueck-<Antrag>`, bei der Verwaltung `einsatzfreigabe-zurueck-vw-<Antrag>`) — die alte Entscheidung blieb daneben stehen. Umgekehrt blieben nach einer neuen Entscheidung beide Rücknahme-Glocken stehen.

Code : `src/modules/verwaltung/einsatzFreigabeGlocke.js` (`EINSATZFREIGABE_GLOCKE`, `einsatzFreigabeGlockeAn`, `veralteteFreigabeGlocken`, `freigabeGlockenRaeumen`) ; in `src/modules/verwaltung/repository.js` ein Import und je ein Aufruf am Ende einer bestehenden Zeile von `einsatzFreigabeEntscheiden` und `einsatzFreigabeZurueckziehen` (4121 Zeilen wie vorher).
Bank : `src/__tests__/nuit-1121-personal/einsatzfreigabe-glocke-nr155.test.js` (beide Richtungen, stumme Tür, werfende Tür, abgelehnte Rücknahme, Zeuge AUS für fehlend / "" / "aus" / "ein" / true / "AN").

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte — keine Glocke wird zurückgezogen, die Glocken-Tür wird nicht gerufen.
- EIN (`"an"`) : die Rücknahme zieht die Entscheidungs-Glocke des Mitarbeiters zurück ; eine neue Entscheidung zieht die zwei Rücknahme-Glocken zurück. Im HINTERGRUND : die Geste wartet nie auf die Glocken-Tür, ein Fehler dort bleibt in der Konsole. Die neue Entscheidung läutet wieder (der Server belebt eine zurückgezogene Glocke beim erneuten Senden).
- Kein neues Recht, kein neuer Text.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Wer innerhalb von Sekundenbruchteilen zurücknimmt und neu entscheidet, kann die neue Entscheidungs-Glocke mit dem noch laufenden Rückzug treffen (Hintergrund) ; im Alltag liegen Minuten dazwischen.

## Einschalten
```sql
update public.app_config set value = value || '{"verwaltung:einsatzfreigabe_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : zurückgezogene Glocken gehörten zu einem überholten Stand.
