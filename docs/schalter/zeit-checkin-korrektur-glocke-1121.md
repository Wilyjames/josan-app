# Runbook · Schalter `zeit:checkin_korrektur_glocke_1121` — ein nach vier Augen korrigierter Check-in läutet beim Mitarbeiter

21.11.2026, M8.lohn (Nacht 20→21.11, Kreis Disposition ↔ Mitarbeiter). Ja von M3 (Bus 607w, Punkt 5). Nur Client, keine Migration. Standard AUS.

Befund (Bus qihx) : Disposition › Team › Postfach › Aktionen › « ↩ Check-in korrigieren ». Ein Prüfer schlägt eine andere Uhrzeit vor, ein ANDERER übernimmt sie (`team_checkin_pruefung_entscheiden`). Die geltende Zeit des Mitarbeiters ändert sich — er erfuhr es nie : keine Glocke.

Code : `src/modules/dispoteam/komm/checkinKorrekturGlocke.js` (`CHECKIN_KORREKTUR_GLOCKE_SCHALTER`, `checkinKorrekturGlockeAn`, `checkinKorrekturMeldung`, `checkinKorrekturGlocke`, `korrekturUebernehmen`) ; in `PostfachAktionen.jsx` zwei ERSETZTE Zeilen (Import, « Übernehmen ») — 101 Zeilen wie vorher.
Bänke : `src/__tests__/m8-nuit-1121/checkin-korrektur-glocke.test.js` (beide Stellungen, Zeuge der Karten, stumme Tür / werfende Tür) und `checkin-korrektur-glocke-tabellen-pglite.test.js` (Weg TABELLEN, alle Migrationen, RLS : das Büro sendet, der Mitarbeiter liest).

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"` — jeder andere Wert als `"an"`) : wie heute, Byte für Byte. « Übernehmen » ruft denselben Server-Befehl mit denselben Argumenten, keine Glocke.
- EIN (`"an"`) : nach einer NEUEN Entscheidung « übernommen » läutet beim Mitarbeiter (`ma:<er>`, wichtig, Glocke `checkin-korrektur:<Korrektur>`, Ziel « Heute ») :
  - Titel : « Dein Check-in wurde korrigiert »
  - Text : « Vor Ort am 10.11.2026 — die Disposition hat die Uhrzeit berichtigt. Fragen? Melde dich bei deiner Einsatzleitung. » (Feld : Unterwegs / Vor Ort / Feierabend ; Tag in Berliner Zeit)
  - KEINE Uhrzeit (weder alt noch neu), kein Betrag, kein Grund, kein Name des Prüfers.
  - Im HINTERGRUND : « Übernehmen » wartet nie auf die Glocken-Tür ; ein Fehler dort bleibt in der Konsole.
- Nichts bei « Verwerfen », nichts beim Vorschlag, nichts bei « schon entschieden », nichts in der Nur-Ansicht.
- Keine Zeit wird vom Client geschrieben : die Korrektur entscheidet allein der Server, wie heute.

## Grenzen (erklärt)
- Der Glocken-Typ `checkin_korrigiert` steht nicht in der Push-Liste der Edge Function `notify` (kein Deploy in diesem Los) : die Glocke erscheint in der App ; ob ein Push dazu kommt, entscheidet M6 in einem eigenen Los.
- Korrekturen, die VOR dem Einschalten übernommen wurden, läuten nicht nach.
- Der Wortlaut ist der, den M3 gesehen hat (Bus sf2x) ; eine Änderung ist eine Zeile in `checkinKorrekturMeldung`.

## Einschalten
```sql
update public.app_config set value = value || '{"zeit:checkin_korrektur_glocke_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : schon gesendete Glocken bleiben beim Mitarbeiter lesbar.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6136` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
