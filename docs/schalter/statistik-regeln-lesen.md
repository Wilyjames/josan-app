# Schalter `statistik:regeln_lesen` (T26, 12.11.2026)

## Worum es geht
`statistik_wirtschaftsregeln` (Seuils Grün/Orange, Qualitäts-Schwelle, Verwaltungskosten) trägt seit
20260912220000:1308 `for select to authenticated using (true)` : jedes Konto liest die Rentabilitäts-Schwellen.
Die restriktive `c15_e22_14_nur_dispo` schließt nur MA und Konten ohne Dispo-Profil ; ein Dispo-Profil ohne
Statistik (einsatzleiter, fuhrpark, unterkunft, verwaltung …) liest weiter.

## Schalter
- `app_config.read_from["statistik:regeln_lesen"] = "ein"` → EIN.
- fehlt / `"aus"` / jeder andere Wert → AUS (Standard) : dieselben Zeilen wie heute.

## Was EIN ändert (Migration `20261112402190_t26_wirtschaftsregeln_lesen_statistik.sql`)
- Neue restriktive Policy `t26_regeln_nur_statistik` (nur SELECT) : lesen nur Sitzungen mit `statistik.select`
  oder `statistik.regeln.write`. Andere : 0 Zeilen, kein Fehler.
- Lesen weiter (Prod-Rechte) : administrator, geschaeftsfuehrung, lohn, projektmanager, qualitaetsmanagement,
  statistiker, teamleiter. service_role / ohne Anmeldung : unverändert.
- Kein Leser im Client : das Cockpit und die Berechnungen lesen `state:statistik_wirtschaftregeln` (KV /
  `statistik_kv_eintraege`), nicht diese Tabelle.

## Bank
`src/__tests__/t26-1112/wirtschaftsregeln-lesen-statistik-pglite.test.js` — `T26_OHNE=1` spielt dieselbe Bank ohne
die Migration (rot).

## Rollback
`update public.app_config set value = value - 'statistik:regeln_lesen' where key = 'read_from';`

**NICHT EINSCHALTEN, BEVOR 20261112402190 LIEGT** (Staging, dann Prod).
