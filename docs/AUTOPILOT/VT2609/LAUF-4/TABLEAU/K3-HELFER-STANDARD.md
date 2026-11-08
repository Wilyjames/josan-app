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

DELTA · 30.10.2026 · K4-PRÜFER-HELFER 6523785087 (ROT, Bank-Lücke am Kern).
- Bank `helfer-standard-meldung-10-pforten.test.js`: Planungs-Pforte, Lohn-Dokumentsperre (Rückfallpfad), `alleNamenAufloesen`. Mutation je Stelle → rot (3/4), Zweig → grün (4/4).
- FÜR DEN INHABER: Der Standard-Seed `PRUEFUNGSSCHEIN_TYPEN_STANDARD` (`verwaltung/repository.js:474`) legt « Prüfungsschein 200 HELFER » mit Voraussetzung [200, 225] an. Folge der Helfer-Lesart für MA OHNE Funktion:
  - `dokumentRegel = nur_abgelaufen` (Standard): gesperrt nur, wer einen ABGELAUFENEN 200-Schein hat;
  - `dokumentRegel = auch_fehlend`: gesperrt JEDER MA ohne Funktion und ohne gültigen 200-Schein (Plan und Lohn-Freigabe).
  - Vorher in Prod lesen: die `dokumentRegel` und `funktion-zaehlen --nur-lesen-prod`. Lohnbetrag unverändert (Satz und Zusatz hängen an der Funktion der Schicht).
- Offen, Entscheid des Inhabers: Namensvorschlag/Funktionsliste zeigen « noch nicht eingeordnet », die Pforte prüft als Helfer. Server-Trigger `mitarbeiter_planbar_setzen` ohne Helfer-Lesart = Folgeauftrag (Migration).
