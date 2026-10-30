# Schalter F2 · Gruppe 8 `lohn_buero` — Runbook für den Deploy

Stand 30.10.2026, K3-SPIEGEL-F2 (#20 6523956998 §3, „F2 Gruppe 8 lohn_buero heute Abend“). Ergänzt `docs/schalter/f2.md`, Zeile 8.
**Nur der Deploy-Agent schaltet.** Erst Staging `S` = `sbiwnyrmfroabvnbjslj`, dann Prod `P` mit dem Inhaber-OK für diese Gruppe.
`role_permissions` wird nicht berührt, es gibt keine Migration und keinen Code-Deploy. Die Tür urteilt mit `app_state_lesbar`.
Der Standard bleibt `kv`.

## 0 · Werkzeug: von DIESEM Zweig ausführen

Ein Checkout von `fix/kv-spiegel-f2-domaenen` (dieser Zweig) enthält alles. **Nicht den Prod-Train nehmen:** `kv-spiegel.mjs` von
`ad11ace5f` kennt keine der zehn Domänen („domaine inconnu : lohn“), und `f2-pruefen.mjs` ist nicht im Train.

| Datei | Stand auf diesem Zweig |
|---|---|
| `scripts/w2-kv/kv-spiegel.mjs` | F2-Fix, Domänen aus `KV_SPIEGEL` (GRÜN PRÜFER-23, #43 6503042111) |
| `scripts/schalter/f2-pruefen.mjs` | byte-gleich `58d26ab59` (`fix/schalter-skripte-execute`, „nur als postgres messbar“ = Exit 3) |
| `scripts/w4/lese-schalter.mjs`, `scripts/domaenen/retest-e.mjs`, `src/data/kvLeseQuellen.js`, `src/data/kvTabellenLesen.js`, `src/data/quellenRegister.js` | byte-gleich Prod-Train `ad11ace5f` |

```sh
git fetch origin fix/kv-spiegel-f2-domaenen && git worktree add /tmp/f2g8 origin/fix/kv-spiegel-f2-domaenen && cd /tmp/f2g8 && npm ci
```

Das Token kommt nur aus `SUPABASE_ACCESS_TOKEN` und wird nie ausgegeben. Für `retest-e.mjs` braucht es die Konten in `.env.staging.users`.

## 1 · Die zehn Domänen (Reihenfolge = Empfehlung, klein vor groß)

Alle zehn schreiben in die Formtabelle `lohn_kv_eintraege` (Migration `20261031098000`, Prod eingespielt). Schalter:

- Spiegel: `app_config.kv_spiegel.<d>`;
- Lesen: `app_config.read_from["kvs:<d>"]`.

| # | `<d>` | KV-Schlüssel |
|---|---|---|
| 1 | `buerokonfig` | `state:buerokonfig` |
| 2 | `bueroabschluss` | `state:bueroabschluss` |
| 3 | `buero` | `state:buero` |
| 4 | `azkkorrektur` | `state:azkkorrektur` |
| 5 | `nachweis` | `state:nachweis` |
| 6 | `lohnsonderfall` | `state:lohnsonderfall` |
| 7 | `lohnkonditionen` | `state:lohnkonditionen` |
| 8 | `lohnfreigabe` | `state:lohnfreigabe` |
| 9 | `lohnexporte` | `state:lohnexporte` |
| 10 | `lohn` | `state:lohn` |

> **Falle `lohn`.** Der Lese-Schalter dieser Gruppe heißt `read_from["kvs:lohn"]` (Präfix `kvs:`). **Nicht** `read_from.lohn`:
> Das ist der eigene Lesezweig der Lohnsätze (`lohnsaetze`, F1E, `docs/schalter/f1e.md`) und bleibt, wie er ist.
> `lese-schalter.mjs` setzt das Präfix selbst; von Hand nie `read_from.lohn` schreiben.

## 2 · Vorbedingung (nur lesend)

1. `node scripts/schalter/f2-pruefen.mjs plan --gruppe lohn_buero` → `0 von 10 ohne Lesequelle`, **EXIT 0**.
2. `node scripts/schalter/f2-pruefen.mjs --staging --gruppe lohn_buero` → vor Schritt 3.1 **EXIT 3**, und je Domäne nur „Spiegel aus“. „Lesequelle fehlt auf dem Server“ heißt: STOPP.
3. **Gruppen 1–7** (f2.md Zeile 8): seit 24 h auf `tables` ohne Abweichung. Zu prüfen mit `node scripts/w4/lese-schalter.mjs status --ref P`, für jede Domäne der Gruppen 1–7 `tables` und `abweichungen_24h = 0`. Ist das nicht erfüllt, entscheidet der Inhaber, ob Gruppe 8 trotzdem heute Abend läuft. Das Skript entscheidet das nicht.
4. Je Domäne: `node scripts/w2-kv/kv-spiegel.mjs vorschau <d> --staging`. Diese Abfrage ist read only und macht ein Rollback. Sie zeigt `einfuegen` = was Schritt 3.1 füllen wird. Den Wert notieren.

## 3 · Schritte je Domäne, Staging (`--ref S`)

Erst Schritt 3.1 für alle zehn Domänen, dann 3.2 für alle, dann 3.3 Domäne für Domäne. Jeder Schreibschritt verlangt `--ref` in vollen Buchstaben und `--ja`.

**3.1 Spiegel**

```sh
node scripts/w2-kv/kv-spiegel.mjs schalter <d> an --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w2-kv/kv-spiegel.mjs anwenden <d> --ref sbiwnyrmfroabvnbjslj --ja      # füllt lohn_kv_eintraege, idempotent
node scripts/w2-kv/kv-spiegel.mjs paritaet <d> --staging                            # → fehlt = abweichend = ueberzaehlig = 0
node scripts/w2-kv/kv-spiegel.mjs vorschau <d> --staging                            # → einfuegen = aendern = entfernen = 0
```

`kv4 <d> --ref … --ja` ist gleichwertig zu `anwenden`, denn beide richten nur die kv4-Tabelle aus. Der KV wird nur gelesen.

**3.2 Form**

```sh
node scripts/w4/lese-schalter.mjs form --dom <d> --ref sbiwnyrmfroabvnbjslj --ja
node scripts/w4/lese-schalter.mjs quittieren --dom <d> --ref sbiwnyrmfroabvnbjslj --ja   # verlangt Spiegel-Parität 0
node scripts/w4/lese-schalter.mjs status --dom <d> --staging     # gleich = schluessel, abweichend = form_fehlt = unlesbar = 0
```

Danach: `node scripts/schalter/f2-pruefen.mjs --staging --gruppe lohn_buero` → **EXIT 0** („bereit“).
- Steht bei einer Domäne „Parität nur als postgres messbar“ (**EXIT 3**), fehlt dem Read-only-Pfad das EXECUTE.
  - Dann für diese Domäne die Parität als postgres messen: `kv-spiegel.mjs paritaet <d> --staging` und `lese-schalter.mjs status --dom <d> --staging`.
  - Erst wenn beide 0 zeigen, weiter. Das hält das Protokoll fest.

**3.3 Lesen** (Domäne für Domäne)

```sh
node scripts/w4/lese-schalter.mjs schalten --dom <d> --modus dual --ref sbiwnyrmfroabvnbjslj --ja
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus dual       # 16 Rollen, EXIT 0
node scripts/w4/lese-schalter.mjs status --dom <d> --staging                              # 0 Abweichung seit dual
node scripts/w4/lese-schalter.mjs schalten --dom <d> --modus tables --ref sbiwnyrmfroabvnbjslj --ja   # verweigert bei Abweichung
node scripts/domaenen/retest-e.mjs --ref sbiwnyrmfroabvnbjslj --dom <d> --modus tables     # 16 Rollen, EXIT 0
```

Die Browser lesen `read_from` alle 5 min neu. Zwischen `dual` und `tables` mindestens 5 min warten, mit einem Smoke-Rundgang Lohn/Büro
(Rolle `lohn` und `chefin`: Lohn-Monat öffnen, Freigabe, Export-Liste, Büro-Abschluss lesen).

**Erwartete Rechte** (die Tür sagt dasselbe wie der KV; `retest-e` prüft „KV verweigert → Tür verweigert“ je Rolle):
- Lesen dürfen nur `master`, `chefin`, `einsatzleiter` und `lohn`. Bei `lohnkonditionen` ist `einsatzleiter` ausgenommen.
- Alle anderen Rollen bekommen 0 Zeilen und keinen Wert.
- Ein anderes Bild ist ein BEFUND: STOPP und Rückweg.

## 4 · Prod (`--ref P`, nach Staging grün und Inhaber-OK)

- Dieselben Befehle mit `--ref uvtruhrykxkvjutbzkup`. Die lesenden Befehle (`paritaet`, `vorschau`) laufen ohne `--staging`, Standard ist Prod und read only.
- **Ohne `retest-e.mjs`**, das nur Staging erlaubt (Exit 2 auf Prod). Stattdessen:
  - `node scripts/w4/lese-schalter.mjs status --dom <d> --ref uvtruhrykxkvjutbzkup` → 0 Abweichung;
  - `node scripts/schalter/f2-pruefen.mjs --ref uvtruhrykxkvjutbzkup --nur-lesen-prod --gruppe lohn_buero` → EXIT 0;
  - Smoke-Rundgang Lohn/Büro in der App (Rolle `lohn`, `chefin`).
- `f2-pruefen.mjs --ref P` **ohne** `--nur-lesen-prod` endet absichtlich mit Exit 2.

## 5 · Rückweg (jederzeit, je Domäne, Staging oder Prod)

1. **Lesen zurück auf KV** (sofort wirksam, spätestens nach 5 min in jedem Browser):
   `node scripts/w4/lese-schalter.mjs schalten --dom <d> --modus kv --ref <S|P> --ja`
2. Nur wenn der Spiegel selbst fehlerhaft schreibt: `node scripts/w2-kv/kv-spiegel.mjs schalter <d> aus --ref <S|P> --ja`.
   Der Spiegel stoppt, nichts wird gelöscht, der KV bleibt die Quelle.

Erst 1, dann 2. Ein Spiegel `aus` bei `read_from = tables` würde veraltete Zeilen lesen.

## 6 · STOPP-Kriterien (dann Rückweg 5.1 und Meldung auf #20)

- Parität ≠ 0 nach `anwenden`, oder `vorschau` ≠ 0/0/0;
- `quittieren` verweigert;
- `retest-e` ≠ EXIT 0 (jeder Befund: Rückfall auf KV in `tables`, ein Wert für eine verweigerte Rolle, Hash- oder Versionsabweichung);
- `status` zeigt eine Abweichung seit `dual`;
- `f2-pruefen` meldet für eine Domäne etwas anderes als „bereit“, auch nach der Messung als postgres.

## 7 · Protokoll an #20 (je Umgebung, eine Zeile je Domäne)

`<d> · vorschau einfuegen N · paritaet 0 · status gleich/schluessel · retest dual/tables EXIT 0 · read_from tables · Uhrzeit`.
Die Ausgaben enthalten nur Zähler und Hashes, keine Werte.
