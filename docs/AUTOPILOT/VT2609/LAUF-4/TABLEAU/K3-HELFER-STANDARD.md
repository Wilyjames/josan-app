# K3-HELFER-STANDARD — Meldung des Inhabers Nr. 10 (#20 6521791142)

« Standardmäßig haben alle Mitarbeiter die Funktion Helfer. »

RENDU · 30.10.2026 · Zweig `feat/funktion-helfer-standard` (Basis `ad11ace5f`, für r363.2/r364).
- Heute: eine neue Fiche (Stammdaten « + Mitarbeiter », Dispo-Import `fichenPlanen` / `alleNamenAufloesen`) entsteht OHNE `funktionen`; kein Pflichtfeld, kein Standard.
- Neu: diese drei Stellen legen `funktionen: ["200 HELFER"]` an (`standardFunktion()`, Code 200 trägt den Standard). Änderbar wie bisher.
- Pforten/Rechnung lesen eine leere Liste als Helfer (`mitStandardFunktion`): Planungs-Pforte (Zelle ohne Funktion), Lohn-Dokumentsperre, Datencenter-Deckung.
- Daten bleiben: `funktionenVon` unverändert, `normSd` schreibt nichts um; die Funktionsliste zählt « nicht eingeordnet » weiter (Wortlaut 259); die Ableitung in `verwaltung/repository.js` (schreibt Dokumente) liest keinen vermuteten Helfer.
- Zählung nur lesend: `scripts/schalter/funktion-zaehlen.mjs` (Zahlen je Code + ohne Funktion, keine Namen; Prod nur mit `--nur-lesen-prod`, sonst EXIT 2).
- Zuschläge (Nacht/Sonntag/Feiertag) hängen an der Zeit, nicht an der Funktion; der Funktionszusatz hängt an der Funktion der SCHICHT. Eine Schicht ohne Funktion bleibt im Nachweis ohne Code (offen für den Inhaber).
- Bank `src/modules/verwaltung/__tests__/helfer-standard-meldung-10.test.js`: vorher 5 rot / 4 grün, nachher 9/9.
