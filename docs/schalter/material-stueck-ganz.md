# Runbook · Schalter `material_stueck_ganz` (P004-01, Migration 20261111307000)

> Correctifs G3, 11.11.2026. **Dieses Dokument schaltet nichts.** Umlegen darf nur der Deploy-Agent, mit OK des Inhabers.

## Was der Schalter tut

Die enge Tür `material_rueckgabe_einreichen` weist eine **nicht ganze Menge** für einen Artikel der Einheit **Stück**
(leer, `Stk`, `Stück`, `Stueck`, `St`) mit `22023` « Stückzahl muss eine ganze Zahl sein » ab. Eine Länge (`m`, `Meter`, `lfm` …)
behält ihre Dezimalen. Bestehende Rückgaben und Bewegungen werden nicht angefasst.

| Wert in `app_config.read_from["material_stueck_ganz"]` | Wirkung |
|---|---|
| fehlt (Standard) | **AUS** — die Tür verhält sich genau wie vor der Migration |
| `"an"` (genau so) | **AN** |
| jeder andere Wert (`"ein"`, `true`, `"AN"` …) | **AUS** |

Der Client weist die halbe Stückzahl schon selbst ab (`src/modules/material/repository.js`, `rueckgabeEinreichen`) — auch bei AUS.
Der Schalter schließt nur den Weg an einem alten Client vorbei.

## Reihenfolge

1. Code ausliefern (läuft vor und nach der Migration gleich).
2. Migration `20261111307000` anwenden (Staging, dann Prod). Schalter bleibt AUS : keine Verhaltensänderung.
3. Prüfen : `select prosrc like '%material_stueck_ganz%' from pg_proc where proname = 'material_rueckgabe_einreichen';` → `t`.
4. Umlegen :
   `update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material_stueck_ganz":"an"}'::jsonb where key = 'read_from';`
5. Zurück (sofort wirksam, kein Deployment) :
   `update public.app_config set value = value - 'material_stueck_ganz' where key = 'read_from';`

## Risiko, Sperre, Nachweis

- Risiko : gering. Eine Funktion wird neu definiert, wortgleich zur Fassung `20261031151300` plus eine Wache hinter dem Schalter.
- Sperre : `create or replace function` — kurz, keine Tabellensperre.
- Nachweis : `src/__tests__/corr-g3-divers-1111/p004-01-stueck-ganz-pglite.test.js` (AUS : wie vorher ; AN : 5,5 Stück abgelehnt, 5 Stück und 5,5 Meter angenommen).
