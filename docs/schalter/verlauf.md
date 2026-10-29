# Schalter Verlauf: Übernahme KV → `event_log` und `read_from.verlauf` kv → dual → tables

> **UNGEPRÜFT** (Stand 29.10.2026, K4-SCHALTER-VERLAUF, Zweig `prep/schalter-verlauf`, Basis `c7e0a2b6c`).
> Vorbereitung, nichts umgelegt. Umlegen nur durch den Deploy-Agenten mit OK des Inhabers, **zuerst Staging**.
> Ausführliche Betriebsanleitung mit Abnahme je Rolle: `docs/BETRIEB-VERLAUF-TABELLE.md`. Dieses Runbook ist die Kurzform mit Paritätsmessung.

## Was es schon gibt (nichts neu zu bauen)

| Teil | Wo |
|---|---|
| Tabelle | `public.event_log`, Zeilen mit `quelle_key = 'verlauf'`, `idempotenz_key = 'verlauf:<id>'`; übernommene tragen `payload.uebernommen_aus` (KV-Schlüssel) |
| Übernahme | SQL-Funktion `public.verlauf_uebernahme_aus_kv(p_anwenden bool)` (Migration `20261026200700_p15_verlauf_append_only.sql`): `false` zählt, `true` übernimmt; idempotent über `event_idempotenz`. **Nicht** die Edge Function `backfill`. Nur der Eigentümer (SQL-Editor/Management-API) darf sie rufen. |
| Schreiben in `dual`/`tables` | `rpc/verlauf_anhaengen` (Client `src/lib/verlauf.js`, `logEreignis`) |
| Schalter | `app_config.read_from` → Feld `verlauf`: `kv` \| `dual` \| `tables` (Client liest ihn alle 5 min, `src/lib/verlaufTabelle.js`) |
| Lesezeile | `app_state_lesematrix` `state:eventlog*`, ausgeliefert **unscharf** |
| Messen (Umfang) | `scripts/domaenen/verlauf-messung.mjs` |
| **Prüfen (Parität, neu)** | `scripts/schalter/verlauf-pruefen.mjs`, Bank `src/__tests__/k4/k4-schalter-verlauf-pruefen-pglite.test.js` |

Modi laut `src/lib/verlauf.js`: `kv` = nur KV. `dual` = KV **und** Tabelle schreiben, gelesen wird der KV (die Tabelle ist Kopie). `tables` = nur Tabelle schreiben und lesen; der KV wird nicht mehr gelesen.

**Ist-Stand Prod:** laut Migration `20261030390100_ext32_eventlog_stand_server.sql` (28.10.) `dual`. Vor Schritt 0 messen, nicht annehmen.

## Prüf-Skript

```sh
# Staging
node scripts/schalter/verlauf-pruefen.mjs --ref <staging-ref>
# Prod, nur lesend
node scripts/schalter/verlauf-pruefen.mjs --ref <prod-ref> --nur-lesen-prod
```

Exit-Codes kurz: eine Lücke ist **4**, nicht 3.

Zugang: `SUPABASE_ACCESS_TOKEN` aus der Umgebung (nie ausgeben). Exit-Codes: `0` GLEICH · `4` LUECKE oder DOPPELT · `3` Lesefehler (kein Urteil) · `2` fremde Ref oder Prod ohne `--nur-lesen-prod` · `1` kein Jeton. Exit 2/1 kommen vor jedem Netzaufruf. Jede Abfrage läuft in `begin transaction read only … rollback` mit `read_only: true` und durch die Wache `nurLesend`.

Ausgabe (JSON, nur Zähler): `kv_eintraege`, `kv_ids`, `kv_doppelt` (gleiche id mehrfach im KV), `tab_zeilen`, `tab_doppelt`, `luecke` (KV-id ohne Zeile in `event_log`), `luecke_gesperrt` (davon: id steht schon in `event_idempotenz` — die Übernahme überspringt sie, ein weiterer Lauf hilft **nicht**), `nur_tabelle` (nur in der Tabelle), `uebernahme_trocken_neu` / `uebernahme_neu` / `uebernahme_doppelt` (Vorhersage für die Übernahme, siehe „Lesart der Übernahme-Zahlen“), `kv_letzter_ts`, `tab_letzter_am`, `read_from_verlauf`, `read_from_zeile` (gibt es die Zeile `read_from` in `app_config`?), `urteil` (`GLEICH` \| `LUECKE` \| `LUECKE_GESPERRT` \| `DOPPELT`).

## Lesart der Übernahme-Zahlen (Trockenlauf ≠ Anwenden bei doppelten ids)

Befund Prod 29.10. (#43 6501959058), nachgestellt in `src/__tests__/k4/k4-verlauf-trocken-doppelt-pglite.test.js`: Trockenlauf `neu 273`, Anwenden `neu 185`, danach `neu 0`; die Differenz 88 = Anstieg von `bereits`. **Kein Fehler**, so zählt die Funktion:

- `verlauf_uebernahme_aus_kv(false)` zählt `neu` **je Vorkommen**: jeder KV-Eintrag, dessen id `event_idempotenz` noch nicht kennt, zählt einmal, auch wenn dieselbe id in mehreren `state:eventlog*`-Zeilen (oder zweimal in einer) steht. Der Trockenlauf schreibt keinen Schlüssel, also sieht er das zweite Vorkommen nicht als „bereits“.
- `verlauf_uebernahme_aus_kv(true)` setzt beim ersten Vorkommen den Schlüssel `verlauf:<id>` und fügt **eine** Zeile ein; jedes weitere Vorkommen derselben id zählt danach als `bereits`. `neu` beim Anwenden = Zahl der **ids**.
- Also: `neu(trocken) − neu(anwenden) = bereits(anwenden) − bereits(trocken) = uebernahme_doppelt`. Je id genau eine Zeile; `uebernommen_aus` nennt die KV-Zeile, aus der das erste Vorkommen kam.
- `uebernahme_doppelt` ist **nicht** `kv_doppelt`: `kv_doppelt` zählt alle Doppel im KV, auch die von ids, die schon übernommen sind (die zählen in keinem `neu`). Nur wenn alle doppelten ids noch offen sind, sind beide gleich. Nach dem Anwenden bleibt `kv_doppelt` stehen, `uebernahme_doppelt` ist 0.
- Vorhersage **vor** dem Anwenden: das Prüf-Skript zeigt `uebernahme_trocken_neu` (= `neu` des Trockenlaufs) und `uebernahme_neu` (= `neu` beim Anwenden, so viele Zeilen kommen in `event_log` dazu). Schreiben in `dual` Clients während des Laufs, können beide um diese Einträge wachsen.
- Maßgeblich für „vollständig“ bleibt die Parität: `urteil = GLEICH`, `luecke = 0`, `tab_doppelt = 0`, und danach Trockenlauf `neu 0`.

## Regeln für jeden Schalter-Befehl

- **Vorher lesen:** `select value, geaendert_am from public.app_config where key = 'read_from';`
- **Schreiben nur als Upsert**, damit nie still 0 Zeilen geändert werden (fehlt die Zeile, meldet das Skript wegen `coalesce` sonst trotzdem `kv`):
  ```sql
  insert into public.app_config (key, value, geaendert_am)
  values ('read_from', jsonb_build_object('verlauf', '<modus>'), now())
  on conflict (key) do update
     set value = jsonb_set(coalesce(public.app_config.value, '{}'::jsonb), '{verlauf}', to_jsonb('<modus>'::text)),
         geaendert_am = now();
  ```
  Erwartete Rückmeldung: **`INSERT 0 1`**. Danach Prüf-Skript: `read_from_zeile = true` und `read_from_verlauf = <modus>`. Andere Felder von `read_from` bleiben unberührt (`jsonb_set`).
- **Lücke bei `neu: 0`:** Zeigt das Skript `LUECKE_GESPERRT` (oder `luecke > 0`, während `verlauf_uebernahme_aus_kv(false)` `"neu": 0` meldet), **anhalten und dem Koordinator melden**. Nicht nachholen, nicht weiterschalten.

## Schritt 0: Ist-Stand messen

- **Befehl:** Prüf-Skript (oben) und `node scripts/domaenen/verlauf-messung.mjs --ref <ref>` (Staging) für Umfang/Partitionen.
- **Erwartet:** `read_from_verlauf` = `kv` oder `dual`. Bei `tables`: Schalter liegt schon, nur noch Parität prüfen (Schritt 3).

## Schritt 1: Übernahme (KV → Tabelle)

- **Vorbedingung:** Schritt 0 gelaufen; Sicherung aller `state:eventlog*`-Zeilen aus `app_state` (Backup-Lauf/Export) liegt vor.
- **Befehl (SQL-Editor, Eigentümer):**
  ```sql
  select public.verlauf_uebernahme_aus_kv(false);   -- trocken: "neu" je Vorkommen (= uebernahme_trocken_neu)
  select public.verlauf_uebernahme_aus_kv(true);    -- anwenden: "neu" je id (= uebernahme_neu), Doppel in "bereits"
  select public.verlauf_uebernahme_aus_kv(false);   -- erwartet: "neu": 0
  ```
- **Erwartet:** `neu(trocken) − neu(anwenden) = uebernahme_doppelt` aus dem Prüf-Skript vorher (siehe „Lesart“); eine Differenz allein ist kein Grund anzuhalten.
- **Parität danach (Prüf-Skript):** `urteil = GLEICH`, `luecke = 0`, `tab_doppelt = 0`. `ohne_id`-Einträge (Zähler, fremde Form) werden bewusst nicht übernommen: Zahl aus der Rückgabe von `verlauf_uebernahme_aus_kv(false)` notieren (nach Schritt 3 nicht mehr sichtbar).
- **Bei `LUECKE_GESPERRT`:** anhalten (siehe Regeln oben).
- **Rückweg:** keiner nötig. Der KV bleibt unverändert, die Tabelle wird in `kv`/`dual` nicht gelesen. (Nur wenn ausdrücklich gewollt: `delete from public.event_log where quelle_key = 'verlauf' and payload ? 'uebernommen_aus';` plus die zugehörigen `event_idempotenz`-Schlüssel — **Datenverlust-Frage an den Koordinator**, nicht ohne OK.)
- **Nutzer merkt:** nichts.

## Schritt 2: `read_from.verlauf` kv → dual (falls noch `kv`)

- **Vorbedingung:** Schritt 1 GLEICH.
- **Befehl:** Upsert aus „Regeln“ mit `<modus>` = `dual`; erwartet `INSERT 0 1`.
- **Parität danach:** nach ≥ 5 min (Clients haben den Schalter) und neuen Einträgen: `luecke = 0` bleibt (neue Einträge gehen in beide). Steigt `luecke` (Urteil `LUECKE`, nicht gesperrt), schreibt ein Client noch nur KV → Schritt 1 erneut anwenden. Bei `LUECKE_GESPERRT`: anhalten.
- **Rückweg:** Upsert mit `<modus>` = `kv`.
- **Nutzer merkt:** nichts (gelesen wird weiter der KV). Kosten: eine Schreibung mehr je Eintrag.

## Schritt 3: `read_from.verlauf` dual → tables

- **Vorbedingung:** Prüf-Skript `urteil = GLEICH` (Exit 0) unmittelbar vorher.
- **Befehl:** Upsert aus „Regeln“ mit `<modus>` = `tables`; erwartet `INSERT 0 1`.
- **Danach:** warten, bis `state:eventlog` sich nicht mehr ändert (zweimal im Abstand ≥ 30 min während der Arbeitszeit `version` gleich), dann **Nachholen**:
  ```sql
  select public.verlauf_uebernahme_aus_kv(true);
  select public.verlauf_uebernahme_aus_kv(false);   -- erwartet: "neu": 0
  ```
- **Parität danach:** `urteil = GLEICH`, `luecke = 0`; `nur_tabelle` wächst (neue Einträge nur in der Tabelle — gewollt); `tab_letzter_am` jünger als die Umstellung; `kv_letzter_ts` bleibt stehen.
- **Bei `LUECKE_GESPERRT` nach dem Nachholen:** anhalten, melden; Rückweg prüfen.
- **Rückweg:** Upsert mit `<modus>` = `dual` (Clients lesen dann wieder den KV; was in der Zwischenzeit nur in der Tabelle steht, fehlt dort — bekannt, das Journal steuert nichts).
- **Nutzer merkt:** Verlauf-Ansicht kommt aus der Tabelle (gleiche Einträge); Mitarbeiter ohne Menü Verlauf sehen über `verlauf_seite` nur ihre Zeilen. Egress: die Lesungen von `state:eventlog` (EGRESS-Bericht: 57 762 in 7 Tagen, Archiv 35,0 MB) fallen weg.

## Schritt 4 (später, nicht heute): Lesezeile `state:eventlog*` scharf

Nur nach ≥ 1 Arbeitstag stabil in `tables`. Befehl, Abnahme und Rückweg: `docs/BETRIEB-VERLAUF-TABELLE.md`, Schritt 3.

## Abhängigkeiten zu anderen Schaltern

- **`notifications:kv = aus` (K4-SCHALTER-NOTIF, `docs/schalter/notif.md`):** keine harte Abhängigkeit in der Datenbank — andere Tabellen, anderer Schalterschlüssel. Reihenfolge-Empfehlung: nicht im selben 5-min-Fenster umlegen, damit eine Abweichung einem Schalter zuzuordnen ist. Glocken/Push lesen den Verlauf nicht.
- **Lesezeile `state:eventlog*`:** darf erst **nach** Schritt 3 scharf werden (sonst bricht in `kv`/`dual` das Schreiben der Mitarbeiter, Migration `20261027040200_verlauf_eigen.sql`).
- D2, F, F1E (K3): keine gemeinsamen Schlüssel bekannt.

## OFFEN

- `read_from` wird von `20260912230000_j1_journale_und_audits.sql` (Z. 1400) angelegt; ob die Zeile in Staging/Prod existiert, zeigt `read_from_zeile`. Der Upsert deckt beide Fälle.

- Ist-Stand Prod (`dual`?) nur aus einem Migrationskommentar; Schritt 0 klärt es.
- Wie viele `ohne_id`-Einträge Prod hat, ist ungemessen; sie bleiben nur im KV.
