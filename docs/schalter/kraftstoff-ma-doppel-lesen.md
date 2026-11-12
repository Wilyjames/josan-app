# Schalter `kraftstoff.ma_doppel_lesen` (M2.chef-serveur-2, 11.11.2026 — AUDIT-1111 Flotte W-03, BLOQUANT TERRAIN)

## Worum es geht
Die Sicht des Mitarbeiters auf `state:fuelreq` (`app_state_eigen_spec`, 20261027040100 + 040770) kennt
`doppelFreigaben` und `doppelVersuche` nicht, seine Schreibregel (20261027120000) sieht sie vor. Folge : die
Freigabe des Leitstands erreicht ihn nie (`doppelTor`, `kraftstoff/repository.js:3478`) — der zweite Beleg wird
wieder abgewiesen (23514) ; sein abgewiesener Versuch wird beim Zusammenführen still verworfen, der Leitstand sieht nichts.

## Schalter
- `app_config.read_from["kraftstoff.ma_doppel_lesen"] = "ein"` → EIN (ein HINZUGEFÜGTES Leserecht ; über einen
  Schalter, weil es die Sicht aller Mitarbeiter-Sitzungen auf eine Geldschlüssel ändert und so einzeln zurückgenommen werden kann).
- fehlt / `aus` / jeder andere Wert → AUS (Standard) : Wort für Wort wie heute.

## Was EIN ändert (Migration `20261111429410_m2_kraftstoff_ma_doppel_lesen.sql`)
Nur Mitarbeiter-Sitzung, nur `state:fuelreq` : zwei Teile mehr in der Spec (über `app_state_eigen_spec_von`,
gepfropft, Marke `429410 ma_doppel_lesen` ; die Zeile `app_state_eigen_spec` bleibt unverändert) :
- `doppelVersuche` : Einträge mit `transaktionId` ∈ seine Transaktionen ; Felder `id, schluessel, transaktionId,
  maId, gegenBelegId, rang, weg, status, am, freigabeId, entschiedenAm` (ohne `text`, `grund`, `akteur`,
  `entschiedenVon`, `belegBetrag`, `dateienSha256`) ; Schreiben « anhaengen » (Regel 120000 : nur neu, nie weg).
- `doppelFreigaben` : Einträge seiner Transaktionen ; Felder `id, schluessel, transaktionId, gegenBelegId, rang,
  versuchId, freigegebenAm, verbrauchtVon, verbrauchtAm` (ohne `grund`, `freigegebenVon`) ; änderbar nur
  `verbrauchtVon/verbrauchtAm` (Regel 120000 : kein neuer, keiner weg, Rest gleich ; trg_11 prüft den Verbrauch).
- Einträge anderer (andere Transaktion, Postfach ohne `transaktionId`) : unsichtbar, beim Schreiben unberührt.
- Client : unverändert. `doppelTor` liest `verbrauchtVon`, `schluessel`, `gegenBelegId` ; `freigabeVerbrauchen` und
  `doppelVersuchMerken` arbeiten mit `...` auf der Sicht — der Server fügt in die volle Zeile ein.

## Wer gewinnt / verliert
| Rolle | heute | unter EIN |
|---|---|---|
| Mitarbeiter (kein Recht) | sieht weder Freigabe noch Versuch ; Versuch geht verloren | sieht und verbraucht SEINE Freigabe ; sein Versuch wird gespeichert |
| alle Profile mit Recht | unverändert | unverändert (Spec nur in Mitarbeiter-Sitzung erweitert) |
Niemand verliert etwas. Keine Daten eines anderen Mitarbeiters (Bank : Einträge, ids, Namen, Freitexte).

## Bänke
- `src/__tests__/zero-flotte-1111/w03-ma-doppel-lesen-pglite.test.js` : AUS = rot des Audits (dokumentiert) und der
  blockierte Parcours ; EIN : Sicht Anna/Bert ohne Fremdes, Parcours 23514 → Versuch → Freigabe → zweiter Beleg ok,
  kein Anlegen/Entfernen/Fremd-Ändern, Kraftstoff-Manager liest alles ; Rollback.
- `src/__tests__/audit-flotte-1111/kraftstoff-schreiben-server.test.js` (W-03, EIN).

## Einschalten / Zurück
- Nicht einschalten, bevor 20261111429410 liegt.
- Ein : `update public.app_config set value = value || '{"kraftstoff.ma_doppel_lesen":"ein"}'::jsonb where key = 'read_from';`
- Zurück sofort : `update public.app_config set value = value - 'kraftstoff.ma_doppel_lesen' where key = 'read_from';`
- Ganz zurück : `app_state_eigen_spec_von` aus 20261111422100 neu einspielen ;
  `drop function public.kraftstoff_ma_doppel_spec(text, jsonb)`, `drop function public.kraftstoff_ma_doppel_lesen_an()`.

## Nicht hier
W-02 (Profile nur `dateien` im Postfach : ihr Versuch wird 42501 verweigert) bleibt offen — anderer Wagen.
