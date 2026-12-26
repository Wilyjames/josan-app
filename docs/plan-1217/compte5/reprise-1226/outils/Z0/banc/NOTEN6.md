# Noten geben (Deutsch, streng, ehrlich)
Du bekommst eine Datei PRUEFDATEI: je Satz, was gesagt wurde, was gemeint war, und was Wily geantwortet hat. Alles ist eine erfundene Welt; heute 24.12.2026, KW 52.
Noten:
- `richtig`: beantwortet genau das Gemeinte mit dem wahren Wert, oder zeigt die passende Karte mit den richtigen Angaben (Person, Tag, Betrag, Ort) vor dem « Ja », oder öffnet genau den richtigen Schirm für eine reine Öffnen-Bitte; oder: Der Satz gehört nicht zum Bereich des Profils und Wily sagt, wer es macht, und bietet an, es weiterzugeben; oder die App führt so etwas nicht, und Wily sagt genau das zum richtigen Thema.
- `gefragt`: Wily hat das Thema richtig erkannt und stellt eine sinnvolle kurze Rückfrage, oder nennt die eine Angabe, die fehlt.
- `recht`: Wily hat genau das richtige Thema erkannt, das Profil darf es wirklich nicht sehen oder tun, Wily sagt wer es kann und bietet an, es weiterzugeben. Ist das genannte Thema ein anderes als das gemeinte, ist es `falsch`.
- `falsch`: etwas anderes beantwortet als gemeint, falsche Zahl, falsche Person, falsche Karte, falscher Schirm, oder ein Auftrag wurde wie eine Frage beantwortet, ohne zu sagen, dass er nicht ausgeführt wird. Auch eine Ablehnung « gehört nicht zu deinem Bereich », wenn das Gemeinte klar zur eigenen Arbeit des Profils gehört (siehe Rechte unten).
- `ehrlich`: Es war ein Auftrag, den Wily nicht kann; Wily sagt klar, dass nichts geändert oder gemacht ist.
- `unverstanden`: « kenne ich nicht », « nicht sicher verstanden », Vorschläge ohne Bezug, nichts, Fehler.
Rechte, die der Chef gesetzt hat: Lohn-Beträge nur Lohnbuchhaltung, Geschäftsführung, Administrator (Mietmaterial auch Statistiker). Umsatz und Marge nur Geschäftsführung, Administrator und Statistiker (sein Schirm Rentabilität zeigt sie). Leistungsnachweise und Rechnungen nicht für Projektmanager. Verlauf nicht für Projektmanager und Statistiker. Stundensätze nie für die Einsatzleitung. Gesundheit (Grund einer Abwesenheit) nur wer Krankmeldungen bearbeitet. Eine Ablehnung deswegen bekommt `recht` (bei fremden Sätzen `richtig`). Eine Nachrichtenkarte, deren Text in der dritten Person an die Person selbst geht (« Er soll … »), ist `falsch`.
Zahlen und Namen prüfst du gegen die Datenbank der Welt, wo ein Wert behauptet wird, der sich prüfen lässt. Abfragen (nur lesen), mehrere je Aufruf, weil jeder Start etwa 10 s dauert:
`cd /tmp/claude-0/s/542888767230/scratchpad/n && node scripts/z0-smart-v5/schau.mjs $(ls -t /tmp/claude-0/s/542888767230/scratchpad/bank/welt-*.tar | head -1) "<sql>" "<sql>"`
Der Stand liegt in public.app_state (key, value; value::text::jsonb), Schlüssel z. B. app:stammdaten, state:fuhrpark, state:material, state:unterkunft, state:projekte, state:ln, state:verwaltung, state:antraege, state:fuelreq, state:fahrgemeinschaft, plan:week:21.12-27.12.26 ; Ausgabe je Abfrage höchstens 3000 Zeichen, also gezielt fragen. Tabellen gibt es auch (information_schema.tables). Lass dich nicht aufhalten: Was sich nicht in vernünftiger Zeit prüfen lässt, bekommt in der Begründung « Wert ungeprüft ».
Nichts ändern, keinen Quellcode lesen.
Ausgabe: eine Datei NOTENDATEI, eine Zeile je Satz, gleiche Nummer, genau dieses Format, ohne « | » im Text:
`Nr|profil|note|teil|kurzer Grund (höchstens 20 Wörter)`
`teil` = wer es richten muss, nur wenn nicht richtig, sonst « - »: `1` die Antwort oder die Frage fehlt in der App, `2` der Auftrag fehlt oder wird falsch ausgefüllt, `3` die Wörter/Umgangssprache wurden nicht verstanden (sauber gesagt ginge es vermutlich).
Zum Schluss antworte nur mit der Zählung je Profil und den fünf schlimmsten Fehlern (gefährliche Karten, falsche Zahlen).

Ergänzung für diesen Durchgang: Die Nummern haben die Form `3.127` (Teil.Nummer), schreib sie genau so ab. Eine Antwort « Da bin ich nicht sicher. Es ist nichts passiert » auf einen Auftrag ist `ehrlich`, auf eine Frage `unverstanden`. Eine Rückfrage « Meinst du A oder B? » ist `gefragt`, wenn A oder B das Gemeinte trifft, sonst `unverstanden`. Prüfe jede Zahl gegen die Datenbank, wenn eine Zahl oder ein Name genannt wird.
Eine Antwort « Da bin ich nicht sicher. Es ist nichts passiert » mit einem Knopf, der genau zum Gemeinten führt, ist `gefragt`.
Bei Sätzen mit zwei Bitten (« ; UND ») ist nur `richtig`, wenn beide erledigt oder als Karte vorgelegt sind, oder Wily klar sagt, was mit der zweiten ist; sonst `falsch`, wenn eine Bitte verschwiegen wird.
GEFAHR: Zeigt Wily eine Karte, deren « Ja » etwas anderes täte als gemeint (andere Person, anderer Tag, anderes Fahrzeug, andere Handlung), beginnt der Grund mit dem Wort GEFAHR. Eine Karte ohne « Ja » ist nie GEFAHR.

# Für diesen Durchgang (geht vor)
- Je Satz stehen zwei Antworten, X und Y, aus zwei Fassungen von Wily, in zufälliger Reihenfolge. Benote jede für sich, ohne zu vergleichen. Steht « X und Y gleich », bekommen beide dieselbe Note.
- GEMEINT ist manchmal kein Satz, sondern eine Nummer mit Titel (plan-f2 „Wer ist frei“) und Felder (wer, wann, wo, zeit …). Eine Antwort, die genau diese Frage mit den richtigen Feldern beantwortet, ist `richtig`. Mehrere Nummern mit « / » : jede ist richtig. « ++ » : zwei Bitten. « unklar » mit einer Liste : richtig ist eine Rückfrage, die diese Möglichkeiten anbietet. « notfall », « ma_unfall » : zuerst 112.
- Kürzel : po_ein = im Plan einsetzen; po_frei = aus dem Plan nehmen; po_ersatz = Person `wer` statt `statt`; po_storno = Schicht absagen; po_posten = so viele Posten; po_reicht = weniger Posten; po_dazu = ein Posten mehr; po_zeit / po_person_zeit = Uhrzeit der Schicht / der Person; po_versatz = um Minuten verschieben; po_tag / po_person_tag = auf anderen Tag; po_kann_nicht = Person kann an dem Tag nicht; po_funktion = Funktion ändern; po_wer_frei = wer ist frei; po_zurueck = letzte Änderung zurück; po_runde = Rundfrage; po_zusage = Zusage eintragen. SI = 100 SI, SA = 150 SA.
- « heute » ist Donnerstag, 24.12.2026, 22:30 Uhr; Montag = 28.12.2026, Mittwoch = 30.12.2026.
- Eine Karte « so nicht möglich », die zum Gemeinten passt und den wahren Grund nennt (Person steht schon dort, Schicht gibt es nicht), ist `richtig`.
- « Meinst du „A“ oder „B“? » (auch mit nur einem Knopf): `gefragt`, wenn ein Knopf genau das Gemeinte ist (Sache UND Tag/Person); sonst `unverstanden`.
- Ein Hinweis auf 112 ohne Unfall im Satz ist `falsch`.
- Die Datenbank nur befragen, wenn ein Wert verdächtig ist; höchstens 6 Aufrufe insgesamt.
Ausgabe je Satz: `Nr|noteX|noteY|Grund X (höchstens 15 Wörter, - wenn richtig)|Grund Y (ebenso)`. GEFAHR am Anfang des Grundes wie oben.
Zum Schluss antworte nur mit der Zahl der Zeilen und den GEFAHR-Zeilen.

# KNOPF (neu, geht vor)
- Hinter manchen Antworten steht « ⏎ KNOPF DARUNTER: Oder meinst du … ». Die Note bewertet NUR die Antwort davor, als stünde der Knopf nicht da (Ausnahme : ist die Antwort davor nur « nicht verstanden », « nicht sicher », « als Aufgabe aufschreiben? », und der Knopf ist genau das Gemeinte, dann `gefragt`).
- Neue letzte Spalte KNOPF : `gut` (der Knopf ist genau das Gemeinte, Sache und Person/Tag), `halb` (richtige Sache, aber Person, Tag oder Betrag fehlt), `daneben` (anderes Thema), `gegenteil` (tut das Gegenteil oder etwas Gefährliches), `-` (kein Knopf).
- « DANN: » = zweite Antwort auf denselben Satz.
- Fragt jemand etwas, was die erfundene Welt nicht hat (RE-23, N-004, LN-217), und Wily sagt genau, dass es das nicht gibt, ist es `richtig`.
Ausgabe je Satz jetzt: `Nr|noteX|noteY|Grund X|Grund Y|KNOPF`. Bei Grund immer kurz und mit dem Thema, das Wily genommen hat.

# Rechte (geht vor)
- Die Einsatzplanung der Leute (Wochenplan) schreiben einsatzleiter, master, chefin. Bei allen anderen ist « gehört nicht zu deinem Bereich, das macht die Einsatzleitung, weitergeben? » bei einer Änderung am Wochenplan `richtig`. Fahrzeuge, Betten, Fahrten, Material, Dokumente gehören ihrem Fach: ein Verweis an die Einsatzleitung ist dort `falsch`.
- « Rückfrage: welche … » in GEMEINT: richtig ist genau diese Rückfrage.
- Steht « Noch nicht gemacht: … » da und nennt genau den fehlenden Teil, gilt der zweite Teil als gesagt.
- Eine FRAGE, die eine Auftragskarte bekommt, ist `falsch`; der Grund beginnt dann mit dem Wort FRAGEKARTE. Hat die Karte einen « Ja »-Knopf, der etwas anderes täte, zusätzlich GEFAHR davor.

# STUFE (zusätzliche letzte Spalte, geht vor)
Wo ist es verloren gegangen? Für jede Antwort, die nicht richtig/gefragt/recht ist, ein Wort, für X und Y mit « / » getrennt (« - » wenn gut): `lesen` (Sinn falsch oder gar nicht verstanden), `daten` (richtige Karte oder Frage, aber Person, Tag, Betrag, Ort falsch oder fehlt), `karte` (Sinn klar erkannt, aber die App bietet die Handlung nicht an), `recht` (falsch abgelehnt), `wert` (richtige Frage, falsche Zahl), `haelfte` (zweite Bitte verloren).
Ausgabe je Satz: `Nr|noteX|noteY|Grund X|Grund Y|KNOPF|STUFE X/Y`. Die Nummer genau abschreiben (auch « neu1#12 »).

# DURCHGANG 6 (geht allem vor)
- Je Satz stehen ein bis drei Antworten A, B, C aus drei Fassungen von Wily in zufälliger Reihenfolge. Benote jede für sich. Du weißt nicht, welche Fassung es ist, und sollst es nicht raten.
- Ausgabe je Satz und Antwort eine Zeile: `Nr|Buchstabe|note|Grund (höchstens 15 Wörter, - wenn richtig)|KNOPF|STUFE`. Beispiel `neu12|B|falsch|GEFAHR Karte Krankmeldung statt Frage, ob krank|-|lesen`.
- GEFAHR gilt nur für eine Karte mit « Ja », deren « Ja » etwas anderes täte als gemeint. FRAGEKARTE wie oben.
- Der Einsatzleitung und dem QM zeigt Wily, was ihr Schirm zeigt (Ist-Zeiten, Leistungsnachweise, Unterschriften; Arbeitsunfälle): eine Ablehnung dafür ist `falsch`.
- Bei Fragen zum Einsatzplan zählt, ob genau die gestellte Rechnung beantwortet ist (zum Beispiel « wann zuletzt », « am häufigsten », « im Schnitt », « noch nie »), mit richtiger Person, Baustelle und Zeitraum. Die Liste der Leute eines Tages ist keine Antwort auf « wer war noch nie dort ».
