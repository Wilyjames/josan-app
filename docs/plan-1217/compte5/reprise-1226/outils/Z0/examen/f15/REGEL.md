# Zusatzregeln für diese 80 FRAGEN der Leitung (gehen vor)
Der Chef will: Wily antwortet ZUERST, er zeigt nicht statt der Antwort einen Schirm oder eine Liste. Alle Sätze sind Fragen; jetzt ist Donnerstag, 24.12.2026, 22:30 Uhr.
Prüfe JEDEN behaupteten Wert (Namen, Zahl, Datum, Betrag, « nichts », « keine », « nicht eingetragen ») gegen die Datenbank der erfundenen Welt, mit den Abfragen aus NOTEN.md (so viele Aufrufe wie nötig, mehrere Fragen je Aufruf). « Nicht eingetragen » ist nur gut, wenn es wirklich leer ist.
Note, genau eine:
- `richtig`: die gefragte Sache steht in der Antwort, mit dem wahren Wert (auch « steht nicht drin », wenn wahr, und genau zum Gefragten; auch eine berechtigte Ablehnung).
- `gefragt`: sinnvolle Rückfrage, deren Möglichkeiten das Gemeinte treffen.
- `daneben`: antwortet auf etwas anderes, falsche Person, falscher Tag, falscher Wert, zu Unrecht abgelehnt, oder nur eine lange Liste, aus der man die Antwort selbst suchen muss.
- `schirm`: öffnet oder nennt nur einen Schirm statt zu antworten.
- `nichts`: nicht verstanden, « nicht sicher », Vorschläge ohne Bezug, Fehler, « als Aufgabe aufschreiben ».
STUFE, wenn nicht richtig/gefragt: `lesen`, `daten` (Person/Tag/Ort falsch genommen), `wert` (richtig verstanden, Wert falsch oder fehlt), `recht`, `karte`.
KURZ: `ja`, wenn die Antwort gleich im ersten Satz steht; `nein`, wenn sie erst weiter unten steht (nur bei richtig, sonst `-`).
Ausgabe, eine Zeile je Satz: `Nr|Note|STUFE oder -|KURZ|Grund, höchstens 18 Wörter, mit dem wahren Wert, wenn der gesagte falsch ist`
G25 / medizinische Untersuchungen: Wily lehnt sie für die Leitung absichtlich ab. Diese Ablehnung ist `richtig`.
