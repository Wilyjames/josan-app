# Schalter `read_from["ln:menage"]` — Ménage der automatisch erzeugten, nie benutzten Dokumente

Hotfix LN-Zeitraum, 11.11.2026. Ohne Migration. Bänke: `kommando-menage-zuordnung.test.js` (③, ③b).

## Inventar (nur lesen)

`node scripts/ln-menage-inventar.mjs --dokumente <export state:dokumente.json> [--verlauf …] [--tankbeleg …] [--rechnung …] [--ln …] [--ids]`
zählt die vom Wochenplan ohne Geste erzeugten LN/Checklisten, die nie benutzt wurden (nicht ausgefüllt, nicht unterschrieben, nicht versandt, keine Entscheidung, keine Zuordnung Tankbeleg/LN/Rechnung): Anzahl, Bytes, IDs. Schreibt nichts, kein Netz.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | `menageArchivieren` (lib/dokument/menage.js) tut nichts. |
| `"an"` | `menageArchivieren` **archiviert** (Porte `archivieren`, Zustand „archiviert“, Grund im Verlauf) — nur mit `bestaetigt === true` und nur IDs, die im Moment des Klicks noch unbenutzt sind. **Nie löschen, nie SQL-DELETE.** |

Noch ruft kein Bildschirm `menageArchivieren` auf: A entscheidet, ob und für wen.

## Umlegen / zurück

```sql
update public.app_config set value = jsonb_set(coalesce(value,'{}'::jsonb), '{ln:menage}', '"an"') where key = 'read_from';
update public.app_config set value = value - 'ln:menage' where key = 'read_from';
```
