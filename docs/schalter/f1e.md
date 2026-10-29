# Schalter F1 (monatsabschluss) und E (lohnsaetze) — Runbook

K3-SCHALTER-F1E, 29.10.2026, Auftrag #20 6498479432 (aus #36 6498374477 B). Basis `c7e0a2b6c`.
**Hier wird nichts geschaltet.** Jeden Schritt führt nur der Deploy-Agent aus, je Schritt mit Inhaber-OK, Staging zuerst.
F2 liegt bei K3-SCHALTER-F (`docs/schalter/f2.md`). Muster: `docs/EXT-DOMAENEN-EF.md` §2–§5, F1-Analyse `fix/f1-form-ohne-spiegel` (GRÜN PRÜFER-7 #36 6497069436).

## 0. Was schon gebaut ist (im Code von `c7e0a2b6c`)

| | F1 monatsabschluss | E lohnsaetze |
|---|---|---|
| KV | `state:monatsabschluss` (Objekt, ein Eintrag je Monat `YYYY-MM`) | `state:lohnsaetze` (`loehne`, `funktionsZusaetze`, `zuschlaege`, `vma`) |
| Spiegel (alt, unverändert) | `kvs_monatsabschluss` → `monatsabschluesse` (R3.5, `20261029190000`); L.8-Zeilen ohne `daten` bleiben | `kvs_lohnsaetze` → `lohn_stundensaetze` (`20261026231200`, nicht umkehrbar) |
| Form | `monatsabschluss_kv_eintraege` + Hülle `kvs_monatsabschluss_voll` (`20261031091000`, `…091100`) | `lohnsatz_kv_eintraege` + Hülle `kvs_lohnsaetze_voll` (`20261031070000`) |
| Lesequelle | `kvLeseQuellen.js` `monatsabschluss` (`kv4`) | `kvLeseQuellen.js` `lohnsaetze` (`kv4`) |
| Füllen | `kvs_monatsabschluss_form_fuellen()` (nur service_role, nur die neue Tabelle) | `kvs_lohnsaetze_form_fuellen()` (dito) |
| Lesen frei | master, chefin, lohn (`app_state_lesbar`) | master, chefin, lohn |
| Standard | `read_from["kvs:monatsabschluss"]` fehlt = `kv` (= 3.5.5) | `read_from["kvs:lohnsaetze"]` fehlt = `kv`; `read_from.lohn` unberührt |

**Reihenfolge der Domänen:** F1 vor E (Lohn zuletzt). E erst, wenn F1 auf `tables` 24 h ohne Abweichung steht.
**Reihenfolge je Domäne:** ① Spiegel → ② Form → ③ Lesen (`dual` → `tables`).

Ziel `<ref>`: Staging `sbiwnyrmfroabvnbjslj`; Prod dieselben Befehle mit `--ref uvtruhrykxkvjutbzkup`. Credentials nur aus der Umgebung (`SUPABASE_ACCESS_TOKEN`).

## 1. Vorprüfung (nur lesen, vor jedem Schritt und danach)

```
node scripts/schalter/f1e-pruefen.mjs --staging                                  # Staging
node scripts/schalter/f1e-pruefen.mjs --ref uvtruhrykxkvjutbzkup --nur-lesen-prod # Prod, nur Deploy-Agent
```
EXIT 0 = beide bereit (Spiegel an, Spiegel-Parität 0, Lese-Parität voll, 0 Abweichungen 24 h); 3 = nicht bereit (Grund steht in der Zeile); 2 = kein/falsches Ziel, Prod ohne `--nur-lesen-prod` oder kein Token; 1 = Fehler.
Ohne EXECUTE auf die Paritätsfunktionen im Read-only-Pfad (Staging, 29.10.2026) steht `lese=`/`spiegelpar=nur als postgres messbar` — „bereit“ heißt gemessen (Koordinator #43 6500319819): die Domäne ist dann **nicht bereit** (Exit 3), bis die Parität als postgres in `begin transaction read only … rollback` gemessen ist.
Vor ② ist „Lese-Parität form_fehlt > 0“ erwartet (Form noch leer): das Skript meldet dann NICHT BEREIT nur mit `form_fehlt`; jeder andere Grund hält an.

## 2. Schritte je Domäne `<d>` (erst `monatsabschluss`, dann `lohnsaetze`)

| Schritt | Vorbedingung | Befehl (Deploy-Agent) | Erwartete Parität | Rückweg |
|---|---|---|---|---|
| 0 Migrationen | Train-Kopf in der Umgebung; `lese-schalter status` zeigt `<d>` mit `modus=kv` | einspielen: F1 `20261031091000`, `20261031091100`; E `20261031070000` (läuft das Füllen nur bei Spiegel an) | `status`: `modus=kv`, `abw24h=0`; App liest wie 3.5.5 | Migration hat Rückweg im Kopf; ohne Schalter liest niemand die Form |
| ① Spiegel | Migration da | `node scripts/w2-kv/kv-spiegel.mjs paritaet <d> --staging` (Prod: `--ref …`); ist er aus: `kv-spiegel.mjs` an (Inhaber-OK) | Spiegel-Parität `fehlt=ueberzaehlig=abweichend=unlesbar=0` (F1: L.8-Zeilen ohne `daten` zählen nicht, Analyse 6496990141) | Spiegel aus: die alte Tabelle bleibt, KV unberührt |
| ② Form | ① = 0 | `node scripts/w4/lese-schalter.mjs form --dom <d> --ref <ref> --ja`, dann `… quittieren --dom <d> --ref <ref> --ja` (quittieren verweigert bei Spiegel-Parität ≠ 0, EXIT 3) | `f1e-pruefen` danach EXIT 0: Lese-Parität `gleich = schluessel`, `form_fehlt=0` | Form-Zeilen sind nur Kopie; ohne `dual/tables` wirkungslos. Kein Löschen nötig |
| ③a dual | ② quittiert, `f1e-pruefen` EXIT 0 | `node scripts/w4/lese-schalter.mjs schalten --dom <d> --modus dual --ref <ref> --ja`; Staging: `node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus dual` | Quelle bleibt KV; `abw24h=0`; Retest 16/16 EXIT 0 | `… schalten --dom <d> --modus kv --ref <ref> --ja` (immer erlaubt) |
| ③b tables | dual ≥ 24 h, 0 Abweichungen seit dual (die Geste prüft es, sonst EXIT 3) | `… schalten --dom <d> --modus tables --ref <ref> --ja`; Staging: `retest-e.mjs … --modus tables` | master/chefin/lohn lesen Wert und Version = KV; andere Rollen wie vorher (Part/nichts) | `… schalten --dom <d> --modus kv --ref <ref> --ja`; Client folgt nach ≤ 5 min, Server sofort |

Prod: ohne `retest-e.mjs` (nur Staging). Auf Prod reichen `f1e-pruefen --nur-lesen-prod`, `lese-schalter status --dom <d> --ref …` und der Smoke des Deploy-Agenten (Lohn-Seite, Monatsabschluss-Leiste als master und lohn).

## 3. Grenzen

- Prod-Werte (Spiegel an/aus, Zahl der Monate/Sätze) sind von hier nicht gemessen; erst `f1e-pruefen --nur-lesen-prod` sagt sie.
- F1: Eine Abweichung „Tabelle offen, KV geschlossen“ ändert die wirksame Sperre nicht (Hinweis PRÜFER-7).
- E: `lohn_stundensaetze` bleibt der Weg von `read_from.lohn`; dieser Schalter berührt ihn nicht. CAS je Eintrag (`lohnsaetze:cas`) ist ein eigener Schritt (EF §7), nicht hier.
- Rechte: keine neuen Rechte, keine Änderung an Rollen (Regel #20 6491613069).
