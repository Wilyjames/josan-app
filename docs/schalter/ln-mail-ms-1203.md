# Schalter `ln:mail_ms_1203` — LN per E-Mail über Microsoft Graph (Los OF-2)

03.12.2026, M12, Branche `m12/of2-mail-1203`. Spec: bus `travail/M3/OFFENBACH-LN-MAIL-1203.md` (OF-2 + Ergänzungen 1–12).
Standard AUS (Schlüssel fehlt). Gelesen vom Client (Bildschirm, Badge, Rechte-Katalog), von der Migration
(Schreib-Policies, RPC: 55000, Tic: « aus ») und von der Edge Function (`aus`, nichts geht raus, nichts wird gelesen).

## Goldene Regel (Server)
Ein LN geht NUR raus, wenn er freigegeben ist: letzte Entscheidung `freigabe`/`freigabe_zurueckgenommen` SEINER Version
ist `freigabe`, nicht abgelehnt/archiviert, keine neuere Version derselben Kette (wurzel). Versendet wird das PDF dieser
Freigabe (`entscheidung.nachher.dateiId`). `ln_mail_lns` rechnet das; `ln_mail_versand_beginnen` prüft es für JEDEN LN
erneut und wirft 22023, sonst kein Versand. Papier-LN (`LNW-PAPIER`) nie.

## Was geliefert ist
- Migration `20261203001200_ln_mail.sql` (Inverse `supabase/rollback/…_inverse.sql`, nie automatisch):
  neues Recht `sonder.ln_mail_senden` (lnb, chefin, master; einmal gesät), Tabellen `ln_mail_absender`,
  `ln_mail_einstellungen` (Projekt oder `*` = Standard: zuständig/Vertretung, An/CC/BCC, Betreff/Text, Zeitplan jsonb,
  aktiv), `ln_mail_einstellungen_verlauf` (wer, wann, vorher, nachher), `ln_mail_versand` + `_versand_ln`
  (Idempotenz: eine Sendung je Inhalt (Projekt|Periode|LN:Version), jede LN-Version einmal; « erneut » nur mit Grund),
  `ln_mail_eingang` + `_eingang_datei` (Rückläufe, nur PDF), `ln_mail_termin_lauf`, `ln_mail_uhr`.
  RLS: lesen `sonder.ln_mail_senden` oder `sonder.vollzugriff`; Einstellungen schreiben `sonder.vollzugriff` UND Schalter AN;
  Journal/Rückläufe nur Dienst (RPC). Job pg_cron `ln-mail` Minute 3,13,23,33,43,53.
- Edge Function `supabase/functions/ln-mail` (`index.ts` + reiner Kern `kern.js`): JWT + Recht am Server
  (`hat_recht_fuer`), Aktionen `faellig` (nur Dienst-Schlüssel, vom Tic), `vorschau`, `senden`, `erneut`, `testmail`,
  `eingang`. Graph client credentials: Entwurf → Anhänge einzeln (< 3 MB) → send (liefert conversationId und
  internetMessageId für die Rückläufe; `sendMail` allein liefert keine Kennung). Rückläufe: Posteingang jeder
  Absender-Adresse mit Testmail OK, nur Antworten mit bekannter conversationId oder `[LN …]` im Betreff, nur
  PDF-Dateianhänge → Vorschlag oder « Zuordnen »; die Übernahme in den LN (`dokumentAblage.rueckgabe`) und
  « Unterschrift Bauüberwacher vorhanden ✓ » macht ein Mensch.
- Bildschirm `src/modules/projekte/lnVersand/LnVersandSchirm.jsx` (Bereich « LN-Versand (E-Mail) » in Projekte &
  Nachträge, nur unter AN und mit dem Recht), Badge `LnVersandBadge.jsx` (für die LN-Ansicht, Einbau durch M9).

## Recht
`sonder.ln_mail_senden` — Katalog-Standard `lnb`, `chefin`, `master`; Saat (einmal) in `role_permissions`:
`ln_manager`, `geschaeftsfuehrung`, `administrator`. Unentziehbar: `master`. Einstellungen schreiben: `sonder.vollzugriff`
(chefin, master). Glocken an `dispo:lnb` (glocke_empfaenger: lnb + master).

## Regeln (Ergänzung M3 03.12)
- Termin der letzten Periode (verpasst seit WENIGER als einer Periode, z. B. nach einer Panne oder beim Einschalten):
  wird beim nächsten Tic automatisch nachgeholt. Ältere Perioden ohne gelaufenen Termin mit freigegebenen, nicht
  versendeten LN → `verpasst`, Glocke « LN-Versand nachholen? », NICHTS geht von allein; « Jetzt senden » im Verlauf
  (→ `nachgeholt`). Nachträge einer gelaufenen Periode: zum nächsten Termin oder « sofort » (Einstellung). 8 Perioden.
- Glocken (Typ je Fall, quelle_id `ln-mail:<art>:<schlüssel>`, dedupliziert, zurückgezogen wenn erledigt):
  `ln_mail_fehlt` (LN der Periode noch nicht freigegeben), `ln_mail_fehler` (Versand fehlgeschlagen),
  `ln_mail_erinnerung` (kein unterschriebener Rücklauf nach N Werktagen, Standard 5), `ln_mail_nachholen`.
- Mail.Read: nur Postfächer der Absender-Liste mit Testmail OK, nur Nachrichten NACH dem ersten Versand dieses Postfachs,
  nur Antworten mit bekannter conversationId oder `[LN …]`; nur PDF-Dateianhänge, je ≤ 10 MB, höchstens 10 je Nachricht;
  Ablehnungen gezählt im Protokoll (`abgelehnt: {typ, zu_gross, zu_viele}`). Gespeichert: PDF, LN-Nummern, Datum, Postfach,
  conversationId — kein Mailtext, keine Absenderadresse des Kunden.
- LN ↔ Projekt: das von OF-1 auf den LN gesetzte Projekt (`lnProjekt`, Name mit M9 abzustimmen) gilt; ohne es Rückfall
  auf die A-Nummer(n) des Projekts.

## Gesten der Koordination (staging zuerst, dann prod; Werte nie in Chat/Bus/Repo)
1. Migration `20261203001200_ln_mail.sql` posieren. Prüfen: `select public.ln_mail_ticken();` → `aus`.
2. Edge deployen: `npx supabase functions deploy ln-mail --project-ref <ref> --no-verify-jwt --use-api`
   (importiert `src/modules/ln/lnNummerKern.js` von M9 — auf der Branche vorhanden).
3. Adresse der Funktion: `update public.ln_mail_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/ln-mail' where id = 1;`
   (CHECK verlangt genau diese Form).
4. Vault (SQL-Editor, Dienst): `select vault.create_secret('<SUPABASE_SERVICE_ROLE_KEY dieses Projekts>', 'ln_mail_schluessel');`
   — bei Wechsel `vault.update_secret(<id>, '<neu>')`. Der Tic sendet ihn als Bearer; die Funktion vergleicht in konstanter Zeit.
5. Edge-Secrets (schon da, nur Namen prüfen): MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET.
6. Schalter AN: `read_from["ln:mail_ms_1203"] = "an"`. Prüfen: `select public.ln_mail_ticken();` → `url_fehlt` /
   `schluessel_fehlt` / `aufgerufen`; `select * from public.ln_mail_uhr;`.
7. In der App (Leitung): Absender anlegen → « Testmail senden » je Adresse (Status OK / « nicht freigegeben ») →
   Empfänger (Standard und/oder Projekt) → Zeitplan → pro Projekt « Versand für dieses Projekt aktiv ».
8. Erster echter Test: Testmail (6/7), dann « Jetzt senden » für ein Projekt mit einem freigegebenen LN an eine Test-Adresse.
   Job: `select jobname, schedule from cron.job where jobname = 'ln-mail';` → `3,13,23,33,43,53 * * * *`.

## Rückweg
Schalter aus (sofort: Tic « aus », Edge `aus`, Bildschirm weg). Inverse nur nach AUS (55000 sonst); Tabellen und Daten
bleiben.
