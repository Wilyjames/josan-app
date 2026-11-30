# Schalter `koordination:eskalation_episode_1130` — eine Eskalation je Vergabe, auch wenn der frühere Träger zurückkommt

30.11.2026, M3 Welle 4 G4 (Punkt 4 a, C43). Migration `20261130198200_g4_eskalation_episode.sql` (Server,
`aufgabe_eskalation_soll`), Client `src/modules/notifications/ereignisse.js` (`aufgabeEskalationId`,
`aufgabeEskalationEpisode`). Standard AUS.

## Befund
Die Kennung einer Eskalation ist `aufgabe-eskal:<Aufgabe>:<Empfänger>:<Träger>` (193000). Geht eine Aufgabe A → B → A,
bekommt A wieder die Kennung seiner ersten Episode — die ist zurückgezogen, seit B die Aufgabe hatte. Server
(20261130133000) und Browser (glocke_senden unter 1064) beleben sie nicht wieder : A wird nie mehr eskaliert.

## Was der Schalter tut
- AUS (Standard) : Kennungen wie bisher.
- `"an"` : trägt die Aufgabe `uebergabeAm` genau in der Form, die `todoSpeichern` schreibt (`AAAA-MM-TTTHH:MM:SS.mmmZ`),
  wird `:<uebergabeAm>` angehängt — jede Neuvergabe ist eine neue Episode. Sonst (keine Neuvergabe, andere Form) : die
  alte Kennung. Server und Browser gleich (Bank, Parität).

## Einschalten
Erst nach `koordination:eskalation_ab_uebergabe_1130` (die 24 h der neuen Episode zählen ab `uebergabeAm`; AN seit 14:23Z).
Vorher prüfen (erwartet 0 ; eine aktive Eskalation einer neu vergebenen Aufgabe wechselt sonst die Kennung) :
```sql
select count(*) from public.notifications where typ = 'aufgabe_eskaliert' and zurueckgezogen_am is null;
```
```sql
update public.app_config set value = value || '{"koordination:eskalation_episode_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
`value - 'koordination:eskalation_episode_1130'` (nie DELETE). Vollständig : die Inverse (Prod-Körper 6a6f8cc5).

## Bank
`src/__tests__/v4-g4/eskalation-episode-pglite.test.js`.
