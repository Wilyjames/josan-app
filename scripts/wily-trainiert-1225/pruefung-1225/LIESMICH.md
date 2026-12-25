# Der Schnitt 4 von 5 / 1 von 5 (S5, 25.12.2026)
- `saetze.tsv` : dazu 8 042 Sätze aus Serie 2 (Quelle `s5b`) und 3 121 Fragen (Quelle `s5f`), je vier von fünf. Fünf neue Klassen in `klassen.json`.
- Hier liegt das Fünftel, das nie gelernt werden darf : `fragen` (735, mit Lösung), `serie2` (1 994), `serie1` (2 027). Schnitt : md5(id + Satz) modulo 5 = 0.
- `gewichte1225.js` auf diesem Zweig : damit geübt, ohne Lehrer.

| Das Modell allein, nie gelernte Sätze | vorher zuerst / unter drei | mit dem Schnitt |
|---|---|---|
| Fragen | 57,2 / 73,4 | 61,4 / 78,1 |
| Serie 2 | 75,1 / 89,4 | 77,8 / 91,4 |
| Serie 1 | 73,7 / 89,1 | 80,8 / 92,9 |

Die Zahlen der Tabelle zählen noch 34 Sätze mit, die auch in `saetze.tsv` standen ; hier sind sie heraus.
