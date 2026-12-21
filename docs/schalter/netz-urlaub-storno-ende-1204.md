# `netz:urlaub_storno_ende_1204` — Schalter `netz:urlaub_storno_ende_1204` (Edge) — B05: storniert beendet den Urlaubsantrag

04.12.2026, M10, Los T2. **Keine Migration.** Standard **AUS**.

## Warum
B05 (`glocke:urlaub_storniert` → beendet `urlaub_antrag`) schloss fast nie: das Objekt der Glocke ist
`urlaub-storno:<id>`, der Ablauf wurde aber unter `antrag:<id>` geöffnet (Schlüssel `antrag_<id>`). Der Kern beendet nur einen
Ablauf, der **für dieses Objekt** läuft — die Schlüssel passten nicht.

## Was der Schalter tut
- **AUS**: `netzLauf` wie gestern (kein Bezug), B05 schlägt nur vor, wenn das Objekt zufällig gleich ist.
- **AN**: `urlaubStornoBezug("urlaub-storno:<id>") = "antrag:<id>"` — eine **ausdrückliche** Zuordnung im reinen Code
  (`netzLauf.js`). Läuft `urlaub_antrag` für `antrag:<id>`, entsteht der Vorschlag „Ablauf beenden“ (B05), **Stufe ≤ 1**.
  „Annehmen“ einer Beendigung ist nur die Entscheidung; das Dossier wird nicht angefasst. Kein Lauf für diesen Antrag = nichts.
- Paie: `urlaub_antrag` ist paie (`netz_motor_schutz`) — nie automatisch. In D1 steht B05 auf Stufe 0 (nur zeigen): erst Stufe 1
  der Leitung schreibt Vorschläge.

## Einschalten (M3)
1. Edge `netz-vorschlaege` neu verteilen (`LAUF_VERSION` 2026-12-04.1).
2. `update public.app_config set value = value || '{"netz:urlaub_storno_ende_1204": "an"}'::jsonb where key = 'read_from';`
3. Leitung: B05 auf Stufe 1.

## Rücksprung
`value - 'netz:urlaub_storno_ende_1204'`: sofort AUS. Keine Inverse nötig.

## Bank
`netz-t2-starter-1204.test.js` (③ B05) und `netz-t2-starter-1204-pglite.test.js` (③: AUS nichts, AN `beenden` B05 Stufe 1;
anderer Antrag: nichts).
