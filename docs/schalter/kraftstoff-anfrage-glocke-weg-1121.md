# Runbook · Schalter `kraftstoff:anfrage_glocke_weg_1121` — die entschiedene Anfrage verlässt die Glocke des Kraftstoff-Managers

21.11.2026 (Nacht 1121, Nr. 188 c, M8.fuhrpark ; Zweig `m8/nuit-ks-anfrage-glocke-weg-1121`, gestapelt auf
`m8/nuit-ks-anfrage-revision-glocke-1121` @949bb213a3 — dieselbe Datei).
Client: `src/modules/kraftstoff/repository.js` (`ksAnfrageGlockeWegAn`, `annehmen`, `ablehnen`). Keine Migration.
Bänke: `src/__tests__/m8-nuit-1121/ks-anfrage-glocke-weg.test.js` (KV, EIN + Zeuge der Karten + stumme Tür),
`src/__tests__/m8-nuit-1121/ks-anfrage-glocke-weg-tabellen-pglite.test.js` (Tabellen, AUS und EIN, je Geste).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Die Glocke „Neue Kraftstoff-Anfrage“ / „Nachträgliche Tankung — zu
  prüfen“ (`ks-anfrage:<Anfrage>`) bleibt beim Kraftstoff-Manager stehen, auch wenn er die Anfrage schon angenommen
  oder abgelehnt hat.
- EIN: beim Annehmen und beim Ablehnen zieht der Client diese Glocke zurück (`glocke_zurueckziehen`, im Hintergrund —
  die Entscheidung wartet nicht darauf). Andere offene Anfragen behalten ihre Glocke. Die Mitteilung an den
  Mitarbeiter ist unverändert. Zieht der Mitarbeiter selbst zurück oder korrigiert er, ersetzt seine Mitteilung die
  Glocke wie bisher.
- Nur der genaue Wert `"an"` schaltet ein (fehlend, `""`, `"aus"`, `"ein"`, `true`, `"AN"` → AUS).

## Einschalten
```sql
update public.app_config set value = value || '{"kraftstoff:anfrage_glocke_weg_1121": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'kraftstoff:anfrage_glocke_weg_1121' where key = 'read_from';
```
Keine Daten nachzuspielen. Glocken zu Anfragen, die VOR dem Einschalten entschieden wurden, räumt der Schalter nicht ab.
