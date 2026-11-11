# Schalter `read_from["stamm:faul"]` — die unteren Blöcke der Stammdaten werden gesetzt, wenn die Seite sie erreicht

M3.perf-stamm, m3/perf-stamm-1111, 11.11.2026. Keine Migration, kein Edge, nur Client
(`src/modules/stammdaten/StammFaulBlock.jsx` + vier ersetzte Zeilen in `src/legacy/App.jsx`, FAUTE an A).

Gemessen (boot-bank, CPU×4, RTT 250 ms) : beim Öffnen von Stammdaten lagen diese Blöcke ≥ 3 700 px unter dem
sichtbaren Bereich und zogen trotzdem ihre Lesungen und Knoten in den ersten Rendervorgang :

| Block | Profil | was beim Öffnen gelesen wurde |
|---|---|---|
| Verlauf — wer hat was getan (eigene Domänen) | Büro | `verlauf_seite`, `state:eventlog_archiv_stand`, Chunk VerlaufView (9 KB gz) |
| Abweichungen alte Matrix ↔ „Stundenlöhne“ | GF | `state:lohnkonditionen` |
| Mitarbeiter nach Funktion einordnen | beide | Chunk FunktionsListe, ≈ 320 Knoten |
| Baustellen-Adressen | beide | ≈ 100 Knoten |

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie bisher : alles wird beim Öffnen gesetzt und gelesen. |
| `"an"` | die vier Blöcke zeigen bis 600 px vor dem Erreichen einen Platzhalter ihrer Höhe ; Abschnittstitel, Sprungleiste und Anker bleiben ; Druck setzt alles. |

Kein Recht ändert sich, kein Inhalt verschwindet : wer den Block sah, sieht ihn beim Hinscrollen.
Unabhängig vom Schalter (keine sichtbare Änderung beim Öffnen) : `state:fuelreq` wird nur noch beim Öffnen des
Tiroirs 🔗 gelesen (VerbundenTiroir.jsx), und die Lesungen des Büro-Personal starten zu Beginn des Renderns (stammVorladen.js).

## Bänke
- `src/modules/stammdaten/__tests__/perf-stamm-1111/stamm-oeffnen-browser.test.js` (Chromium + PGlite, Büro und GF) : AUS = wie vorher ;
  EIN = 0 Lesung von verlauf/eventlog_archiv_stand (Büro) und lohnkonditionen (GF) beim Öffnen, je 1 beim Hinscrollen.
- `src/modules/stammdaten/__tests__/perf-stamm-1111/module.test.js`.

## Umlegen (zuerst Staging, dann Prod)

```sql
update public.app_config set value = value || '{"stamm:faul":"an"}'::jsonb where key = 'read_from';
```

## Zurück

```sql
update public.app_config set value = value - 'stamm:faul' where key = 'read_from';
```
