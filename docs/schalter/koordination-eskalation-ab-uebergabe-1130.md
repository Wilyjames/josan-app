# Schalter `koordination:eskalation_ab_uebergabe_1130` — die 24 Stunden einer Eskalation zählen ab der Neuvergabe

30.11.2026, M3 Welle 4 G1 (C43-AUFG). Migration `20261130196100_eskalation_ab_uebergabe.sql`, Client
`src/modules/koordination/repository.js` (todoSpeichern setzt `uebergabeAm`) und `src/modules/koordination/logic.js`
(`aufgabeEskalationAb`). Standard AUS.

Befund : Die Eskalation « Aufgabe eskaliert — keine Rückmeldung » zählt die 24 Stunden ab `createdAt`. Seit 193000 steht
der Träger in der Kennung : eine neu vergebene Aufgabe öffnet eine neue Episode — aber mit der Frist der ersten Vergabe.
Eine Aufgabe, vor zwei Tagen gestellt und vor einer Stunde einer anderen Abteilung gegeben, eskaliert beim nächsten Tick.

## Was der Schalter tut
- Immer (ohne Schalter) : wechselt der Träger (besitzerRolle, sonst besitzerId), schreibt `todoSpeichern` `uebergabeAm`
  (ISO). Eine neue Aufgabe hat keins.
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, die Frist zählt ab `createdAt`.
- EIN (`"an"`) : die Frist zählt ab dem späteren von `createdAt` und `uebergabeAm` — auf dem Server
  (`aufgabe_eskalation_soll`) und im Browser (`eskalationsFaelligeAufgaben`, `naechsteEskalationsZeit`), gleich.

## Einschalten
Erst nach dem Front, der `uebergabeAm` schreibt. Vorher prüfen (erwartet 0) :
```sql
select count(*) from public.notifications where typ = 'aufgabe_eskaliert' and zurueckgezogen_am is null;
```
```sql
update public.app_config set value = value || '{"koordination:eskalation_ab_uebergabe_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. `uebergabeAm` bleibt in den Aufgaben (ohne Leser).

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5577` (`KoordinationWaechter`).
