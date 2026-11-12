# Schalter `kraftstoff.beleg_geldfelder_fest` (M2.chef-serveur-2, 11.11.2026 — AUDIT-1111 Flotte W-04)

## Worum es geht
Die Regel des Mitarbeiters auf `state:fuelreq.belege` (20261027035900, `eigen_regel` « rest frei », status ∈ [eingereicht])
lässt jedes Feld seines eigenen Belegs frei ; der Wächter 20261107152700 urteilt nur über die `bewegungen`.
Ein Mitarbeiter setzt per REST `verbuchtDifferenz` −20 → −40 und `betragAusgezahlt` 50 → 70 ; die Prüfung
(`kraftstoff/repository.js:1817-1820`, `delta = neu − b.verbuchtDifferenz`) bucht +20 € : die Schuld ist weg.
Der Client macht das nie — der Schalter schliesst nur den Weg am Client vorbei.

## Schalter
- `app_config.read_from["kraftstoff.beleg_geldfelder_fest"] = "ein"` → EIN.
- fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute.

## Was EIN ändert (Migration `20261111429400_m2_kraftstoff_beleg_geldfelder_fest.sql`)
Nur in einer **Mitarbeiter-Sitzung** (`app_state_ma_sitzung` : kein Recht in `role_permissions`) :
1. Bestehender Beleg (Status ≠ `fehlt`) : `betragGesendet`, `betragAusgezahlt`, `geprueftVon`, `geprueftAm`,
   `differenzGesperrt`, `erinnerungsStufe`, `letzteErinnerungAm`, `erinnerungRufId(s)`, `revisionen`, `geloescht`,
   `deletedAt`, `geloeschtVon`, `loeschGrund`, `wiederhergestelltAm/-Von`, `dateiPapierkorb`, `dateiGeloescht`
   bleiben gleich ; nur ein Beleg `eingereicht` ändert sich ; `verbuchtDifferenz` bleibt oder wird der
   Nachreichen-Wert `min(belegBetrag − Basis, 0)` (nie kleiner als vorher).
2. Einreichen (neuer Beleg oder Kachel `fehlt`) : `betragGesendet` = `tx.betrag`, `betragAusgezahlt` =
   `rund2(anfrage.betragFreigegeben)` sonst `tx.betrag` (vom Server gelesen), `verbuchtDifferenz` =
   `min(belegBetrag − Basis, 0)` oder 0 (Vorschuss entschieden), und die neuen `bewegungen` dieses Belegs ergeben
   genau `verbuchtDifferenz` ; Prüf-Felder fehlen. Das ist genau, was `belegEinreichen` (:727-768) schreibt.
- Verletzt : 42501 « Keine Berechtigung — Geldfelder eines Tankbelegs … », nichts geschrieben.
- Mechanik : `kraftstoff_beleg_geldfelder_pruefen(alt, neu)`, gepfropft in den geltenden Körper von
  `lohndroits_kraftstoff_konto_garde()` (trg_17, Marke `429400 beleg_geldfelder_fest`). Kein neuer Auslöser.

## Wer verliert / gewinnt was (`supabase/baseline/rollenrechte-produktion.json`)
| Rolle | heute | unter EIN |
|---|---|---|
| Mitarbeiter (kein Recht) | schreibt jedes Feld seines Belegs | Geld- und Prüf-Felder fest ; Einreichen, Nachreichen, Doppelbeleg-Freigabe verbrauchen unverändert |
| kraftstoff, administrator, geschaeftsfuehrung, einsatzleiter (`schreiben.kraftstoff`) | unverändert | unverändert |
| lohn, teamleiter (`schreiben.lohn_abzuege`) | unverändert | unverändert |
| alle anderen Profile (Postfach `dateien`, …) | Teilrecht 050000 | unverändert (nicht Mitarbeiter-Sitzung) |

## Bänke
- `src/__tests__/zero-flotte-1111/w04-beleg-geldfelder-pglite.test.js` : AUS = das Loch (rot des Audits, dokumentiert) ;
  EIN : Umschreiben verweigert (jedes Feld einzeln, geprüfter Beleg) ; Zeugen : Einreichen (mit Schuld, ohne Schuld,
  « gesperrt »), Nachreichen (+15 €, korrektur), Prüfung durch den Kraftstoff-Manager ; gefälschtes Einreichen
  verweigert ; Rollback.
- `src/__tests__/audit-flotte-1111/kraftstoff-schreiben-server.test.js` (W-04, EIN).
- `src/__tests__/zero-flotte-1111/rejeu-pglite.test.js` (Pfropfen einmal, rejouable, AUS = nichts).

## Einschalten / Zurück
- Nicht einschalten, bevor 20261111429400 liegt (Staging, dann Prod).
- Ein : `update public.app_config set value = value || '{"kraftstoff.beleg_geldfelder_fest":"ein"}'::jsonb where key = 'read_from';`
- Zurück sofort : `update public.app_config set value = value - 'kraftstoff.beleg_geldfelder_fest' where key = 'read_from';`
- Ganz zurück : `lohndroits_kraftstoff_konto_garde` aus 20261107152700 neu einspielen ;
  `drop function public.kraftstoff_beleg_geldfelder_pruefen(jsonb, jsonb)`, `drop function public.kraftstoff_beleg_geldfelder_fest_an()`.
