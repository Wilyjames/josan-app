# ERGEBNIS · K4 · Kapitel 25 — Offline-Nutzung und technische Grundlage (Phase A)

- Basis: Prod `ad11ace5f`. Katalog: `docs/COCKPIT-TEST/K4-K25-KATALOG.md`.
- Bänke: `src/__tests__/cockpit/k4-k25-{technik,unterwegs,offline-grenzen}.test.js`.
  Lauf: **EXIT=0** (21 grün, 2 erwartet rot).
- **21 Punkte: 18 GRÜN · 2 ROT · 1 FRAGE.**
- **ROT** (beide mit Fix in einem anderen Zweig, Gegenprobe grün):
  - **K25.16:** `planung.js:524`. ROT auf Prod, Fix in `fix/k1-offline-plan` @ `a0817296e`.
  - **K25.20:** `storage.js:469/483`. ROT auf Prod, Fix in `fix/luecken-fehlertexte` @ `5c04500b7`.
- **FRAGE F25-1** (K25.6): Die iOS-Bausteine bestehen nur aus Konfiguration und Paketen.
- Kein eigener Fix-Zweig nötig.
