# Supabase – Übergabe 26.10.2026 (A01 / A02 / A03)

Stand: Branch `perf/supabase`. Migration `supabase/migrations/20261026100000_a01_interne_funktionen_ohne_authenticated.sql`,
Functions `supabase/functions/konfig` und `supabase/functions/backfill`. Keine Secrets in diesem Ordner, alles kommt aus Env-Variablen.

## Erledigt (nur STAGING `sbiwnyrmfroabvnbjslj`)
- **A01** angewendet und in `supabase_migrations.schema_migrations` eingetragen (Version 20261026100000).
  Funktionen mit EXECUTE für authenticated: vorher 219, davon 64 Trigger; nachher 115, davon 0 Trigger.
  Entzogen: 64 Trigger-Funktionen und 40 SD-Helfer ohne eigene Prüfung. `service_role` behält EXECUTE überall.
  Die drei lesenden app_state-Matrixprädikate bleiben offen.
- **A02** deployt: konfig v5 und backfill v7, `verify_jwt=true`. Deaktivierte Konten (`profiles.aktiv = false`) erhalten 403.
- **A03** nur berichtet: Live prüft `authorize()` nur `jwt_rolle()`. Sekundärrollen (`droles` / `user_roles`) geben keine Serverrechte. Das entscheidet der Inhaber.

## PRODUKTION `uvtruhrykxkvjutbzkup`: nichts geändert
Am Vormittag lesend erfasst: `daten/grants-produktion-vorher.json` (identisch mit Staging: 219 / 64).

Schritte:
1. Grants lesen mit `sql/grants.sql`. Erwartung: 219 / 64.
2. Prüfen, dass die letzte Migration 20261024230000 ist (`sql/m.sql`).
3. Die Migration ausführen und in `schema_migrations` eintragen. Sie enthält einen Garde-fou: Sie bricht ab, falls eine Frontend-RPC ihr Recht verlieren würde.
4. Grants erneut lesen. Erwartung: 115 / 0.
5. REST-Smoke ausführen (siehe unten).
6. `npx supabase functions deploy konfig --project-ref uvtruhrykxkvjutbzkup --use-api`, danach dasselbe für backfill; anschließend prüfen, dass `verify_jwt` true ist.
7. Rollback: Block am Ende der Migration. Für A02 die Fassung aus `perf/integration` neu deployen.

## Skripte
- `skripte/q.sh <project-ref> <datei.sql>` – SQL über die Management-API. Braucht `SUPABASE_ACCESS_TOKEN`.
- `skripte/rpc-probe.mjs master mitarbeiter einsatzleiter` – REST-Smoke für A01.
  - Braucht `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING` und `JOSAN_V10_KAMPAGNE_PASSWORT`.
  - Für Prod: Zeilen 1 und 2 anpassen (URL, Key, Schutz-Regex).
  - Erwartung:
    - Alle POS-Aufrufe und T-Lesungen liefern 200.
    - Für mitarbeiter/einsatzleiter liefern `stammdaten_fichen_lesen` und `app_speicher_statistik` 403/42501. Das ist die eigene Rollenprüfung der Funktion und gewollt.
    - Jeder NEG-Aufruf liefert 403/42501.
  - **Der NEG-Block erst nach angewendeter Migration**: Vorher schreibt `log_event` wirklich, und `erinnerungen_verarbeiten` benachrichtigt echte Personen.
- `skripte/ef-probe.mjs <pfad/zu/q.sh>` – A02-Test. **SCHREIBT**: Er setzt das Chefin-Testkonto kurz auf `aktiv=false` und danach zurück, und das nur auf Staging (Schutz-Regex).
  Auf Prod nicht verwenden. Dort genügt: konfig `{action:"pruefen"}` als master liefert 200, als mitarbeiter 403. backfill auf Prod nicht aufrufen, weil es schreibt.

## Daten
- `grants-*.json` – je Funktion: secdef, trigger, EXECUTE für anon/authenticated/PUBLIC.
- `frontend-rpcs.txt` (46 Namen, inklusive dynamisch aufgelöster) und `edge-function-rpcs.txt`.
- `helfer-kandidaten-43-vor-nachkorrektur.json` – davon 3 app_state-Prädikate wieder herausgenommen, also 40 entzogen.
- `last-staging-pg_stat_statements.json` – Top 12 nach total_exec_time seit 22.10.
  - Realtime list_changes: 28 %
  - app_state `key LIKE` mit 309 ms im Mittel: 26 %
  - app_state `key =`, 312.000 Aufrufe: 19,5 %
  - plan_woche_lesen: 11 %

## Offene Punkte
- Prod-Schritte 1–7 (Deploy-Agent).
- A03: Entscheidung des Inhabers.
- Eine spätere Migration, die eine der gesperrten Funktionen per DROP+CREATE mit `grant … to authenticated` neu anlegt, öffnet sie wieder.
- Die 4 roten Kraftstoff-Betragstests in `npm run test:db` waren schon vor dieser Arbeit rot. Ebenso die 106 roten Vitest-Tests, die auch auf `perf/integration` rot sind.
- Lastsenkung: Präfix-Abfragen auf app_state (Index `text_pattern_ops` oder weniger LIKE-Scans) und das Polling von app_state im Frontend.
