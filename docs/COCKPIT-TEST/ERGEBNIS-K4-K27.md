# ERGEBNIS K4 · Kapitel 27 „Interne Bewertung und Stellungnahmen“ (Phase A)

Basis `ad11ace5f` · Zweig `test/cockpit-k4-k27` · Katalog `docs/COCKPIT-TEST/K4-K27-KATALOG.md`

| Punkte | GRÜN | ROT | FRAGE |
|---|---|---|---|
| 22 | 17 | 1 | 4 |

- **ROT K27.4r:** Der Schichtausfall bucht fest −5 als „manuell“, nicht einstellbar und nicht abschaltbar (`src/modules/durchfuehrung/repository.js:425-433`). Aufwand S–M (~2 h); welche Gründe zählen, hängt an F2.
- **FRAGE F1:** „automatisch berücksichtigt“ vs. Knopf.
- **FRAGE F2:** Krankheit, Storno, Ersatz senken die Note.
- **FRAGE F3:** Bewertungsmaßstab in der MA-Sicht.
- **FRAGE F4:** Korrekturrecht nur im Client (Lohn schreibt ganz).

Bänke (Exit-Code nackt): `k4-k27-bewertung-logik` EXIT=0 (15 grün, 1 `it.fails`), `k4-k27-bewertung-pglite` EXIT=0 (8 grün).
