# Schalter-Runbook · Glocke (`notifications`) — K4-SCHALTER-NOTIF

> **UNGEPRÜFT** (noch kein Urteil von PRÜFER-10, Stand `080f7518d`). Werksreset entschieden (Inhaber, #43 6500368576): Variante A, unter `aus` zieht der Werksreset alle Glocken der Tabelle zurück — Vorbedingung von Schritt 1 erfüllt.

Stand 29.10.2026, Basis `c7e0a2b6c` (r357). **Vorbereitung, nichts umgelegt.** Jeder Schritt braucht das OK des Inhabers.
Prüf-Skript (nur lesend): `scripts/schalter/notif-pruefen.mjs` — Bank `src/__tests__/schalter/notif-pruefen-pglite.test.js`.
Zweites Mess-Skript (Fenster, zwei Lesungen): `scripts/k4/notif-kv-messung.mjs`.

```
# Staging
SUPABASE_ACCESS_TOKEN=… node scripts/schalter/notif-pruefen.mjs --ref sbiwnyrmfroabvnbjslj
# Produktion, nur lesend
SUPABASE_ACCESS_TOKEN=… node scripts/schalter/notif-pruefen.mjs --ref uvtruhrykxkvjutbzkup --nur-lesen-prod
```
Exit 2 = Ref fremd oder Prod ohne `--nur-lesen-prod`; Exit 1 = kein Zugang; Exit 3 = Lesefehler; Exit 0 = Zeilen `STAND …` und `PHASE n bereit_fuer_aus=…`.
Ohne EXECUTE auf `glocke_kv_paritaet()` im Lese-Pfad (wie `d9a7bedce`) stehen `paritaet=` und `bereit_fuer_aus=nur als postgres messbar`, Exit 0 statt 3 — vor `aus` die Parität dann als postgres messen.

## Reihenfolge — Abweichung vom Auftrag (begründet)

Auftrag: `notifications:kv=aus` → Verlauf-Übernahme → Tabellen → `kollision_spur` an.
**Im Code stimmt das so nicht:** `kvAus("notifications")` (`src/data/backendFlag.js:156`) ist nur wahr, wenn `backendFuer("notifications") === "tables"`. Ohne Tabellen ist `aus` wirkungslos. „Tabellen“ (`read_from.notifications = "tables"`) muss also **vor** `aus` stehen. Laut Kopf von `supabase/migrations/20261026230400_glocke_ohne_kv.sql` ist das in Prod seit dem 26.10. **schon gesetzt** (gemessen, nur lesend) — Schritt 0 ist dann nur eine Prüfung.

Die Verlauf-Übernahme (`read_from.verlauf`, eventlog → Tabelle) gehört nicht zur Glocke; sie liegt bei **K4-SCHALTER-VERLAUF** in `docs/schalter/verlauf.md` (Koordinator 18:55). Sie hängt nicht von `notifications:kv` ab und umgekehrt; empfohlen: **nach** Schritt 1, damit nie zwei Schalter im selben 5-Minuten-Cachefenster (`ladeKonfig`) wechseln.

`kollision_spur` zuletzt: sie zählt nur, schaltet nichts um; zuletzt gesetzt misst sie den Zustand nach den Umstellungen.

| Phase (`PHASE`) | Bedeutung |
|---|---|
| 0 | `read_from.notifications` ≠ `tables` |
| 1 | Tabellen, KV-Kopie wird noch geschrieben |
| 2 | Tabellen + `notifications:kv = aus` |
| 3 | dazu `kollision_spur = an` |

## Schritt 0 · Tabellen der Glocke (Prüfung, ggf. Umlegen)
- **Vorbedingung:** `PHASE 1` erwartet (Prod). Steht `PHASE 0`: nicht weitermachen, Koordinator fragen (dann wäre der Stand vom 26.10. falsch).
- **Befehl, nur falls PHASE 0 und OK des Inhabers:**
  `update public.app_config set value = jsonb_set(value, '{notifications}', '"tables"') where key = 'read_from';`
- **Parität danach:** `notifications=tables`, `nur_kv=0`.
- **Rückweg:** `update public.app_config set value = jsonb_set(value, '{notifications}', '"kv"') where key = 'read_from';`
- **Nutzer merkt:** nichts (Glocke liest aus der Tabelle, RLS je Konto).

## Schritt 1 · `notifications:kv = aus`
- **Vorbedingungen:**
  1. Prüf-Skript: `PHASE 1`, `bereit_fuer_aus=true` (`nur_kv=0`, `unlesbar=0` aus `glocke_kv_paritaet()`).
  2. Mess-Skript vorher (`--fenster 30`): `tabelle_neu > 0` (die Glocke lebt) und `kv_schreibungen_notifv2 > 0` (heutiger Zustand).
  3. **Entschieden (Inhaber, #43 6500368576, Variante A):** Werksreset unter `aus` zieht alle Glocken der Tabelle zurück (Postfach leer), `src/modules/demo/global.js:720` — so gebaut, kein Code nötig.
  4. `scripts/stammdaten/fit-bereinigen.mjs` und `supabase/functions/backfill/index.ts:551` dürfen danach **nicht** mehr gegen `state:notifv2` laufen (Absprache mit Deploy).
- **Befehl:**
  `update public.app_config set value = value || '{"notifications:kv":"aus"}'::jsonb where key = 'read_from';`
- **Parität danach** (frühestens 5 min, Cache von `ladeKonfig`): Prüf-Skript `PHASE 2`; Mess-Skript `--fenster 30`: `kv_schreibungen_notifv2 = 0` bei `tabelle_neu > 0`. `kv_version_notifv2` bleibt stehen. `state:notifstatus` darf weiter schreiben (bleibt laut Entscheid im KV).
- **Rückweg:**
  `update public.app_config set value = value - 'notifications:kv' where key = 'read_from';`
  Danach schreibt die Fassade die Kopie wieder; Glocken aus der Zeit unter `aus` fehlen in `state:notifv2` (`nur_tabelle > 0`) — für die App unschädlich, sie liest die Tabelle.
- **Nutzer merkt:** nichts im Normalbetrieb. Anders: Werksreset (s. o.); eine Wiederherstellung zieht Tabellen-Glocken zurück, die nicht in der Sicherung stehen.

## Schritt 2 · Verlauf-Übernahme → siehe `docs/schalter/verlauf.md`
Nicht hier beschrieben (K4-SCHALTER-VERLAUF). Abhängigkeit: keine harte; erst nach Schritt 1 und dessen Parität (mind. 5 min Abstand).

## Schritt 3 · `kollision_spur = an`
- **Vorbedingung:** Migrationen `20261031090000_kollision_spur.sql` und `20261031090100_kollision_spur_drossel.sql` in Prod (Tabelle `kv_kollision_zaehler`, RPC `kollision_zaehlen`); Prüf-Skript `PHASE 2`; `kollisionen_heute` notieren.
- **Befehl:**
  `insert into public.app_config (key, value) values ('kollision_spur', '"an"'::jsonb) on conflict (key) do update set value = excluded.value;`
- **Parität danach:** `PHASE 3`; `kollisionen_heute` steigt nur bei echten Kollisionen; für die Glocke nach Schritt 1 ≈ 0 auf `state:notifv2`.
- **Rückweg:** `delete from public.app_config where key = 'kollision_spur';` (absent = aus, Kopf der Migration).
- **Nutzer merkt:** nichts (eine zusätzliche, gedrosselte RPC je Schreibung).

## OFFEN
1. Werksreset unter `aus` leert das Postfach — entschieden: Variante A (Inhaber, #43 6500368576).
2. `fit-bereinigen.mjs` / `backfill` nach `aus` nicht mehr gegen `notifv2`.
3. Ziele (`bi`) nach der Kaskade nur in der KV-Kopie (RENDU K4-NOTIF-KV-AUS, OFFEN 1).
4. Prod-Wert `read_from.notifications=tables` stammt aus der Messung vom 26.10.; vor Schritt 1 mit dem Prüf-Skript bestätigen.
5. Bankfall „nur im KV“ greift nur, wenn `glocke_kv_paritaet()` die konstruierte Zeile als lesbar zählt; sonst wird er übersprungen (bedingt in ③).
