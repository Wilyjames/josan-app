# Schalter `read_from["leerstand:eine_regel"]` — Statistik-Hälfte (C2a)

ST-14 (Vorschlag g4a), train 42. Korridor C2a, Zweig `m5/t42-leerstand-c2a-1114`.
Gemeinsame Fiche : `docs/schalter/leerstand-eine-regel.md` (Übersicht-Hälfte, M1.ba-18).
Diese Datei ist nur der Abschnitt der Statistik-Hälfte ; sie liegt getrennt, damit die zwei
Zweige sich nicht an derselben Datei reiben. Keine Migration.
Bank : `src/__tests__/t42-c2a/st14-leerstand-statistik.test.js`.

## Was sich ändert (`sammler.kostenAusUnterkunft`, nur Haus ohne Zuordnung und ohne Belegung)

| Feld | AUS (Standard) | `"an"` |
|---|---|---|
| `id` | `unterkunft:<id>:<monat>` | **gleich** — eine getroffene Kosten-Zuordnung behält ihre Wirkung |
| `bezeichnung` | `Unterkunft <Haus> · <Monat>` | `Leerstand <Haus> · <Monat>` |
| `betrag` | ganze Miete | `teilung.leerstand.betrag` (hier = ganze Miete, Anteil 1) |
| `baustelle` | Heimat-Baustelle der Karteikarte | `null` |
| `leerstand`, `wirkung` | — | `true`, `"nicht_umlegen"` |
| `heimatBaustelle` | — | die Heimat-Baustelle, nur genannt |
| `leerstandLautUebersicht` | `anteil === 1` | — (kein Unterschied mehr zu nennen) |

Häuser mit Zuordnung oder mit Belegung : unverändert in beiden Stellungen.

Leser : `leerstandEineRegelAn()` in `statistik/sammler.js` (`schalterAn`, `=== "an"`), Fehler → AUS.
Umlegen und Zurück : wie in der gemeinsamen Fiche, ERST wenn beide Hälften gelegt sind.
