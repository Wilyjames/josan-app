# Schalter `read_from["stamm:rechte_zu"]` — die drei Rechte-Matrizen der Stammdaten bleiben zu, bis man sie öffnet

A.u-app3, Wagen b (a/u-app3-b-1111), 11.11.2026. Keine Migration, kein Edge, nur Client (`src/legacy/App.jsx`, Stammdaten).
Faute : PR-gf-l-04 (M2.p-gf-l) — Verwaltung & System › Stammdaten montierte bei JEDEM Öffnen durch den Administrator
« Schreibrechte », « Alle Rechte » und « Module je Profil » (≈ 6 500 Knoten, ≈ 1 500 Felder) und las `rechte_katalog` zweimal.
Verdict A (bus A.chef-train …sygn) : ja, hinter einem Schalter AUS.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : die drei Abschnitte sind offen und montiert ; RechteMatrix und ModuleJeProfil lesen `rechte_katalog` je einmal. |
| `"an"` | die drei Abschnitte zeigen nur ihren Kopf und « Rechte anzeigen » ; ein Klick öffnet alle drei. `rechte_katalog` wird dann EINMAL gelesen (alle Spalten), beide Matrizen teilen die Antwort. |

Die Einmal-Lesung steckt in `src/lib/rechteKatalogEinmal.js` (`rechteKatalogEinmal(supabase)`), App.jsx ruft sie nur auf.

Kein Recht ändert sich : wer die Abschnitte sah (`darfRechteAendern`, `rechte.write`), sieht sie weiter, einen Klick später.

## Bänke
- `src/__tests__/u-app3-1111/gf-l-04-schalter.test.js` (Harness `gf-l-lib.mjs` von M2.p-gf-l, Admin) :
  AUS = Matrizen bei Ankunft montiert, kein Knopf (Verhalten vorher) ; AN = ≤ 1 000 Knoten und 0 Lesung bei Ankunft, nach dem Klick Matrizen da und genau 1 Lesung.
- `scripts/profils-1111/gf-l-04-stamm-rechte-matrix.rouge.mjs` (M2) misst AUS : bleibt ROT, solange der Schalter aus ist — so gewollt.

## Umlegen (zuerst Staging, dann Prod)

```sql
update public.app_config set value = value || '{"stamm:rechte_zu":"an"}'::jsonb where key = 'read_from';
```

Der Client liest `read_from` alle 5 Minuten neu ; kein Deploy nötig.

## Zurück

```sql
update public.app_config set value = value - 'stamm:rechte_zu' where key = 'read_from';
```
