# D01 · FK ohne Index und mehrfach PERMISSIVE Policies: nur was messbar Gewinn bringt

Zweig `perf/d01-fk-index`, Basis `ad11ace5f`, Ziel r365. Auftrag: #20 6517875601 Punkt 3 (b), Neustart 6523956998 §3.
Migration `20261031120500_d01_fk_index_planschreiben.sql` aus dem K3-Block 120500–120599.

## Ausgangslage (Staging, nur lesend)

Messung des Deploy 6523842960 @ `ad11ace5f`: 297 FK ohne Index, 40 EXPLAIN-Pläne, 6 mehrfach PERMISSIVE Policies.
Die rekonstruierte Fixture zeigt dieselben Zahlen (297 / 6, `scripts/ext33-messung-m04-d01.mjs pglite`).

## Auswahl: Welche FK lösen überhaupt eine RI-Prüfung aus?

Eine FK kostet nur dann, wenn ihr **Parent** gelöscht wird oder seinen Schlüssel ändert. Dann sucht Postgres je Parent-Zeile
`select 1 from kind where col = $1`. Ohne Index ist das ein Seq Scan des Kindes je gelöschter Zeile.

- **187 von 297** zeigen auf `profiles` (Audit-Spalten `erstellt_von`, `entschieden_von` …). Ein Profil wird nicht gelöscht, also keine RI-Prüfung und kein Gewinn. **Nicht umgesetzt.**
- `mitarbeiter` (19), `baustellen` (15), `dateien` (25) und `fahrzeuge` (5): Stammdaten, die im Alltag nicht gelöscht werden. **Nicht umgesetzt.**
- **Umgesetzt (16 FK):** die Kinder von `schichten` (12), `schicht_zeilen` (1) und `zuweisungen` (3). Diese Parents löschen `plan_woche_schreiben` (`20261022130000`, Tage und Kästen außerhalb der Woche, Zeilen über dem Ende) und `backfill_woche_*` (`20261030400000`, `20261031099400`) bei jeder Wochenspeicherung.

Die Indizes sind partiell (`where col is not null`). Die RI-Suche (`col = $1`, striktes Operator-Prädikat) nutzt sie, und Zeilen ohne Parent liegen nicht im Index.

## Messung lokal (PGlite, rekonstruiert, ERFUNDENE Daten)

`node scripts/d01/fk-index-messung.mjs --n <N>`: 2000 Parents je Tabelle, N erfundene Zeilen je Kind. Gemessen werden die EXPLAIN-Pläne der 16 RI-Suchen (ohne ANALYZE), die Zeit für `delete` von 200 Parents (Transaktion zurückgerollt) und die Schreibkosten (INSERT von N Zeilen in `ist_zeiten`).

| N je Kind | | Seq Scans (von 16) | Σ Kosten RI-Pläne | delete 200 `schichten` | delete 200 `schicht_zeilen` | delete 200 `zuweisungen` | INSERT N `ist_zeiten` |
|---|---|---|---|---|---|---|---|
| 100 | vorher | 16 | 121 | 121 ms | 38 ms | 123 ms | 10 ms |
| 100 | nachher | 15 | 77 | 127 ms | 26 ms | 64 ms | 11 ms |
| 1 000 | vorher | 16 | 696 | 471 ms | 66 ms | 207 ms | 34 ms |
| 1 000 | nachher | **0** | 133 | **82 ms** | 22 ms | 47 ms | 102 ms |
| 5 000 | vorher | 16 | — | 2026 ms | 256 ms | 642 ms | 231 ms |
| 5 000 | nachher | **0** | — | **113 ms** | 24 ms | 61 ms | 291 ms |
| 20 000 | vorher | 16 | 12 917 | 7624 ms | 906 ms | 2666 ms | 784 ms |
| 20 000 | nachher | **0** | 694 | **166 ms** | 58 ms | 75 ms | 948 ms |

Lesart:
- Bei 100 Zeilen je Kind bleibt der Planer beim Seq Scan, und die Löschzeit ist gleich: kein Gewinn, aber auch kein Schaden.
- Ab 1000 Zeilen kippt der Plan auf Bitmap Index Scan. `delete` von 200 `schichten` wird 5,7× schneller (bei 20 000 Zeilen 46×).
- Der Schreibpreis ist ein INSERT, das bei großen Mengen um etwa 20–30 % teurer wird (5000: 231 → 291 ms). Bei 1000 Zeilen steigt es von 34 auf 102 ms; in absoluten Zahlen ist das klein, denn eine Woche schreibt Dutzende, keine Tausende Zeilen.

## Mehrfach PERMISSIVE Policies (6): nicht umgesetzt

Postgres verknüpft mehrere PERMISSIVE Policies derselben Tabelle, desselben Befehls und derselben Rolle zu **einem** `OR`-Filter.
EXPLAIN (PGlite, 5000 erfundene `tankbelege`, als `authenticated`):

```
Seq Scan on tankbelege
  Filter: ((InitPlan 1).col1 OR ist_eigene_kraftstoff_transaktion(transaktion_id) OR (InitPlan 2).col1)
```

Eine zusammengelegte Policy ergäbe denselben Plan, also keinen messbaren Gewinn. Sie wäre aber eine Policy-Änderung, und Policies werden nicht angefasst (Rechte-Regel des Inhabers, #20 6491613069). **Keine Änderung.**

## Bank und Wachen

- `src/__tests__/ext33/d01-fk-index-pglite.test.js`: ohne Migration (`EXT33_D01_OHNE=1`) 17 rot, mit Migration 18/18.
- `node scripts/db-manifest.mjs vergleich`: mit Migration ohne Manifest-Eintrag 1 (16 Abweichungen `index:*_d01_idx`); mit `ausstehend.20261031120500`, maschinell aus der Vergleichsausgabe erzeugt, 0.

## Offen

Die Staging-Volumen der 16 Kinder (`d01.kandidaten[].zeilen_geschaetzt`) sind beim Deploy angefragt (#20 6524166277). Liegt ein Kind auf Staging deutlich unter 1000 Zeilen, bringt sein Index heute nichts, schadet aber auch nicht (Tabelle oben, N = 100). Ist es so, folgt ein DELTA mit der Zahl.
