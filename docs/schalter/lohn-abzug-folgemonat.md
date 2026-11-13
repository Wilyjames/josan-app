# Schalter `lohn.abzug_folgemonat` (M2.chef-serveur-2, 12.11.2026 — AUDIT-1111 Flotte W-01, P053-1)

## Worum es geht
Eine Retenue (`state:fuelreq.lohnabzuege`), **vorgeschlagen** in einem Monat, der danach geschlossen wurde, kann heute
nicht mehr bestätigt werden : der Wächter `lohndroits_lohnabzug_monat_garde()` (20261107152900, trg_17) verweigert jeden
Monatswechsel, sobald alter oder neuer Monat zu ist. Der Client (P053-1, schon in Prod : `lohn/abzugFolgeMonat.js`,
`kraftstoff/repository.js` `lohnabzugBestaetigen`) bietet « Abzug auf Folgemonat buchen » an — der Server verweigert.

**Regel des Eigentümers : eine Retenue auf den Lohn ist NIE automatisch.** Auch unter EIN bucht der Server nichts
von sich aus : der Report bleibt ein menschlicher Geste der Bestätigung (Lohnbuchhaltung / Kraftstoff-Manager klickt
« Abzug auf Folgemonat buchen » und bestätigt). Der Schalter öffnet nur, dass dieser Geste angenommen wird.

## Schalter
- `app_config.read_from["lohn.abzug_folgemonat"] = "ein"` → EIN.
- fehlt / `aus` / jeder andere Wert → AUS (Standard) : der Report wird verweigert wie heute (42501, nichts geschrieben,
  Retenue bleibt « vorgeschlagen »).

## Was EIN ändert (Migration `20261111429430_m2_lohnabzug_folgemonat_buchen.sql`)
- ① `lohnabzug_folgemonat_ok(alt, neu, vor)` ist wahr (und die Garde lässt durch) nur wenn : Schalter EIN
  (`lohnabzug_folgemonat_an()`), alt.status = vorgeschlagen, neu.status = bestaetigt, gleiche id und maId, alt.monat ZU,
  neu.monat gültig, SPÄTER und OFFEN, 0 < neu.betrag ≤ alt.betrag. Alles andere : 42501 wie heute.
- ② ohne Schalter : der Refus nennt den GESCHLOSSENEN Monat (vorher den neuen, offenen) — nur der Text ;
  `auswegAusMonatsRefus` im Client liest so den richtigen Folgemonat.
- Mechanik : Pfropfen auf den geltenden Körper der Garde (Marke `429430 folgemonat`), kein neuer Auslöser.

## Wer gewinnt / verliert (`supabase/baseline/rollenrechte-produktion.json`)
| Rolle | heute (= AUS) | unter EIN |
|---|---|---|
| administrator, geschaeftsfuehrung, lohn, teamleiter (`schreiben.lohn_abzuege`), kraftstoff, einsatzleiter (`schreiben.kraftstoff`) | Report auf Folgemonat verweigert | Report (Geste der Bestätigung) angenommen |
| Mitarbeiter, alle anderen | unverändert | unverändert |
Niemand verliert etwas.

## Bänke
- `src/__tests__/zero-flotte-1111/w01-folgemonat-pglite.test.js` : AUS = Refus von heute (3 Varianten, auch `aus`) ;
  EIN = Report angenommen (Folgemonat, gekürzt, später) ; Refus nennt den geschlossenen Monat ; Zeugen.
- `src/__tests__/audit-flotte-1111/kraftstoff-schreiben-server.test.js` (W-01 EIN, W-01 AUS).
- `src/__tests__/zero-flotte-1111/rejeu-pglite.test.js` (Pfropfen einmal, rejouable, AUS : `lohnabzug_folgemonat_an()` falsch).

## Einschalten / Beobachten / Zurück
- Nicht einschalten, bevor 20261111429430 liegt (Staging, dann Prod).
- Ein : `update public.app_config set value = value || '{"lohn.abzug_folgemonat":"ein"}'::jsonb where key = 'read_from';`
- Beobachten : Retenuen mit `verschobenVon` / Monat ≠ ursprünglicher Monat in `state:fuelreq.lohnabzuege` ; jede trägt
  `bestaetigtVon` / `bestaetigtAm` (ein Mensch). Keine Retenue « bestaetigt » ohne diese Felder.
- Zurück sofort : `update public.app_config set value = value - 'lohn.abzug_folgemonat' where key = 'read_from';`
  (schon gebuchte Reports bleiben ; neue werden wieder verweigert).
- Rollback ganz : `lohndroits_lohnabzug_monat_garde` aus 20261107152900 neu einspielen ;
  `drop function public.lohnabzug_folgemonat_ok(jsonb, jsonb, text)`, `drop function public.lohnabzug_folgemonat_an()`.
