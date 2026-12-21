# Einrichtung OF-2 / OF-3 — Edge, edge_url, Vault (staging, dann prod)

M12, 04.12 · Vorbereitet, **nicht ausgeführt**. Alle Schlüssel bleiben AUS, bis M3 das GO gibt.
Platzhalter: `<REF>` = Projekt-Ref (zuerst staging, dann prod). Keine Zeile dieser Fiche enthält ein Geheimnis.

## Der Vault ohne service_role-Schlüssel
Der Tic (pg_cron → `ln_mail_ticken()`) schickt `Authorization: Bearer <Vault ln_mail_schluessel>` an die Edge-Funktion.
Seit `20261204001200_ln_mail_dienst.sql` muss das **nicht** der service_role-Schlüssel sein:
- Das Geheimnis ist ein Zufallswert, der **in der Datenbank entsteht** (`gen_random_bytes`). Niemand liest ihn, niemand kopiert ihn.
- Die Edge-Funktion prüft ihn **durch die Datenbank** (`ln_mail_dienst_ok`, EXECUTE nur service_role). Antwort: nur ja oder nein.
- Der Wert erscheint nie in einem Terminal, einem Protokoll, im Bus oder im Chat. Die SQL-Zeilen unten enthalten ihn nicht, sie
  dürfen also über jeden Kanal laufen. Ausgabe von `create_secret` = nur die UUID des Eintrags.
- Der service_role-Schlüssel wird weiter angenommen. Ein schon damit gefüllter Vault funktioniert weiter. Empfohlen ist trotzdem
  Schritt 3 (Rotation), damit kein service_role-Schlüssel im Vault liegt.
- **Nie** `select … from vault.decrypted_secrets` ausführen. Prüfen nur über `vault.secrets` (Name, Datum).

## Reihenfolge (je Projekt: staging, prüfen, dann prod)
| # | Geste | Befehl / SQL | Prüfen |
|---|-------|--------------|--------|
| 0 | Ausgangslage | `scripts/of2-of3-staging/1-lesen.sql` | beide Schlüssel AUS ; 001200 + 001300 da |
| 1 | Migration posieren | `20261204001200_ln_mail_dienst.sql` (vor der Edge: sonst kennt die Edge die Funktion nicht → 401 beim Tic) | `select to_regprocedure('public.ln_mail_dienst_ok(text)') is not null;` → true |
| 2 | Edge ln-mail | `npx supabase functions deploy ln-mail --project-ref <REF> --no-verify-jwt --use-api` | Funktion « ln-mail » in der Liste ; der Aufruf ohne Token gibt 401 `anmeldung` |
| 3 | Edge admin-accounts | `npx supabase functions deploy admin-accounts --project-ref <REF> --use-api` (wie bisher, JWT-Prüfung an) | Verwaltung: Einladung an Test-Konto unter AUS → `delivery: smtp_accepted` (Weg von heute) |
| 4 | edge_url | `update public.ln_mail_uhr set edge_url = 'https://<REF>.supabase.co/functions/v1/ln-mail' where id = 1;` | `1-lesen.sql` §3 → `edge_url_form_ok = true` |
| 5 | Vault, neu | `select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'ln_mail_schluessel', 'OF-2 Tic (Zufall aus der DB)');` | `select name, created_at from vault.secrets where name = 'ln_mail_schluessel';` → 1 Zeile |
| 5' | Vault, falls schon vorhanden (Rotation) | `select vault.update_secret((select id from vault.secrets where name = 'ln_mail_schluessel'), encode(extensions.gen_random_bytes(32), 'hex'));` | wie 5 ; `updated_at` neu |
| 6 | MS-Secrets (nur Namen) | `npx supabase secrets list --project-ref <REF>` | MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET vorhanden (nur Namen/Digest, nie Werte ausgeben) |
| 7 | Tic unter AUS | `scripts/of2-of3-staging/2-ticken.sql` | `aus` |
| 8 | **nur staging, nach GO M3**: `ln:mail_ms_1203` AN | `2-ticken.sql` | `aufgerufen`, danach HTTP **200** (401 = Vault/Migration 1 fehlt) ; dann weiter mit `staging-pruefung-of2-of3.md` ab Schritt 6 |
| 9 | Zurück | Schlüssel AUS | `2-ticken.sql` → `aus` |

Prod: dieselben Schritte 0–7. Schritt 8 erst nach dem GO für prod.

## Rückweg
Schlüssel AUS reicht (Tic `aus`, Edge `aus`). Inverse `supabase/rollback/20261204001200_ln_mail_dienst_inverse.sql` nur, wenn der
Vault wieder den service_role-Schlüssel trägt (Geste der Eigentümerin). Sonst gibt der Tic 401.
