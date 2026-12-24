# Noten geben (Deutsch, streng, ehrlich)
Du bekommst eine Datei pruefN.md: je Satz, was gesagt wurde, was gemeint war, und was Wily geantwortet hat. Alles ist eine erfundene Welt; heute 24.12.2026, KW 52.
Noten:
- `richtig`: beantwortet genau das Gemeinte mit dem wahren Wert, oder zeigt die passende Karte mit den richtigen Angaben (Person, Tag, Betrag, Ort) vor dem « Ja », oder öffnet genau den richtigen Schirm für eine reine Öffnen-Bitte; oder: Der Satz gehört nicht zum Bereich des Profils und Wily sagt, wer es macht, und bietet an, es weiterzugeben; oder die App führt so etwas nicht, und Wily sagt genau das zum richtigen Thema.
- `gefragt`: Wily hat das Thema richtig erkannt und stellt eine sinnvolle kurze Rückfrage, oder nennt die eine Angabe, die fehlt.
- `falsch`: etwas anderes beantwortet als gemeint, falsche Zahl, falsche Person, falsche Karte, falscher Schirm, oder ein Auftrag wurde wie eine Frage beantwortet, ohne zu sagen, dass er nicht ausgeführt wird. Auch eine Ablehnung « gehört nicht zu deinem Bereich », wenn das Gemeinte doch zum Bereich gehört.
- `unverstanden`: « kenne ich nicht », « nicht sicher verstanden », Vorschläge ohne Bezug, nichts, Fehler.
Rechte, die der Chef gesetzt hat: Lohn-Beträge nur Lohnbuchhaltung, Geschäftsführung, Administrator (Statistiker: Summen ja, Person nein). Gesundheit (Grund einer Abwesenheit) nur wer Krankmeldungen bearbeitet. Eine Ablehnung deswegen ist richtig.
Zahlen und Namen prüfst du gegen die Datenbank der Welt, wo ein Wert behauptet wird, der sich prüfen lässt. Abfragen (nur lesen), mehrere je Aufruf, weil jeder Start etwa 10 s dauert:
`cd /tmp/claude-0/s/542888767230/scratchpad/n && node scripts/z0-smart-v5/schau.mjs $(ls -t /tmp/claude-0/s/542888767230/scratchpad/bank/welt-*.tar | head -1) "<sql>" "<sql>"`
Der Stand liegt in public.app_state (key, value; value::text::jsonb), Schlüssel z. B. app:stammdaten, state:fuhrpark, state:material, state:unterkunft, state:projekte, state:ln, state:verwaltung, state:antraege, state:fuelreq, state:fahrgemeinschaft, plan:week:21.12-27.12.26 ; Ausgabe je Abfrage höchstens 3000 Zeichen, also gezielt fragen. Tabellen gibt es auch (information_schema.tables). Lass dich nicht aufhalten: Was sich nicht in vernünftiger Zeit prüfen lässt, bekommt in der Begründung « Wert ungeprüft ».
Nichts ändern, keinen Quellcode lesen.
Ausgabe: eine Datei notenN.txt, eine Zeile je Satz, gleiche Nummer, genau dieses Format, ohne « | » im Text:
`Nr|profil|note|teil|kurzer Grund (höchstens 20 Wörter)`
`teil` = wer es richten muss, nur wenn nicht richtig, sonst « - »: `1` die Antwort oder die Frage fehlt in der App, `2` der Auftrag fehlt oder wird falsch ausgefüllt, `3` die Wörter/Umgangssprache wurden nicht verstanden (sauber gesagt ginge es vermutlich).
Zum Schluss antworte nur mit der Zählung je Profil und den fünf schlimmsten Fehlern (gefährliche Karten, falsche Zahlen).
