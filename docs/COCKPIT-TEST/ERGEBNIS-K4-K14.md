# ERGEBNIS K4 · K14 Fahrgemeinschaften und Wegeplanung (Phase A)
- Punkte: 16 · GRÜN 14 · ROT 2 · FRAGE 0
- ROT K14.9b: Eine manuelle Fahrt nimmt mehr Plätze an, als das Fahrzeug Sitze hat (`modules/fahrgemeinschaft/repository.js:142`). Aufwand S.
- ROT K14.9c: Die Plätze lassen sich unter die Zahl der Mitfahrer senken (`repository.js:193`). ROT auf Prod, Fix in `fix/k3-fg-ma` @ 3ab809ed8.
- Bank: `src/__tests__/cockpit/k4-k14-fahrgemeinschaften-und-wegeplanung.test.js`, EXIT 0 (14 grün, 2 `it.fails`).
