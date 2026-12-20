# Schalter `auth:einladung_ms_1203` — Einladungen und Passwort-Links über Microsoft (Los OF-3)

03.12.2026, M12, Branche `m12/of3-einladung-1203` (enthält OF-2). Spec: bus `travail/M3/OFFENBACH-LN-MAIL-1203.md` §OF-3.
Standard AUS (Schlüssel fehlt). Gelesen NUR von der Edge Function `admin-accounts` und vom Bildschirm (Auswahl
« Absender für Einladungen »). Die Migration liest ihn nicht.

## Was sich ändert (nur unter AN)
`admin-accounts` → `invite`, `reinvite`, `resetPassword` (Weg per E-Mail-Link) gehen über
`supabase/functions/_shared/einladungMs.js` (`einladungOderHeute`):
- Microsoft-Weg nur wenn ALLES stimmt: Schlüssel `an`, Secrets MS_TENANT_ID / MS_CLIENT_ID / MS_CLIENT_SECRET,
  `ln_mail_einstellungen['*'].einladung_absender` gesetzt und in `ln_mail_absender` aktiv, nicht abwesend, Testmail OK.
- Dann: `auth.admin.generateLink` (invite bzw. recovery; Erneut-Einladung = recovery wie heute) erzeugt den Link OHNE
  Versand; Vorlage `invite.html` (Einladung, Erneut-Einladung) bzw. `reset-password.html` (Passwort), Betreff aus dem
  Vorlagen-Kommentar; Versand `POST /users/{absender}/sendMail` (HTML). Antwort wie heute, `delivery: "ms_graph"`.
- Sonst — und bei jedem Lesefehler — der Aufruf von heute (inviteUserByEmail / resetPasswordForEmail), unverändert.
- Der Link wird nie protokolliert, nie zurückgegeben, nie gespeichert; Protokoll nur Graph-Code (z. B. `403:ErrorAccessDenied`).
- Testeinladung `@josan-test.invalid` (JOSAN_EINLADUNG_OHNE_MAIL) unverändert.
- Graph-Kern geteilt mit ln-mail: `supabase/functions/_shared/graph.js` (keine Kopie).
- Vorlagen eingebettet: `_shared/einladungVorlagen.gen.js` (erzeugt von `scripts/of3/einladung-vorlagen-gen.mjs`,
  Bank `vorlagen-gleich`: Byte für Byte gleich `supabase/email-templates/*.html`).

## Migration
`20261203001300_einladung_ms.sql` (nach `20261203001200_ln_mail.sql`): Spalte `ln_mail_einstellungen.einladung_absender`
(nur Zeile `*`, Adressform), Schreiben Leitung unter `ln:mail_ms_1203` (RLS von OF-2), Verlauf durch OF-2-Trigger.
Inverse: `supabase/rollback/20261203001300_einladung_ms_inverse.sql` (Spalte bleibt).

## Gesten (M3, staging zuerst)
1. OF-2 posiert (Migration 1200, ln-mail). 2. Migration 1300. 3. `npx supabase functions deploy admin-accounts --project-ref <ref> --use-api`
   (Bündel enthält `_shared/`). 4. In der App: Absender mit Testmail OK, im Tab Absender « Absender für Einladungen » wählen.
5. Schalter AN: `read_from["auth:einladung_ms_1203"] = "an"`. 6. Test: Einladung an eine Test-Adresse, Antwort `delivery: "ms_graph"`.
Rückweg: Schalter aus (sofort Supabase/Brevo wie heute).

## Bänke
`src/__tests__/of3-einladung/` : kern (Graph und admin simuliert; AUS/Secrets/Absender = alter Weg; Link nie im Protokoll
oder in der Antwort), porte (Quelle von admin-accounts: alte Aufrufe wörtlich als Rückweg), pglite (Spalte, RLS, Verlauf),
vorlagen-gleich.
