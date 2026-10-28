# EXT-31 · 3.5.5 · Audit 26.10 — Kraftstoff / Rattrapage / Invalidierung / Outbox

Basis `8b5fefa15` + Merge `8ab8a9bd2` (fix/r354-master-lesen). Quelle der Befunde:
`ext/audit-abgleich` @ `c4baaf673`, `BEFUNDE-39.txt`. Die Datei trägt außer A01
keine IDs; P02…P07 sind nach der Reihenfolge der Perf-Befunde zugeordnet und
durch die `W2 Pxx`-Marken im Code bestätigt.

## Ergebnis: EXT-31 — nichts offen

Alle fünf Befunde sind auf der Basis bereits behoben (Los W2, 26.10.2026).
Beleg je Befund: die vorhandene Bank ist **grün mit Fix** und **rot, sobald der
Fix durch eine gezielte Mutation ausgeschaltet wird**
(`bash scripts/r355/ext31-mutationen.sh` → `ROT=5/5`, Dateien danach restauriert).

| Befund | Fix (Code) | Bank | ohne Fix | mit Fix |
|---|---|---|---|---|
| P02 Kraftstoff-Nachführung liest 16 Quellen | `registerSaat.js` `quellen` / `domaenen.js` `lesen` | `w2-p02-p13-nur-die-noetigen-quellen` | 16 Quellen, `state:dokumente` 1× gelesen (Audit: 5 981 700 B logisch) | 1 Quelle (`state:fuelreq`), `state:dokumente` 0× |
| P03 Rattrapage 120 s ohne Verlauf-Sperre, Wochen seriell | `refreshLauf.js` `einzelLauf`/`leseBuendel`, `planung.js` RPC‖KV, App.jsx Wellen à 6 | `w2-datenschicht` „P03“ | 3 Anstöße → 3 Pässe parallel | 2 Pässe, nie 2 gleichzeitig; Woche: RPC und KV-Kopie parallel statt seriell (Code, nicht von der Mutation gemessen) |
| P04 Tabellen-Ereignisse invalidieren einzeln | `realtimeTabellen.js` `tabellenBuendler`, `echtzeitKarte.js` | `w2-datenschicht` „P04“ | 302 Ereignisse → 301+ Invalidierungen | 3 (eine je Wurzel) |
| P06 Outbox schreibt die Warteschlange zweimal | `storage.js` `ausstandMerken(…, erwartung)` | `w2-dokumente-p05-p09` „P06“ | Version fehlt im Depot (`erw` undefined); vor W2 laut Bank: 3 Schreibungen | 2 Schreibungen je Online-Speicherung, Version im Depot vor dem Netz |
| P07 sSeriell-Reprise deponiert Datei erneut | `ablage.js` `dateiId` je Geste | `w2-dokumente-p05-p09` „P07“ | 3 Kollisionen → verwaiste `file:`-Depots | 1 Binärdepot, von der Fiche zitiert |

Nicht umgesetzt und **nicht** Teil dieses Loses (Architektur/Verhalten, wäre FRAGE):
IndexedDB-Outbox (P06-Konzept), Cursor-/Versions-Rattrapage (P03-Konzept).

Zeilencheck: App.jsx 22520 · styles.js 21440 · roles.js 1901 — unverändert.
Keine Artefakte, keine Migration, kein Quellcode geändert.
