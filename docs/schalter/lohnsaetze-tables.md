# Schalter Lohnsätze · `read_from["kvs:lohnsaetze"]` → `tables`

K3-KOLL-LOHN, Auftrag Leitstand-3 (NEUSTART-Liste, #20 6523956998 §3). Das hier ist nur Vorbereitung: Es gibt keinen Deploy und keinen Schalter.
**Umlegen darf nur der Deploy-Agent, und nur mit OK des Inhabers.**

## Was der Schalter tut
- **`kv`** ist der Standard; ein fehlender Schalter gilt ebenfalls als `kv`. Die App liest `state:lohnsaetze` aus `app_state`, wie heute.
- **`dual`** ist der heutige Prod-Stand. `kv_tabellen_lesen` liefert **immer den KV** und misst nur: Weicht die Tabelle ab, schreibt es eine Zeile nach `kv_lese_abweichungen`. Eine Zeile entsteht je (Schlüssel, `kv_version`, Art), siehe K4-LOHNSAETZE-ABW #43 6522290457. Die Wache zeigt diese Zeilen als `lese_abw lohnsaetze <n>`.
- **`tables`**: Der Server setzt den Wert aus der Formgemeinschaft `lohnsatz_kv_eintraege` zusammen. Die Teile sind `loehne` (ein Eintrag je Person) sowie `funktionsZusaetze`, `zuschlaege` und `vma` (je ein Wert). Gefüllt wird die Tabelle über `kv4_spiegeln` (Migration `20261031070000_ext_e_lohnsaetze_form.sql`).
- **Was gleich bleibt:**
  - Die Schreibwege ändern sich mit diesem Schalter nicht: `stammdatenSchreiben`, `lohnsaetze.js:588`, CAS auf `state:lohnsaetze`.
  - `read_from.lohn`, der eigene Zweig `lohnsaetze.js` / `lohnZuerst` → `lohn_stundensaetze`, ist ein **anderer** Schalter und wird hier nicht berührt.
  - Rechte ändern sich nicht. `role_permissions`, `rechte_katalog` und die Policies bleiben unberührt; gelesen wird mit der Regel der KV-Zeile (`app_state_lesbar`).

## Voraussetzungen (alle erfüllt, sonst nicht schalten)
1. **`fix/koll-lohnsaetze` ist live** (r363.1, zwei GRÜN auf `acbf13e2f`).
   - Seitdem schreibt eine Fiche-Speicherung `state:lohnsaetze` nicht mehr. Im Lasttest sinken die Schreibvorgänge von 120 auf 0 je Stunde und die Kollisionen von 6 auf 0 je Stunde.
   - Damit gibt es weniger KV-Versionen, also weniger Gelegenheiten für `lese_abw`.
   - `fix/stundenlohn-individuell` (K3-STUNDENLOHN) geht **gemeinsam** in denselben Train; so verlangt es K4-PRÜFER-KL, #43 6523646028.
2. **Backfill gelaufen:**
   - `kvs_lohnsaetze_form_fuellen()` ist einmal mit der Migration `20261031070000` gelaufen. Die Funktion ist idempotent, läuft nur mit service_role und schreibt weder `app_state` noch `lohn_stundensaetze`.
   - Danach die Form je Schlüssel setzen (Deploy, idempotent): `node scripts/w4/lese-schalter.mjs form --dom lohnsaetze --ref <ref> --ja`.
3. **Spiegel an, Parität 0:** `node scripts/w2-kv/kv-spiegel.mjs paritaet lohnsaetze --ref <ref>` muss fehlt = überzählig = abweichend = 0 ergeben.
4. **Die heutigen Abweichungen sind erklärt und behoben** (`lese_abw lohnsaetze 4`, Stand 11:52Z, #43 6522018209).
   - Ursache nach K4-LOHNSAETZE-ABW (6522290457): wahrscheinlich ein Fehler im **alten** Spiegel. Ein leerer bzw. Leerzeichen-Schlüssel unter `loehne.<ma>.zusaetze` verletzt den Check `lohn_stundensaetze_funktion`.
   - Die Bereinigung kommt als eigenes Runbook des Deploy, mit OK des Inhabers. **Hier werden keine Daten umgeschrieben.**
   - Danach `quittieren` (das verlangt Spiegel-Parität 0): `node scripts/w4/lese-schalter.mjs quittieren --dom lohnsaetze --ref <ref> --ja`.
5. **dual-Phase sauber:**
   - Smoke-Rundgang mit den Rollen, die die Sätze lesen dürfen: master, chefin, lohn (`lohnsatz.select`).
   - Danach `node scripts/w4/lese-schalter.mjs status --dom lohnsaetze --ref <ref>` → `abweichend = form_fehlt = 0`, und seit dem letzten `dual` keine neue Zeile in `kv_lese_abweichungen`.
6. **Staging zuerst**, dann Prod.

## Prüfungen vorher (nur lesen)
- `node scripts/w4/lese-schalter.mjs status --dom lohnsaetze --ref <ref>`: `gleich = schluessel`, `abweichend = 0`, `form_fehlt = 0`.
- `node scripts/w2-kv/kv-spiegel.mjs paritaet lohnsaetze --ref <ref>`: alles 0.
- Die Kollisionsmessung `node scripts/kollision/messung.mjs --ref <ref> --tage 1` (read only) liefert die Zeile `state:lohnsaetze`: notieren, wie viele `ausstand_automatisch_zusammengefuehrt` es pro Stunde gab und wie viele echte Kandidaten.
- `kv_spiegel_fehler` mit `domaene = 'lohnsaetze'` seit dem Deploy von r363.1: 0.

## Befehl (nur Deploy-Agent, mit OK des Inhabers)
```
node scripts/w4/lese-schalter.mjs schalten --dom lohnsaetze --modus tables --ref <ref> --ja
```
- Der Befehl wird abgelehnt, wenn seit `dual` eine Abweichung notiert ist.
- Die Browser übernehmen den Modus nach höchstens 5 min (`backendFlag.js`).

## Prüfungen nachher
- `status --dom lohnsaetze` bleibt bei `abweichend = 0`. `kv_lese_abweichungen` (lohnsaetze) bekommt keine neue Zeile, und es gibt keinen Rückfall auf den KV.
- Rundgang lohn / chefin / master:
  - Die Stundenlöhne-Tabelle und „Konditionen mit Gültig-ab“ zeigen dieselben Sätze wie vorher.
  - Eine Satzänderung landet im KV **und** in `lohnsatz_kv_eintraege`; der Spiegel läuft im selben Geste.
  - Nach dem Neuladen steht der neue Satz da.
- Rollen ohne `lohnsatz.select` (z. B. einsatzleiter, statistiker) lesen weiter **nichts**: 0 Zeilen, wie unter `kv`.
- Bank im Repo: `src/__tests__/ext-domaenen/e-domaenen-16-pglite.test.js` (④ lohnsaetze über die Tür `kvs:<d>`) → EXIT 0.

## Messgrößen
| Größe | Quelle | Erwartung |
|---|---|---|
| `lese_abw lohnsaetze` | Wache / `kv_lese_abweichungen` | 0, vorher wie nachher |
| `kv_spiegel_fehler` lohnsaetze | Tabelle `kv_spiegel_fehler` | 0 neue |
| Kollisionen `state:lohnsaetze` (`ausstand_automatisch_zusammengefuehrt`) | `kv_kollision_zaehler`, `scripts/kollision/messung.mjs` | vor r363.1: 135 am 30.10.; nach r363.1 nahe 0 (Lasttest 6 → 0 je Stunde). Der Schalter ändert daran nichts, denn er betrifft nur das Lesen. |
| Paritätsabweichungen nach dem Umlegen | `status --dom lohnsaetze` | 0 |

## Rückweg (immer erlaubt)
```
node scripts/w4/lese-schalter.mjs schalten --dom lohnsaetze --modus kv --ref <ref> --ja
```
- Danach liest wieder alles aus dem KV, spätestens nach 5 min in jedem Browser.
- Es gibt keinen Datenverlust, denn die Schreibwege ändern sich mit dem Schalter nie.
- Statt `kv` geht auch `--modus dual`, wenn weiter gemessen werden soll.

## Was dieses Runbook nicht tut
- Es setzt keinen Schalter, schreibt keine Prod- oder Staging-Daten und ändert keine Rechte.
- Es bereinigt die 4 Abweichungen nicht. Dafür gibt es ein eigenes Runbook des Deploy, mit OK des Inhabers.
- Es berührt `read_from.lohn` nicht.
