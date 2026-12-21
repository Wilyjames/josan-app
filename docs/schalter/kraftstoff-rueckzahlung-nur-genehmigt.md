# Schalter `kraftstoff:rueckzahlung_nur_genehmigt` (M2.a2-droits, 13.11.2026 — Zug 39, D4 rueckzahlung-garde)

## Worum es geht
`rueckzahlungAnfordern` (`src/modules/kraftstoff/repository.js`) legt eine Rückforderung (Geld, das der Mitarbeiter
zurückzahlen soll) auf jede gefundene Anfrage — auch auf eine, die nie genehmigt wurde (`eingereicht`, `abgelehnt`).
Nur das Bild filtert (`logic.js rueckzahlungsFaelle` → `istGenehmigt`). Und nach einer `erledigt`en Rückforderung
kann dieselbe Anfrage ein zweites Mal zurückgefordert werden. Entscheidung e4rr, Beweis ACCEPTÉ 54d382bcd (07.11),
Migration 20261108201000 nie gelegt ; hier neu als 20261113432930, unter Schalter.

## Schalter
- `app_config.read_from["kraftstoff:rueckzahlung_nur_genehmigt"] = "an"` → EIN.
- fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute (Client und Server).

## Was EIN ändert
- Client (`rueckzahlungAnfordern`) : Rückforderung nur für eine Anfrage mit Status `angenommen`, `ausgezahlt`,
  `beleg_erhalten`, `abgeschlossen` ; eine zweite nur, wenn die vorige `storniert` ist. Meldung
  « Rückzahlung nur für eine genehmigte Anfrage (Status …) » bzw. « Rückzahlung bereits angefordert ».
- Server (`20261113432930`, Funktion `kraftstoff_rueckzahlung_genehmigt_pruefen()`, Auslöser
  `trg_12_fuelreq_rueckzahlung_genehmigt`, BEFORE INSERT OR UPDATE auf `app_state`, nur `state:fuelreq` /
  `demo:state:fuelreq`, Rang 10 von 64 BEFORE-Auslösern) : dieselbe Regel für jede NEU hinzugefügte Rückforderung,
  23514 mit deutscher Meldung. Bestehende Rückforderungen werden nicht neu beurteilt (erledigt, storniert,
  wieder öffnen bleiben möglich).

## Wer verliert / gewinnt was
| Rolle | heute | unter EIN |
|---|---|---|
| kraftstoff, administrator, geschaeftsfuehrung, einsatzleiter (Entscheidungsrecht Kraftstoff) | fordert auf jede Anfrage zurück, auch doppelt | nur auf genehmigte Anfragen, eine offene je Anfrage (das Bild bot nie mehr an) |
| Mitarbeiter und alle anderen Profile | kein Recht | unverändert |
Kein Recht wird entzogen ; nur ein Weg am Bild vorbei wird geschlossen.

## Bänke
- `src/__tests__/rueckzahlung-garde/rueckzahlung-nur-genehmigt.test.js` (Client, EIN : rot ohne Fix ; AUS : wie heute).
- `src/__tests__/rueckzahlung-garde/rueckzahlung-nur-genehmigt-pglite.test.js` (Server, alle Migrationen ;
  EIN : P1–P4, S2–S4 rot ohne die Migration ; L1–L7 legitimer Weg ; AUS : alles geht ; anon → 42501).

## Einschalten / Zurück
- Nicht einschalten, bevor 20261113432930 liegt (Staging, dann Prod), Sonde A.mig vorher/nachher.
- Ein : `update public.app_config set value = value || '{"kraftstoff:rueckzahlung_nur_genehmigt":"an"}'::jsonb where key = 'read_from';`
- Zurück sofort : `update public.app_config set value = value - 'kraftstoff:rueckzahlung_nur_genehmigt' where key = 'read_from';`
- Ganz zurück : `drop trigger if exists trg_12_fuelreq_rueckzahlung_genehmigt on public.app_state;`
  `drop function if exists public.kraftstoff_rueckzahlung_genehmigt_pruefen();`
