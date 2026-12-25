# Wendungen für Personal, Verwaltung, Dokumente, Nachweise, Schulung, QM, Audit, Dossier, Kette (K7, 25.12.2026)

- `personal.txt`, `nachweise.txt`, `qm.txt`, `akten.txt` : `## Auftrag[|Auftrag] Profil`, darunter je Zeile ein Satz. « ? » davor : es fehlt etwas, dann ist eine Frage richtig.
- Leser : `src/modules/assistent/voll1224/auftragAmt1225.js`. Prüfung : `src/__tests__/wily-1224/auftrag-amt-1225.test.js` (rot, sobald ein Satz seine Karte verliert).
- Regeln : eine genaue Karte wird nie ersetzt (Ausnahmen einzeln in `TAUSCH`), eine Frage ersetzt nie eine Karte, gesagte Personen und Orte gehen nicht verloren. Gesundheit liest er nie, die G25 trägt Wily nicht ein.
- Leser und Sätze hat dieselbe Hand geschrieben : 100 % hier heißt nicht 100 % bei fremden Sätzen. Dafür prüft Z0 blind.
