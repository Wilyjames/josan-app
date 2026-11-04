# Betrieb · Regeln für Messungen und Prüfungen gegen Staging/Prod

Stand 04.11.2026 · Business-Audit, Lot B (AUD-BACK-G6-021, AUD-BACK-G6-023, AUD-BACK-G6-029).

## 1. Keine DDL im Betrieb (AUD-BACK-G6-023)

Befund: 95 Schema-Neuladungen von PostgREST seit dem 30.10 auf Staging
(`SELECT name FROM pg_timezone_names` je Neuladung, bis 1 s). Jede DDL
(`create/alter/drop`, `comment on`, `grant/revoke`) und jedes
`NOTIFY pgrst` löst eine Neuladung aus, während der die API langsamer antwortet.

Gemessen im Dépôt (04.11.2026): kein Skript unter `scripts/` sendet DDL an
Staging. Die DDL-Skripte (`scripts/r33/spiegel-dokumente-bank.mjs`,
`scripts/w4/archiv-suche-bank.mjs`) laufen gegen **PGlite**; die
Zugriffe über die Management-API (`database/query`) sind lesend. Die
Neuladungen kommen also aus dem **Einspielen der Migrationen** (jeder Zug,
jede Wiederholung) und aus Handarbeit an der Konsole.

Regeln:

1. DDL erreicht Staging/Prod **nur** über eine Migration aus
   `supabase/migrations/`, eingespielt von der Koordination
   (`scripts/db-apply.mjs`). Keine DDL von Hand, keine DDL aus einem Bank-
   oder Messskript.
2. Migrationen werden **gebündelt** eingespielt (ein Zug = ein Lauf), nicht
   Datei für Datei über den Tag verteilt: eine Neuladung je Zug statt einer je
   Datei.
3. Bänke, die Funktionen, Tabellen oder Trigger anlegen oder abschalten,
   laufen **nur** gegen PGlite (`src/__tests__/**`, `scripts/db-test.mjs`).
   Ein Skript, das gegen Staging läuft, öffnet seine Transaktion mit
   `begin transaction read only` oder schreibt nur Objekte mit Präfix `AUDIT-`.
4. Kein `notify pgrst` in Skripten; die Migrationen brauchen es nicht
   (PostgREST lädt nach DDL selbst neu).

## 2. Messskripte mit Nutzer-Token (AUD-BACK-G6-021)

Befund: 7 Aufrufe `chat_faden_bilanz` als `authenticated` (Ø 6,27 s) auf
Staging, nicht aus der App. Herkunft im Dépôt:
`scripts/gpt-retest/retest-chat-bilanz.mjs` (meldet sich als jede der 16
Rollen an und ruft die RPC mit der Vereinigung aller Fäden — nur lesend,
Staging-Erlaubnisliste).

Regeln:

1. Ein Messskript mit Nutzer-Token zählt in den Statistiken der App
   (`pg_stat_statements`, Edge-Logs) mit. Es wird **im Kopf des Skripts** und im
   Bericht des Laufs genannt; ein Audit, das „fremde“ Aufrufe findet, sucht
   zuerst in `scripts/`.
2. Messläufe gegen Staging außerhalb der Prüfzeiten der Simulation/Audit-Bildschirme
   und höchstens einmal je Zug; schwere Vereinigungen (alle Fäden aller
   Rollen) nicht in einer Schleife.
3. Messungen, die nicht die Rechte einer Rolle prüfen, laufen als Eigentümer
   über die Management-API in `begin transaction read only`, nicht mit dem
   Token der App-Rolle.

## 3. admin-accounts und verify_jwt (AUD-BACK-G6-029)

Stand: `admin-accounts` ist mit `verify_jwt = false` bereitgestellt (kein
`supabase/config.toml` im Dépôt; der Deploy läuft über
`scripts/v10/balayage/rz-fonction-deployer.mjs`, das die Einstellung der
laufenden Version übernimmt, solange kein Schalter gegeben ist).

Geprüft (04.11.2026, `supabase/functions/admin-accounts/index.ts`):

- Jede Anfrage außer `OPTIONS` (CORS-Vorabanfrage) und Nicht-POST (405) geht
  durch `behandeln`: Zeile 188–191 lesen den Bearer-Token und prüfen ihn mit
  `admin.auth.getUser(jwt)` (Signatur, Ablauf, Sitzung) **vor jeder Aktion**;
  ohne gültigen Token 401. Danach Profil aktiv (403), Rolle (403), je Aktion
  die Rechteprüfung. Keine der zehn Aktionen (`list`, `invite`, `reinvite`,
  `setRole`, `setDroles`, `resetPassword`, `setActive`, `delete`,
  `kontoUmhaengen`, …) liegt vor dieser Prüfung.
- Der einzige legitime Aufrufer ist der Browser (`supabase.functions.invoke`
  mit dem Sitzungs-Token); kein Cron, kein Server ruft `admin-accounts`.

Vorschlag (nicht ausgeführt — Deploy ist Sache der Koordination):
`node scripts/v10/balayage/rz-fonction-deployer.mjs staging admin-accounts --verify-jwt`,
danach am Staging-Bildschirm die Kontenverwaltung (Liste, Einladen, Rolle
setzen) als Administrator prüfen; erst dann Prod. Doppelte Prüfung
(Gateway + Funktion) schadet nicht; die Vorabanfrage `OPTIONS` lässt das
Gateway ohne Token durch. Abweichend von `push-dispatch`, das von der Uhr
(pg_net, ohne Nutzer-Token) gerufen wird und `--no-verify-jwt` braucht.

## 4. Parität Stammdaten Staging (abweichend 120)

Gemessen 04.11.2026 (nur lesend): `kvs_stammdaten_paritaet()` Prod
`abweichend 0`, Staging `abweichend 120`. Aufgeschlüsselt nach Feld
(Staging): `tel` 44, `email` 103, `start` (Startadresse) 116 — immer
**Tabelle NULL, KV gefüllt**; `funktionen` 0 (der Nachzug
`audit_g6_funktionen_aus_spur` findet 117 Kandidaten, alle seither gepflegt —
nichts mehr zu tun). Älteste abweichende Zeile: 29.10.2026 23:15, das Ende
des backfill-Laufs (544 `mitarbeiter.update` ohne Akteur).

Ursache: auf Staging ist der Spiegel `stammdaten` **aus**
(`app_config.kv_spiegel` ohne Eintrag `stammdaten`), auf Prod **an**. Der
backfill hat Kontaktfelder geleert, und kein Spiegel hat die Zeilen seither
nach dem KV angeglichen (Prod: Spiegel an → Parität 0).

Vorschlag (Staging, Koordination, nach Sicherung):

```sql
update public.app_config set value = value || '{"stammdaten":"an"}'::jsonb where key = 'kv_spiegel';
select public.kv_spiegel_angleichen('stammdaten', true);    -- der KV gewinnt ; schreibt nur Zeilen, die sich ändern
select public.kv_spiegel_angleichen('stammdaten', false);   -- misst nur : 0 Abweichung verlangt
select public.kvs_stammdaten_paritaet();                    -- erwartet : abweichend 0
```

Reihenfolge wie bei jedem Domänen-Start (20261026230000, Kopf : an → angleichen → messen). Der Spiegel löscht nichts und deaktiviert keine Zeile (20261026231100: « une
fiche qui disparaît du bloc n'éteint aucune ligne »).
