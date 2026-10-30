# S03 · Schreib-Quittung: Staging-Test für den Deploy (Kurzfassung)

K3-GPT-S03, 30.10.2026 (Leitstand-3; #20 6523956998 §3: „S03 Schreib-Quittung: Staging-Test, dann Inhaber-OK“).

- Code und Skript: `prep/s03-schreib-quittung` @ `40403621f`, mit zweimal GRÜN (K3-PRÜFER-D #36 6519538221, K4-PRÜFER-S #43 6519695532). Dieser Doku-Zweig sitzt darauf.
- Langfassung: `S03-RUNBOOK-STAGING.md`.
- **Prod schaltet nur der Deploy, mit eigenem OK des Inhabers.**

## Kurz: was der Schalter tut

Ist der Schalter AN, trägt jede Schreibung auf `app_state` einen Kopf `x-schreib-intent`. Der Server legt in derselben Transaktion eine Quittung an. Geht die Antwort verloren, fragt der Client nach („angekommen?“) und spielt die Schreibung nicht noch einmal gegen sich selbst ab. Bisher endete das als „Kollision“.

Die Stellung des Schalters steht in `app_config.schreib_quittung`:

| Wert | Wirkung |
|---|---|
| `"an"` | ein, für alle |
| `"aus"` | Not-Aus, für alle |
| keine Zeile | Standard: aus |

## A. Vorher prüfen (Staging, nur lesend), 2 min

| Prüfen | Erwartet | Wenn nicht |
|---|---|---|
| `select to_regclass('public.schreib_quittungen');` | `schreib_quittungen` | Migration `20261030400100` fehlt: STOPP |
| `select count(*) from pg_trigger where tgname='trg_97_schreib_quittung';` | `1` | wie oben |
| `select value from public.app_config where key='schreib_quittung';` | keine Zeile; den Stand **notieren** | anderer Wert: notieren, später so wiederherstellen |
| Staging-Build enthält `prep/s03-schreib-quittung` (nach dem Train) | ja | nur Schritt B ist möglich, C und D warten |

## B. Skript auf Server-Ebene (unabhängig vom Schalter), 3 min

```
node scripts/s03/schreib-quittung-staging.mjs                 # nur Plan, kein Netz
S03_ZIEL_REF=sbiwnyrmfroabvnbjslj SUPABASE_ANON_KEY=… \
S03_<ROLLE>_EMAIL=… S03_<ROLLE>_PASSWORT=…   (16 Rollen, gross: MASTER, CHEFIN, …, MITARBEITER) \
  node scripts/s03/schreib-quittung-staging.mjs --schreiben
```

**Erwartet:** letzte Zeile `S03-STAGING : 115 grün, 0 rot · Ausgang 0`.

| Ausgang | Bedeutung | Was tun |
|---|---|---|
| 0 | alles grün | weiter mit C |
| 3 | **CORS:** Supabase lässt den Kopf `x-schreib-intent` nicht zu | **STOPP, nicht einschalten.** Die Zeile `KO C …` an K3 melden. |
| 4 | Quittung oder Wache falsch | STOPP, die `KO`-Zeilen melden |
| 5 | Rückweg ohne Kopf weicht ab | STOPP, melden |
| 6 | Migration fehlt oder Anmeldung scheitert | Vorbedingung prüfen |
| 1 / 2 | Angaben fehlen / Ziel ist nicht Staging | Umgebung prüfen |

Das Skript schreibt nur 16 eigene Zeilen `file:s03probe-*`. Es überschreibt nichts.

## C. Schalter AN und Probe im Browser, 5 min

```sql
insert into public.app_config (key, value) values ('schreib_quittung', '"an"'::jsonb)
  on conflict (key) do update set value = excluded.value;
```

Die Staging-App **neu laden**, sonst greift der Schalter erst nach spätestens 5 min.

**Als master:**
1. Eine kleine Änderung speichern, zum Beispiel eine Notiz.
2. DevTools › Netzwerk: Der Request `PATCH` oder `POST …/rest/v1/app_state` trägt im Request-Header `x-schreib-intent: <uuid>`.
3. Die Konsole zeigt **keinen** CORS-Fehler, die Statusleiste zeigt nichts „ausstehend“.

**Als mitarbeiter:**
1. Einen Tankbeleg einreichen.
2. `POST …/rest/v1/rpc/app_state_eigen_schreiben` trägt `x-schreib-intent`.

**Lesend:**
```sql
select key, version, am from public.schreib_quittungen order by am desc limit 5;
```
Erwartet: neue Zeilen zu den eben gespeicherten Schlüsseln.

**Optional, Antwort verloren:**
1. Speichern und im selben Moment in DevTools „Offline“ einschalten.
2. Wieder online gehen.
3. Erwartet: `rpc/schreib_quittung` mit Antwort `angekommen: true`, **kein** zweiter PATCH, kein Hinweis „Kollision“.

**Fehlerbilder, dann sofort Schritt D:**
- In der Konsole `blocked by CORS policy … x-schreib-intent`.
- Speichern bleibt „ausstehend“.
- Es erscheint der Hinweis „Kollision“ auf eine eigene Schreibung.

## D. Rückweg (Schalter AUS), 2 min

```sql
update public.app_config set value = '"aus"'::jsonb where key = 'schreib_quittung';
```

1. App neu laden und speichern.
2. Erwartet: **kein** Kopf `x-schreib-intent` und keine Frage an `schreib_quittung`. Das Speichern wirkt wie heute.

## E. Endstand

1. Den unter A notierten Stand wiederherstellen. War keine Zeile da: `delete from public.app_config where key='schreib_quittung';`
2. Schritt B noch einmal fahren: Ausgang 0.
3. Prüfspuren aufräumen, nur auf Staging: `delete from public.app_state where key like 'file:s03probe-%';`

## Rückmeldung an K3 und den Inhaber (auf #20)

- Ausgang von B.
- Die Zeile `C` (CORS) aus dem Skript.
- Ergebnis der Browser-Probe für master und mitarbeiter.
- Ergebnis von D.

**Danach Prod (nur mit eigenem OK des Inhabers):**
1. Den CORS-Preflight lesend gegen Prod prüfen (curl in der Langfassung §4).
2. Fehlt dort `x-schreib-intent`: STOPP.
3. Sonst: SQL aus C zum Einschalten; SQL aus D ist der Not-Aus.
