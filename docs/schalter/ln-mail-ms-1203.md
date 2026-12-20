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
  `eingang`. `faellig` mit Benutzer-JWT → 403. Graph client credentials, NUR `POST /users/{absender}/sendMail`
  (Mail.Send; Entwürfe bräuchten Mail.ReadWrite, nicht erteilt). Jede Sendung trägt eine Marke `josan-ln-v<id>`
  (erweiterte Eigenschaft `JosanLnMarke`, filterbar) und den Kopf `x-josan-ln: <LN:Version,…>`. Danach werden
  conversationId / internetMessageId in « Gesendete Elemente » über die Marke gelesen (sofort, sonst beim nächsten Tic).
  Keine Doppelsendung: vor JEDER Wiederholung wird die Marke (oder die bekannte internetMessageId) in « Gesendete
  Elemente » gesucht — gefunden = « gesendet », Suche unmöglich = nichts geht raus. Eine Sendung, die > 15 min
  « laeuft », wird « fehler » (Glocke) und nur so wiederholt. Unmittelbar vor `sendMail` prüft der Server die Freigabe
  jedes LN erneut (`ln_mail_freigabe_pruefen`). Über 2,9 MB Base64 → mehrere Nachrichten « (Teil k/n) », je markiert.
  Text ≤ 8000 Zeichen (Client und Server). Rückläufe: Posteingang jeder Absender-Adresse mit Testmail OK, Cursor je
  Postfach (rückt nur bis zur letzten vollständig gelesenen Nachricht vor), Paginierung `@odata.nextLink` (≤ 20 Seiten,
  nur graph.microsoft.com), nur Antworten mit bekannter conversationId oder `[LN …]` im Betreff, höchstens 5
  PDF-Dateianhänge je Nachricht, je ≤ 10 MB → Vorschlag oder « Zuordnen »; « Absender unbekannt », wenn der Absender
  keiner der ursprünglichen Empfänger ist (SHA-256 der Adressen, kein Klartext gespeichert; kein Block). Die Übernahme
  in den LN (`dokumentAblage.rueckgabe`) und « Unterschrift Bauüberwacher vorhanden ✓ » macht ein Mensch.
- Bildschirm `src/modules/projekte/lnVersand/LnVersandSchirm.jsx` (Bereich « LN-Versand (E-Mail) » in Projekte &
  Nachträge, nur unter AN und mit dem Recht), Badge `LnVersandBadge.jsx` (für die LN-Ansicht, Einbau durch M9).

## Recht
`sonder.ln_mail_senden` — Katalog-Standard `lnb`, `chefin`, `master`; Saat (einmal) in `role_permissions`:
`ln_manager`, `geschaeftsfuehrung`, `administrator`. Unentziehbar: `master`. Einstellungen schreiben: `sonder.vollzugriff`
(chefin, master). Glocken an `dispo:lnb` (glocke_empfaenger: lnb + master).

## Regeln (Ergänzung M3 03.12)
- Termin der letzten Periode (verpasst seit WENIGER als einer Periode, z. B. nach einer Panne oder beim Einschalten):
  wird beim nächsten Tic automatisch nachgeholt. Ältere Perioden ohne gelaufenen Termin mit freigegebenen, nicht
  versendeten LN → `verpasst`, Glocke « LN-Versand nachholen? », NICHTS geht von allein; « Jetzt versenden » im Verlauf
  (→ `nachgeholt`). Nachträge einer gelaufenen Periode: zum nächsten Termin oder « sofort » (Einstellung). 8 Perioden.
- Glocken (Typ je Fall, quelle_id `ln-mail:<art>:<schlüssel>`, dedupliziert, zurückgezogen wenn erledigt):
  `ln_mail_fehlt` (LN der Periode noch nicht freigegeben), `ln_mail_fehler` (Versand fehlgeschlagen),
  `ln_mail_erinnerung` (kein unterschriebener Rücklauf nach N Werktagen, Standard 5), `ln_mail_nachholen`.
- Mail.Read: nur Postfächer der Absender-Liste mit Testmail OK, nur Nachrichten NACH dem ersten Versand dieses Postfachs,
  nur Antworten mit bekannter conversationId oder `[LN …]`; nur PDF-Dateianhänge, je ≤ 10 MB, höchstens 5 je Nachricht;
  Ablehnungen gezählt im Protokoll (`abgelehnt: {typ, zu_gross, zu_viele}`). Gespeichert: PDF, LN-Nummern, Datum, Postfach,
  conversationId — kein Mailtext, keine Absenderadresse des Kunden.
- LN ↔ Projekt: `rec.lnProjekt` (von OF-1 bei der Büro-Vorbereitung gesetzt, Variante `infrago_buero`) gilt. Ohne es
  Rückfall auf die A-Nummer NUR, wenn sie zu genau einem Büro-Projekt gehört; sonst ausdrücklich abgewiesen
  (`anr_mehrdeutig`, in Vorschau und Protokoll). `rec.lnSchicht` (06/14/22) ist nur Information.

## Gesten der Koordination (staging zuerst, dann prod; Werte nie in Chat/Bus/Repo)
1. Migration `20261203001200_ln_mail.sql` posieren. Prüfen: `select public.ln_mail_ticken();` → `aus`.
2. Edge deployen: `npx supabase functions deploy ln-mail --project-ref <ref> --no-verify-jwt --use-api`
   (importiert `src/modules/ln/lnNummerKern.js` von M9 — auf der Branche vorhanden).
3. Adresse der Funktion: `update public.ln_mail_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/ln-mail' where id = 1;`
   (CHECK verlangt genau diese Form).
4. Vault: ein Zufallswert, der IN DER DATENBANK entsteht. **Nie** den service_role-Schlüssel eintragen. Vorher
   `20261204001200_ln_mail_dienst.sql` posieren:
   `select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'ln_mail_schluessel', 'OF-2 Tic (Zufall aus der DB)');`
   — bei Wechsel `select vault.update_secret((select id from vault.secrets where name = 'ln_mail_schluessel'), encode(extensions.gen_random_bytes(32), 'hex'));`.
   Der Tic sendet ihn als Bearer; die Edge-Funktion prüft ihn durch die Datenbank (`ln_mail_dienst_ok`, nur ja/nein).
   Niemand liest den Wert (nie `vault.decrypted_secrets` abfragen). Vollständige Reihenfolge: `ln-mail-einrichtung-1204.md`.
5. Edge-Secrets (schon da, nur Namen prüfen): MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET.
6. Schalter AN: `read_from["ln:mail_ms_1203"] = "an"`. Prüfen: `select public.ln_mail_ticken();` → `url_fehlt` /
   `schluessel_fehlt` / `aufgerufen`; `select * from public.ln_mail_uhr;`.
7. In der App (Leitung): Absender anlegen → « Testmail senden » je Adresse (Status OK / « nicht freigegeben ») →
   Empfänger (Standard und/oder Projekt) → Zeitplan → pro Projekt « Versand für dieses Projekt aktiv ».
8. Erster echter Test: Testmail (6/7), dann « Jetzt versenden » für ein Projekt mit einem freigegebenen LN an eine Test-Adresse.
   Job: `select jobname, schedule from cron.job where jobname = 'ln-mail';` → `3,13,23,33,43,53 * * * *`.

## Rückweg
Schalter aus (sofort: Tic « aus », Edge `aus`, Bildschirm weg). Inverse nur nach AUS (55000 sonst); Tabellen und Daten
bleiben.
