# `lohn:konstat_monat_1226` — Bestätigte Schichten ohne Feststellung im Lohn-Monat nennen und feststellen

**Lieferstand : AUS** (JUMEAU-2, 26.12.2026). Nur der Browser liest sie ; keine Migration, kein Recht, keine Lohnregel geändert.

- **AUS** : wie bisher eine Zahl (« … Schichten ohne Durchführungs-Konstat »), ohne Knopf.
- **AN** : der Prüfassistent nennt Schichten und Stunden, nach Wochen und mit Namen. « Alle … als durchgeführt feststellen » oder je Woche, immer erst nach einem Ja, das die Personen nennt ; danach « Rückgängig ».
- Der Lohn-Monat geht mit dem ältesten vergangenen, nicht abgeschlossenen Monat auf, in dem noch etwas festzustellen ist ; die anderen offenen Monate stehen als Knopf darunter.
- Vergangene Schichten im Plan **ohne Zusage** stehen getrennt, mit Namen je Woche (vorher nur eine Zahl) : « Zusage nachtragen » mit Grund, danach « Rückgängig » ; liegt die Zusage nur auf dem alten Platz, « Übernehmen » (`planung:zusage_folgt_1226`). Wer Zusagen nicht nachtragen darf, sieht Namen und Weg.
- Gemeldete Ist-Zeiten, die auf Freigabe warten, stehen darunter mit « Freigeben » (einzeln oder alle, nach Ja, mit « Rückgängig ») ; dieselbe Tür wie die Zeiterfassung.

**Bleibt liegen und wird genannt** : wer laut Antrag abwesend war, wer abgesagt hat (`durchfuehrung:absage_bleibt_1226`), was in einem abgeschlossenen Monat liegt.
**Profile** : wer die Durchführung feststellen darf ; die anderen sehen die Zahl und die Wochen. **Zurück** : `aus`.
**Prüfung** : `src/modules/lohn/__tests__/jumeau2-konstat-monat-1226.test.jsx`.
