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

## Gesten der Koordination (staging zuerst)
1. Migration posieren; Bank `src/modules/projekte/lnVersand/__tests__/of2-ln-mail-pglite.test.js`.
2. `npx supabase functions deploy ln-mail --project-ref <ref> --no-verify-jwt --use-api`
   (benötigt `src/modules/ln/lnNummerKern.js` von M9, importfrei — siehe Offene Punkte).
3. `update public.ln_mail_uhr set edge_url = 'https://<ref>.supabase.co/functions/v1/ln-mail' where id = 1;`
   Vault-Secret `ln_mail_schluessel` = Service-Role-Schlüssel.
4. Secrets (schon da): MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET. Fehlen sie: « E-Mail-Versand nicht eingerichtet ».
5. Schalter AN: `read_from["ln:mail_ms_1203"] = "an"`. Danach in der App: Absender anlegen, Testmail je Adresse,
   Empfänger, pro Projekt « Versand aktiv ».
Achtung beim Einschalten: ein Projekt wird erst versendet, wenn « Versand für dieses Projekt aktiv » gesetzt ist; ein
Termin wird nur im Fenster von 6 h nach seiner Uhrzeit abgearbeitet (kein Nachholen alter Termine beim Einschalten);
Nachträge älterer Perioden (8 Perioden zurück) gehen beim nächsten Termin oder « sofort » je nach Einstellung.

## Rückweg
Schalter aus (sofort: Tic « aus », Edge `aus`, Bildschirm weg). Inverse nur nach AUS (55000 sonst); Tabellen und Daten
bleiben.
