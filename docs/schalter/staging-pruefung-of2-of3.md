# Staging-Prüfung OF-2 (ln:mail_ms_1203) und OF-3 (auth:einladung_ms_1203)

M12, 03.12. Nur Lese- und Probe-Gesten auf **staging**, keine echten Daten: Test-Absender, Test-Empfänger
(`…@example.com` oder interne Testpostfächer), Test-LN. Werte (Schlüssel, Ref, Adressen) nie in Chat, Bus oder Repo.
Werkzeuge: `scripts/of2-of3-staging/`. Die Gesten zum Aufbau stehen in `ln-mail-ms-1203.md` und `einladung-ms-1203.md`.

| # | Was | Wie | Erwartet |
|---|-----|-----|----------|
| 0 | Retour simulé, offline | `node scripts/of2-of3-staging/4-retour-simule.mjs` | `OK: 3/3` (Konversation → dateiname, Betreff → unbekannter Absender + jpg abgelehnt, fremde Mail ignoriert) |
| 1 | Ausgangslage, Schalter AUS | `1-lesen.sql` im SQL-Editor (read only, rollback) | beide Schlüssel `(absent)`/≠ `an` ; Tabellen + Spalte da ; Job `ln-mail` `3,13,23,33,43,53 * * * *` |
| 2 | Tic unter AUS | `2-ticken.sql` | `aus`, keine HTTP-Antwort neu |
| 3 | Vault + edge_url | nach Aufbau-Gesten 3–4: `1-lesen.sql` §3–4 | `edge_url_form_ok = true`, `vault_schluessel_da = true` |
| 4 | Edge unter AUS | `STAGING_URL=… STAGING_JWT=… node scripts/of2-of3-staging/3-edge.mjs vorschau <projekt>` | `grund: "aus"` |
| 5 | Schalter `ln:mail_ms_1203` AN (staging) | `2-ticken.sql` | `aufgerufen`, danach HTTP `200` ; 2. Aufruf binnen 8 min `laeuft`. `401` = falscher Vault-Schlüssel |
| 6 | Testmail | `3-edge.mjs testmail <Test-Absender>` | `ok: true` ; bei `grund: "berechtigung"`/`"postfach"`: Postfach nicht für die App freigegeben |
| 7 | Versand-Vorschau auf Test-LN | `3-edge.mjs vorschau <Test-Projekt> [Tag]` | `eingerichtet: true`, `lns_freigegeben ≥ 1`, `vorschau.anzahl ≥ 1`, `betreff_mit_ln_nummer: true`, `an ≥ 1` — es wird **nichts** gesendet |
| 8 | Retour lesen (optional, live) | Vom Test-Empfängerpostfach auf die Testsendung antworten, PDF `<LN-Nummer>_test.pdf` anhängen; dann `3-edge.mjs eingang` | `ok: true`, `neu ≥ 1` ; `1-lesen.sql` §8: `vorschlag / dateiname` |
| 9 | Cron läuft von selbst | 10 min warten, `1-lesen.sql` §5 | `job_run_details` `succeeded`, `letzter_grund = aufgerufen` |
| 10 | OF-3 AUS | Verwaltung: Test-Konto einladen | E-Mail kommt wie heute (Supabase/Brevo), Antwort `delivery: smtp_accepted` |
| 11 | OF-3 AN, Absender gewählt | `auth:einladung_ms_1203 = an` ; LN-Versand › Absender › « Absender für Einladungen » ; `1-lesen.sql` §7 | `einladung_absender_bereit = true` ; Einladung an Test-Konto → `delivery: ms_graph`, Mail kommt vom gewählten Absender, Link funktioniert |
| 12 | OF-3 AN, Graph scheitert | Bank: `of3-einladung-kern` (« Graph refuse »), `of3-einladung-porte` (502) — live nur, wenn ein nicht freigegebenes Test-Postfach vorhanden ist | 502 « Einladung über Microsoft fehlgeschlagen – bitte Absender prüfen », **kein** Versand über Brevo |
| 13 | OF-3 Passwort-Reset | Verwaltung › Passwort-Link an Test-Konto | wie 11, Vorlage reset-password |
| 14 | Zurück | beide Schlüssel AUS ; `2-ticken.sql` | `aus` ; Einladung wieder `smtp_accepted` |

Protokolle der Edge-Funktionen (staging) prüfen: keine Adresse, kein Link, kein Token — nur Codes.
