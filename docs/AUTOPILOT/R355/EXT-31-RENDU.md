# EXT-31 · 3.5.5 · Audit 26.10 — Kraftstoff / Rattrapage / Invalidierung / Outbox

Basis `8b5fefa15` + Merge `8ab8a9bd2` (fix/r354-master-lesen). Quelle der Befunde:
`ext/audit-abgleich` @ `c4baaf673`, `BEFUNDE-39.txt`. Die Datei trägt außer A01
keine IDs; P02…P07 sind nach der Reihenfolge der Perf-Befunde zugeordnet und
durch die `W2 Pxx`-Marken im Code bestätigt.

## Ergebnis

Korrektur 28.10 (nach Hinweis des Leitstands / Tabelle EXT-29): Der erste Stand „nichts offen“
war zu stark. P02, P03 und P07 sind erledigt (W2). **P04 war teilweise**: Ein unbekannter Schlüssel
lieferte weiter `alle: true` (gedrosselt) und ist jetzt gebaut, siehe unten. **P06 ist teilweise**:
Eine Schreibung je Eingabe ist umgesetzt; IndexedDB fehlt noch → FRAGE.

W2-Teil (26.10.2026):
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

## P04-Rest, gebaut (Entscheid Koordinator #38, 19:49Z)

`src/lib/echtzeitAbgleich.js` `invalidierungFuer`: Ein unbekannter Echtzeit-Schlüssel invalidiert nur die
Leser seiner Familie (die ersten zwei Segmente, z. B. `state:eventlog_neu` → `state:eventlog`; handgeschriebene
Ziele vor der generierten Karte). Ohne Familie invalidiert er nichts. Er wird einmal geloggt (`console.info`,
`unbekannteSchluessel()`). `tout` (120-s-Netz, Rückkehr in den Vordergrund) liest weiterhin alles.
App.jsx bleibt unverändert; der Zweig `aufgeschoben` wird nicht mehr ausgelöst.

Bank `src/__tests__/r355/ext31-p04-unbekannt-nur-domaene.test.js` mit echtem QueryClient und einer Query je Wurzel:
- vorher: 3/3 rot, unbekannter Schlüssel → **45 von 45** Queries invalidiert;
- nachher: 3/3 grün, **1** (Familie) bzw. **0** (keine Familie).

Vier alte Zusicherungen „unbekannt → alles“ sind datiert und mit dem Entscheid begründet
(w2-datenschicht, perf-wp3, cpu-2210 ⑦, wortlaut-531).

## P06-Rest: IndexedDB-Outbox → FRAGE auf dem PR (nicht gebaut)

Der Cursor-/Versions-Rattrapage (P03-Konzept) ist nicht Teil dieses Loses.

Zeilencheck: App.jsx 22520 · styles.js 21440 · roles.js 1901 — unverändert.
Keine Artefakte, keine Migration, kein Quellcode geändert.
