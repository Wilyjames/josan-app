# Welcher Ablauf geht allein los ? (25.12.2026, Concept 1 n° 6)

Aus dem Code erzeugt : `ALLEIN_BAUEN=1 npx vitest run src/lib/vernetzung/__tests__/allein-1225.test.js`. Nicht von Hand ändern.
Alle Schlüssel gelten hier als an. Die Stufe stellt nur der Chef. Lexoffice geht nie allein.

| Gruppe | Abläufe |
|---|---|
| Läuft allein, wenn seine Stufe es sagt (4), mit Einspruchsfrist und Rückgängig | 32 |
| Hat eine Tür, geht aber nur nach deinem Ja (3) oder bleibt ein Vorschlag | 46 |
| Folgt auf einen anderen Ablauf, braucht aber eine Angabe, die nur ein Mensch hat : ohne sie entsteht kein Auftrag (vernetzung:angaben_1225) | 17 |
| Hat eine Tür und einen Anlass, wird aber von nichts ausgelöst | 14 |
| Hat eine Tür ; was getan wird, wählt ein Mensch (Einstellung, Eingabe, Auswahl) : es gibt keinen Fund, der es sagen könnte | 69 |
| Läuft schon von selbst (Server oder App), ohne Tür im Register | 48 |
| Keine Tür : warum | 389 |
| Der Zwilling könnte es, es fehlt noch etwas | 12 |
| Geschieht laut Katalog schon ohne Klick (Server oder offene App ; nicht einzeln nachgemessen), ohne Tür im Register | 36 |
| Nur ein Mensch kann es, ohne Tür im Register | 42 |
| Noch nicht angesehen | 0 |
| Zusammen | 705 |

## Läuft allein, wenn seine Stufe es sagt (4), mit Einspruchsfrist und Rückgängig (32)

| Ablauf | Was | Wodurch |
|---|---|---|
| D1.app.ersatzKette | Ersatz über die Ersatzkette einplanen | ein gemeldeter Ausfall |
| D1.app.lnEskalation | Status einer Aufgabe setzen | das Ende eines anderen Ablaufs |
| D1.bestaetigung.abwesenheitKonflikt | Planungsfall erledigen | ein Fund |
| D1.koordination.organisationAkzeptieren | Organisation akzeptieren | das Ende eines anderen Ablaufs |
| D2.ln.anfordern | Leistungsnachweis beim Sakra anfordern | ein Fund |
| D4.arbeitsunfall.verbandbuch | Abweichung zum Arbeitsunfall eröffnen (Ursache klären) | ein Fund |
| D4.audit.auditMappeVorbereiten | Korrektur als erledigt melden (Nachweis in der Kette vorhanden) | ein Fund |
| D4.audit.nkAbschlussTl | Abweichung schließen (Wirksamkeit bestätigt) | ein Fund |
| D4.audit.nkBewertungQm | Abweichung bewerten | ein Fund |
| D4.audit.nkMassnahmeEinsatz | Maßnahme wie beim früheren Fall anlegen | ein Fund |
| D4.audit.qmNachfassen | Bei einer überfälligen Tankanfrage nachfassen | ein Fund |
| D4.dateien.dokumentArchiv | Ersetzte Fassung archivieren | ein Fund |
| D4.dateien.dokumentAusgeben | Zurückerhaltenes Dokument als unterschrieben markieren | ein Fund |
| D4.dateien.dokumentKorrektur | Neue Fassung eines abgelehnten Dokuments anlegen | ein Fund |
| D4.dateien.tankbelegPostfach | Doppelten Tankbeleg in den Papierkorb legen (gleiche Datei) | ein Fund |
| D4.datencenter.auffaelligkeitBehandeln | Zurückgestellte Auffälligkeit zurückholen (Datum erreicht) | ein Fund |
| D4.datencenter.pflichtDeckung | Angeforderte Unterlage auf „In Bearbeitung“ setzen | ein Fund |
| D4.datencenter.vorschlagKlaeren | Zuordnungsvorschlag bestätigen (zwei Hinweise stimmen überein) | ein Fund |
| D4.verwaltung.nachweisAblauf | Ablaufendes Dokument beim Mitarbeiter anfordern, Neues Dokument ohne Auffälligkeit als geprüft markieren | ein Fund |
| D4.verwaltung.psaAusgabe | Bestand einer stornierten PSA-Ausgabe zurückbuchen | ein Fund |
| D4.verwaltung.psaBestand | PSA unter Mindestbestand nachbestellen (Bestellung „offen“) | ein Fund |
| D5.fuhrpark.fahrzeugVorschlagUebernehmen | Freies Fahrzeug für die geplanten Tage zuteilen | ein Fund |
| D5.ketten.erneuerungFuehrerschein | Kette für einen Führerschein öffnen | ein Fund |
| D5.ketten.erneuerungMaterial | Kette für überfälliges Material öffnen | ein Fund |
| D5.ketten.erneuerungNachweis | Kette für einen ablaufenden Nachweis öffnen | ein Fund |
| D5.ketten.erneuerungTuev | Kette für den TÜV öffnen | ein Fund |
| D5.ketten.ersatzSchichten | Kette « Ersatz für die Schichten » öffnen | ein Fund |
| D5.koordination.anfrageAlsAufgabe | Offene Anfrage einer Person als Aufgabe an ihrer Schicht anlegen | ein Fund |
| D5.notation.faktVorschlag | Erfassten Fakt als Notenpunkt vorschlagen, zur Entscheidung | ein Fund |
| projekte.ablauf.nachtragKreislauf | Mehrleistung als Nachtrag erfassen | ein Fund |
| projekte.ablauf.projektAbschluss | Fertiges Projekt archivieren, wenn nichts mehr offen ist | ein Fund |
| unterkunft.ablauf.problemBuero | Problem übernehmen | das Ende eines anderen Ablaufs |

## Hat eine Tür, geht aber nur nach deinem Ja (3) oder bleibt ein Vorschlag (46)

| Ablauf | Was | Warum |
|---|---|---|
| D2.bautagebuch.freigabe | Bautagebuch freigeben, Dokumentation für den Auftraggeber bereitstellen | Was an den Auftraggeber geht, gibt nur ein Mensch frei: höchstens Stufe 2 |
| D2.dokumentation.erstellenSenden | Dokumentation erstellen | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D2.dokumentation.monatArchiv | Monat archivieren | Gehört zur Lohnabrechnung (Wunsch des Chefs): der Zwilling meldet nur: höchstens Stufe 1 |
| D2.ln.nachtragAbrechnen | Nachtrag abrechnen | Nachtrag = Projekt, nur von Hand (Wunsch des Chefs): der Zwilling legt höchstens einen Entwurf vor: höchstens Stufe 2 |
| D2.notation.vorschlagEntscheiden | Fakt zur Bewertung vorschlagen | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D2.projektierung.pruefung | Dossier der Projektierung speichern | Vier Augen |
| D2.tagesbericht.erinnerungNachziehen | An fehlende Tagesberichte erinnern | Kein Rückgängig: höchstens Stufe 3 (nach Ja) |
| D4.dateien.fotoDossier | Doppeltes Foto in den Papierkorb legen (gleiche Datei im selben Kasten) | Ein Foto ist ein Nachweis: höchstens Stufe 3 |
| D4.datencenter.registerNachfuehrung | Neue Dokumente ins Register eintragen | Das Register spiegelt vorhandene Dokumente: beim nächsten Speichern stünden sie wieder darin, ein Rückgängig hätte keine Wirkung: höchstens Stufe 3 |
| D4.mitteilungen.fadenArchivieren | Faden archivieren | Der Server archiviert beantwortete Fäden selbst, 30 Tage nach der letzten Antwort: höchstens Stufe 1 |
| D4.notifications.glockeDispoBearbeiten | Erledigte Glocken aufräumen | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D4.phasec.dokumentArchiv | Leistungsnachweis archivieren | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D4.smart.woerterbuch | Wörterbuch-Vorschlag annehmen, Wörterbuch-Vorschlag annehmen (Plan) | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D4.stammdaten.baustelleArchivieren | Baustellen ohne Einsatz seit 60 Tagen archivieren | Die Frage stellt der Server, sobald 60 Tage lang nichts geplant ist: höchstens Stufe 1 |
| D4.statistik.entscheidungUmsetzen | Status der Entscheidung setzen, Wirkung der Entscheidung erfassen, Entscheidung umsetzen (Befehl) | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D4.statistik.zuordnungenZuruecksetzen | Zuordnungen zurücksetzen | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| D4.verwaltung.personalakteDokument | Dokument endgültig löschen | Unwiderruflich: höchstens nach einem Ja: höchstens Stufe 3 |
| D4.verwaltung.urlaubKonto | Urlaubskonten auf Personentage umstellen | Ändert alle Urlaubskonten auf einmal, ohne Rückweg: höchstens nach einem Ja: höchstens Stufe 3 |
| D5.durchfuehrung.gesammeltFeststellen | Schichten eintragen, bei denen Plan, Präsenz und Ist-Zeit übereinstimmen | Diese Feststellung zählt für den Lohn: nur nach Ja: höchstens Stufe 3 |
| DL.lohn.azkKorrektur | AZK-Korrektur buchen, AZK-Korrektur zurücknehmen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.bueroKonditionSetzen | Büro-Kondition entfernen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.bueroMonatSchliessen | Büro-Monat schließen, Büro-Monat wieder öffnen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.bueroStundenErfassen | Büro-Eintrag in den Papierkorb legen, Büro-Eintrag wiederherstellen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.bueroStundenPruefen | Büro-Stunden prüfen (zweites Augenpaar nach Ja), Büro-Monat prüfen, Prüfung der Büro-Stunden aufheben | Vier Augen |
| DL.lohn.freigabeZuruecknehmen | Lohn-Freigabe zurücknehmen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.fuhrparkAbzugEntscheiden | Lohnabzug des Fuhrparks bestätigen, Lohnabzug des Fuhrparks ablehnen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.klaerungFall | Lohn-Klärungsfall anlegen, Einsatzleitung zum Klärungsfall fragen, Klärungsfall entscheiden, Geklärten Fall für den Lohn freigeben | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.klaerungRueckweg | Klärungsfall verwerfen, Verwerfen des Klärungsfalls zurücknehmen, Freigabe des Klärungsfalls zurücknehmen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.konditionSetzen | Datierte Kondition zurücknehmen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.kraftstoffAbzugEntscheiden | Lohnabzug des Kraftstoffs bestätigen, Lohnabzug des Kraftstoffs ablehnen, Lohnabzug des Kraftstoffs zurücknehmen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.monatsabschlussOeffnen | Geschlossenen Lohnmonat wieder öffnen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.sammelFreigabe | Lohn für alle freigeben, die bereit sind | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.sonderfallAufheben | Sonderfall eines Tages aufheben | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.sonderfallSetzen | Sonderfall des 8-Std.-Mindestbodens setzen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.vorschussAbziehen | Genehmigten Vorschuss vom Lohn abziehen, Vorschuss-Abzug zurücknehmen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohn.vorschussEntscheiden | Genehmigten Vorschuss vom Lohn abziehen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| DL.lohnmonat.schreibversuchGeschlossen | Geschlossenen Lohnmonat wieder öffnen | Lohn und Geld: der Zwilling bereitet vor, ausgeführt wird nur nach Ja: höchstens Stufe 3 |
| fahrgemeinschaft.ablauf.storno | Fahrgemeinschaft nach Storno auflösen oder prüfen | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| fuhrpark.ablauf.reparaturFreigabe | Reparatur freigeben | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| kraftstoff.ablauf.leitstandBelegverfolgung | An fehlenden Tankbeleg erinnern, Chat senden | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| kraftstoff.ablauf.lexoffice | Mit Lexoffice abgleichen, Für Lexoffice freigeben, Erneut für Lexoffice freigeben | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| kraftstoff.ablauf.rueckforderung | Rückzahlung anfordern, Rückzahlung wieder öffnen, Lohnabzug vorschlagen | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| material.ablauf.ausgabe | Vorschlag entscheiden | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |
| projekte.ablauf.nachtragBeantragen | Nachtrag aus dem LV-Alarm erfassen | Ein Nachtrag mit Betrag entsteht nur nach deinem Ja: höchstens Stufe 3 |
| projekte.ablauf.projektAufsetzen | Projekt aus dem Wochenplan anlegen | Ob eine Baustelle ein eigenes Projekt ist, weiß nur ein Mensch: nur nach Ja: höchstens Stufe 3 |
| unterkunft.ablauf.vertragZahlung | Vertrag zur Fiche nehmen, Vertrag anlegen, Zahlungsplan erzeugen, Zahlung klären | Ohne Rückweg in der Porte: nur nach Ja: höchstens Stufe 3 |

## Folgt auf einen anderen Ablauf, braucht aber eine Angabe, die nur ein Mensch hat : ohne sie entsteht kein Auftrag (vernetzung:angaben_1225) (17)

| Ablauf | Was | Warum |
|---|---|---|
| D1.koordination.aufgabeZuweisenUndPruefen | Aufgabe zuweisen | Folgt auf D1.koordination.befundWiederkehr ; die Angabe bringt : wer die Aufgabe vergibt |
| D1.koordination.organisationVorschlagen | Organisation vorschlagen | Folgt auf D1.koordination.berichtLesenUndBearbeiten, D1.koordination.entscheidungsfeld ; die Angabe bringt : wer die Aufgabe hat, nennt seinen Termin |
| D2.ln.klaerung | Klärung zu einem LN-Eintrag stellen | Folgt auf D2.ln.pruefung ; die Angabe bringt : wer den Nachweis prüft, stellt die Frage |
| D2.ln.zeitraum | Zeitraum der Box akzeptieren | Folgt auf D2.ln.selbstHochladen ; die Angabe bringt : wer den Nachweis liest, kennt den Zeitraum |
| D2.notation.stellungnahmeAnfordern | Stellungnahme erfassen und anfordern | Folgt auf D2.notation.durchfuehrungMalus ; die Angabe bringt : wer den Vorfall kennt |
| D2.projektierung.planLesen | Dossier der Projektierung speichern | Folgt auf D2.projektierung.erinnerungen, D2.projektierung.planErneuern, D2.projektierung.tafelAufgaben ; die Angabe bringt : der gelesene Sicherungsplan |
| D4.phasec.kontrolle | Freigabe des QM erteilen | Folgt auf D4.phasec.checklistePruefen ; die Angabe bringt : das QM gibt frei |
| D4.statistik.kostenZuordnung | Kostenmodell einstellen | Folgt auf D4.statistik.eigeneKosten ; die Angabe bringt : die Buchhaltung wählt |
| D4.statistik.wirtschaftsAlarme | Wirtschafts-Regeln setzen | Folgt auf D4.statistik.kostenZuordnung, D4.statistik.leistungszeitraum ; die Angabe bringt : die Geschäftsführung setzt die Grenze |
| D4.todo.zugewieseneAufgabeBearbeiten | Organisation vorschlagen | Folgt auf D4.todo.aufgabeZuweisen, D4.todo.fristErinnerung ; die Angabe bringt : wer die Aufgabe hat, nennt seinen Termin |
| fahrgemeinschaft.ablauf.fahrten | Fahrt anlegen | Folgt auf fahrgemeinschaft.ablauf.fahrerAusfall ; die Angabe bringt : wer die Fahrt plant |
| fahrgemeinschaft.ablauf.pflege | Fahrgemeinschaft ändern | Folgt auf fahrgemeinschaft.ablauf.austritt, fahrgemeinschaft.ablauf.fahrerAusfall, fahrgemeinschaft.ablauf.maAntwort, fahrgemeinschaft.ablauf.storno, fahrgemeinschaft.ablauf.vorschlag ; die Angabe bringt : wer die Gruppe ändert |
| kraftstoff.ablauf.einstellungen | Verbrauchsregeln speichern | Folgt auf kraftstoff.ablauf.system ; die Angabe bringt : die Geschäftsführung setzt die Grenze |
| kraftstoff.ablauf.leitstandPruefung | Beleg prüfen | Folgt auf kraftstoff.ablauf.papierkorb, kraftstoff.ablauf.postfachTankbeleg ; die Angabe bringt : wer den Beleg sieht, kennt den Betrag |
| kraftstoff.ablauf.papierkorb | Tankbeleg wiederherstellen | Folgt auf kraftstoff.ablauf.postfachTankbeleg ; die Angabe bringt : wer den Beleg zurückholen will |
| material.ablauf.baustellen_qr | QR-Code der Baustelle erzeugen | Folgt auf material.ablauf.katalog ; die Angabe bringt : wer die Baustelle wählt |
| material.ablauf.verlust | Verlust durch Mitarbeiter entscheiden | Folgt auf material.ablauf.austritt, material.ablauf.ma_rueckgabe, material.ablauf.uebergabe_nachsorge ; die Angabe bringt : wer über den Verlust entscheidet |

## Hat eine Tür und einen Anlass, wird aber von nichts ausgelöst (14)

| Ablauf | Was | Warum |
|---|---|---|
| D1.bestaetigung.wocheZuruecknehmen | Wochenbestätigung zurücknehmen | Nimmt eine Bestätigung zurück : nur, wenn ein Mensch es will |
| D1.dispoteam.alleMitarbeiter | Im Kanal „Alle“ schreiben, Im Kanal „Alle“ gratulieren, Im Kanal „Alle“ reagieren, Im Kanal „Alle“ als erledigt markieren | Eine Nachricht schreibt ein Mensch |
| D1.dispoteam.aufgabeErledigen | Aufgabe direkt erledigen | Ob eine Aufgabe getan ist, sagt, wer sie getan hat |
| D1.dispoteam.direktnachrichtEmpfangen | Empfehlung als Aufgabe anlegen | Aus einer Empfehlung wird eine Aufgabe, wenn der Empfänger es will |
| D1.dispoteam.ganzesTeam | Erinnerung der Gruppe erledigen | Ob es erledigt ist, sagt ein Mensch |
| D2.ln.postfachWoche | Erwartung im Postfach bestätigen, Erwartung zurücknehmen, Ausnahme setzen, Ausnahme zurücknehmen | Ausnahmen und Vorrang der Woche setzt, wer den Auftraggeber kennt |
| D2.notation.schuldfrage | Stellungnahme abschließen | Schuld beurteilt nur ein Mensch |
| D2.projektierung.planErneuern | Dossier der Projektierung speichern | Braucht die neue Datei des Sicherungsplans |
| D4.chat.abteilungPostfach | Faden der Abteilung archivieren | Der Server archiviert beantwortete Fäden selbst |
| D4.phasec.lnBuero | Zustand des Dokuments setzen | Freigabe eines Leistungsnachweises : ein Mensch |
| D4.stammdaten.planungNachVertrag | Regelung „Planung nach Vertrag“ setzen | Eine Regel des Hauses : der Chef |
| D4.statistik.befund | Aufgabe mit dem Befund verknüpfen, Befund abschließen | Ob ein Befund stimmt und abgeschlossen ist, sagt ein Mensch |
| D4.todo.aufgabePruefen | Aufgabe prüfen | Die Arbeit eines anderen prüft ein Mensch |
| D4.todo.vorschlagUebernehmen | Vorschlag als Aufgabe übernehmen, Aufgabe starten, Aufgabe als erledigt melden | Jeder dieser Funde steht schon als Sache mit seinen Knöpfen im Zwilling : eine Aufgabe dazu wäre dieselbe Sache zweimal |

## Hat eine Tür ; was getan wird, wählt ein Mensch (Einstellung, Eingabe, Auswahl) : es gibt keinen Fund, der es sagen könnte (69)

| Ablauf | Was | Warum |
|---|---|---|
| D1.app.bestaetigungRuecknahme | Bestätigung zurücknehmen | Ein Mensch wählt |
| D1.app.lnDossier | Phase des LN-Dossiers setzen, Phase des LN-Dossiers zurücknehmen | Ein Mensch wählt |
| D1.app.planKonflikt | Gleichzeitige Planänderung entscheiden | Ein Mensch wählt |
| D1.app.planMitAssistent | Planungs-Strategie wählen | Ein Mensch wählt |
| D1.app.schreibrechte | Schreibrecht je Bereich umschalten | Ein Mensch wählt |
| D1.app.zugangEntziehen | Zugang aktivieren oder deaktivieren | Ein Mensch wählt |
| D1.app.zugangVergeben | Rollen speichern | Ein Mensch wählt |
| D1.befehle.nachtragEinreichen | Nachtrag einreichen | Ein Mensch wählt |
| D1.befehle.nachtragEntscheiden | Nachtrag entscheiden | Ein Mensch wählt |
| D1.bestaetigung.einsatzleitungNimmtAuf | Rückmeldung validieren, Rückmeldung zurücknehmen | Ein Mensch wählt |
| D1.dispoteam.anfragen | Postfach archivieren | Ein Mensch wählt |
| D1.dispoteam.anheften | Nachricht anheften | Ein Mensch wählt |
| D1.dispoteam.chatOrdnen | Chat archivieren, Chat merken, Direktchat stummschalten, Nachricht markieren | Ein Mensch wählt |
| D1.dispoteam.schulung | Schulung zuweisen, Schulung archivieren | Ein Mensch wählt |
| D1.dispoteam.teamGruppe | Team-Gruppe anlegen, In der Team-Gruppe schreiben, Nachricht der Team-Gruppe löschen, Team-Gruppe verlassen | Ein Mensch wählt |
| D1.dispoteam.umfrage | Umfrage beenden | Ein Mensch wählt |
| D1.einsatzsteuerung.planungsregelnEinstellen | Planungsstrategie wählen | Ein Mensch wählt |
| D1.einsatzsteuerung.steuerfall | Antwort auf den Steuerfall zurücknehmen | Ein Mensch wählt |
| D1.koordination.aufgabePflegen | Unteraufgabe setzen, Status einer Aufgabe setzen, Aufgabe löschen | Ein Mensch wählt |
| D1.koordination.berichtLesenUndBearbeiten | Status eines Berichts setzen, Bericht archivieren, Bericht wiederherstellen | Ein Mensch wählt |
| D1.koordination.entscheidungKorrigieren | Entscheidung vertagen, Aufschub zurücknehmen, Entscheidung zurücknehmen | Ein Mensch wählt |
| D1.koordination.entscheidungsfeld | Entscheidung übernehmen | Ein Mensch wählt |
| D1.koordination.zielSetzenUndPruefen | Ziel anlegen, Ziel prüfen, Ziel löschen | Ein Mensch wählt |
| D1.maHeute.terrainEskalation | Eskalation an die GF einstellen | Ein Mensch wählt |
| D2.ln.dossierPhase | Phase des Dossiers setzen, Phase zurücknehmen | Ein Mensch wählt |
| D2.ln.erloes | Rechnungsnummer der Schicht zuordnen, Rechnungsnummer entfernen | Ein Mensch wählt |
| D2.ln.kanal | Im Sakra-Kanal senden, Nachricht anpinnen | Ein Mensch wählt |
| D2.ln.pruefung | Leistungsnachweis akzeptieren, Datei löschen, Datei wiederherstellen, Akzeptanz zurücknehmen | Ein Mensch wählt |
| D2.ln.rechnung | Rechnung per Zeitraum zuordnen, Rechnung aufheben | Ein Mensch wählt |
| D2.ln.rechnungBestaetigen | Rechnung mit RE im Plan bestätigen, Rechnung aufheben | Ein Mensch wählt |
| D2.projektierung.pflege | Hausregeln ändern | Ein Mensch wählt |
| D2.projektierung.tafelAufgaben | Dossier der Projektierung speichern | Ein Mensch wählt |
| D4.anforderungen.anforderungStellen | Anforderung an Mitarbeiter stellen, Anforderung zurückziehen | Ein Mensch wählt |
| D4.antraege.antragKorrigieren | Genehmigung zurücknehmen | Ein Mensch wählt |
| D4.chat.alleProfil | Profil des Kanals „Alle“ setzen, Profil des Kanals „Alle“ setzen | Ein Mensch wählt |
| D4.chat.gruppeUnterweisung | Gruppe anlegen, Gruppe verwalten, In der Gruppe schreiben | Ein Mensch wählt |
| D4.rechte.jeKonto | Recht für die Vertretung geben | Ein Mensch wählt |
| D4.rechte.rollenRechte | Module je Profil speichern | Ein Mensch wählt |
| D4.smart.dossierFall | Dossier aufschieben, Dossier entscheiden, Lösung des Dossiers bestätigen, Dossier entscheiden (Plan) | Ein Mensch wählt |
| D4.stammdaten.arbzgRegelung | ArbZG-Prüfung umschalten | Ein Mensch wählt |
| D4.stammdaten.schreibrechte | Schreibrecht ändern | Ein Mensch wählt |
| D4.statistik.eigeneKosten | Eigene Kosten löschen | Ein Mensch wählt |
| D4.statistik.kostenmodell | Kostenmodell einstellen | Ein Mensch wählt |
| D4.todo.aufgabeWiederoeffnen | Aufgabe wieder öffnen | Ein Mensch wählt |
| D4.todo.aufgabeZuweisen | Aufgabe zuweisen | Ein Mensch wählt |
| D4.todo.selbstAufgabe | Eigene Aufgabe anlegen, Aufgabe starten, Aufgabe als erledigt melden | Ein Mensch wählt |
| D4.verwaltung.dokumentRegister | Dokumenttyp Pflicht ein/aus | Ein Mensch wählt |
| D4.verwaltung.dokumentTypen | Dokumenttyp Pflicht ein/aus | Ein Mensch wählt |
| D4.verwaltung.funktionenZuordnen | Funktionen setzen | Ein Mensch wählt |
| D4.verwaltung.neueinstellung | Funktionen eines neuen Mitarbeiters setzen | Ein Mensch wählt |
| D4.verwaltung.schulung | Schulung anlegen | Ein Mensch wählt |
| DL.lohn.freigabe | Sperren der Lohn-Freigabe prüfen | Ein Mensch wählt |
| fahrgemeinschaft.ablauf.einstellungen | Regeln der Fahrgemeinschaft setzen | Ein Mensch wählt |
| fahrgemeinschaft.ablauf.probleme | Problem als geklärt markieren, Problem wieder öffnen | Ein Mensch wählt |
| fahrgemeinschaft.ablauf.vorschlag | Vorschlag entfernen | Ein Mensch wählt |
| fuhrpark.ablauf.anfrage | Fahrzeug-Anfrage erledigen | Ein Mensch wählt |
| fuhrpark.ablauf.einstellungen | Einstellungen speichern, Versicherung löschen, Kfz-Kosten löschen | Ein Mensch wählt |
| fuhrpark.ablauf.flotte | Fahrzeug-Dokument löschen, Protokoll widerrufen, Fahrzeug löschen | Ein Mensch wählt |
| fuhrpark.ablauf.schaden | Abzug vorschlagen | Ein Mensch wählt |
| kraftstoff.ablauf.leitstandEntscheidung | Aufrechnung freischalten | Ein Mensch wählt |
| kraftstoff.ablauf.postfachTankbeleg | Tankbeleg direkt löschen | Ein Mensch wählt |
| material.ablauf.katalog | Verbrauchsart setzen, Inventar löschen | Ein Mensch wählt |
| material.ablauf.miete | Miete speichern, Miete archivieren, Miete wiederherstellen | Ein Mensch wählt |
| material.ablauf.verbrauch | Verbrauch zurücknehmen, „Nicht erhalten“ zurücknehmen | Ein Mensch wählt |
| unterkunft.ablauf.belegung | Unterkunft belegen, Belegung ändern, Nachfassen bestätigen, Unterkunft freigeben | Ein Mensch wählt |
| unterkunft.ablauf.einstellungen | Regeln der Unterkunft setzen, Parameter setzen | Ein Mensch wählt |
| unterkunft.ablauf.entscheidung | Schritt der Suche setzen | Ein Mensch wählt |
| unterkunft.ablauf.haus | Unterkunft ändern, Unterkunft löschen | Ein Mensch wählt |
| unterkunft.ablauf.zuordnung | Zuordnung ändern, Zuordnung beenden, Zuordnung wieder öffnen | Ein Mensch wählt |

## Läuft schon von selbst (Server oder App), ohne Tür im Register (48)

- D5.abwesenheit.auFehlt : Krankmeldung ohne AU — Server-Erinnerungen 3/7/14 Tage
- D5.aufbewahrung.s2Purge : Aufbewahrung 6 Monate: event_log, notifications, Sicherungen löschen, Kette versiegeln
- D5.bestaetigung.wochenplanBestaetigungErinnern : Wochenplan gesendet, Schicht unbestätigt — Erinnerung an MA und Einsatzplanung
- D5.dispo.wiedervorlageZurMinute : Geplante Dispo-Erinnerung (sichtbar_ab) und Push-Zustellung
- D5.dokumente.ablaufPruefen : Dokument läuft ab — Warnung, Erinnerung, Planbarkeit neu berechnet
- D5.fuhrpark.adacFrist : ADAC-Schutz laeuft ab: Glocke an Tagestraeger und Netz-Fakt
- D5.fuhrpark.fuehrerscheinFrist : Führerschein läuft ab — Serverglocken 30/7/abgelaufen
- D5.fuhrpark.panneLeitungErinnerung : Pannenrechnung wartet auf Entscheidung der Leitung
- D5.fuhrpark.tuevFrist : TÜV-Frist — Serverglocken 30/7/0/abgelaufen jeden Morgen
- D5.fuhrpark.versicherungFrist : Versicherungsende eines Fahrzeugs: Morgenglocke
- D5.geld.lexofficeAbgleich : Taeglicher Lexoffice-Abgleich ohne Klick
- D5.hygiene.aufbewahrungInventar : Monatliches Inventar der Sicherungen (ohne Löschung)
- D5.komm.uebergabeOffen : Uebergabe offen: Quittung und Rueckgabe-Notiz erinnern
- D5.komm.vertretungGlocke : Vertretung meldet sich von allein (Traeger bzw. Leitung bei ungedeckter Funktion)
- D5.komm.weitergabeEntscheiden : Weitergabe einer Tagesbericht-Aufgabe ohne Antwort: erinnern, ablehnen, uebernehmen
- D5.kraftstoff.schaetzAlarm : Kraftstoff über Schätzung — Glocke einmal je Überschreitung
- D5.kraftstoff.schaetzWaechter : Kraftstoff über der Wochenschätzung → Glocke vom Server
- D5.kraftstoff.tankbelegLexoffice : Geprüfter Tankbeleg wird als Beleg (Voucher) an Lexware Office übertragen
- D5.kv.spiegelFehlerAlarm : Fehler der KV-Spiegel — stündlicher Sammelalarm an die Chefin
- D5.ln.klaerungFrist : LN-Klärung überfällig — Einsatzleitung bzw. LN-Büro
- D5.ln.kwFehlt : Wochennetz: LN der abgelaufenen KW noch nicht erzeugt (Buero und alle Modi)
- D5.ln.lnMailVersand : Freigegebene Leistungsnachweise zum Termin per E-Mail versenden, Rückläufe lesen, erinnern
- D5.material.bestandNiedrig : Mindestbestand unterschritten: stuendliche Glocke am Server
- D5.material.mieteEnde : Mietmaterial: Rueckgabe an Vermieter faellig/ueberfaellig
- D5.material.rueckgabeFaellig : Material-Rückgabe fällig — Träger und Materialverwaltung
- D5.mitarbeiter.fristenGlockenTakt : Täglicher Takt der MA-Fristen-Glocken (Dokument, Unterweisung, LN-Unterschrift)
- D5.netz.motorTick : Netz-Motor: Abläufe beobachten, starten, weitergeben, erinnern, schließen (Kettenmotor)
- D5.notation.stellungnahmeErinnern : Stellungnahme ohne Antwort — MA nach 3 Tagen, Dispo nach 7 Tagen
- D5.notify.autoTaeglich : Tägliche Auto-Erinnerung: Unterweisung, LN zur Unterschrift, Todo fällig, Dokumentablauf
- D5.plan.abgelehntOhneErsatz : Abgelehnte Schicht ohne Ersatz — Einsatzplanung, am Vortag Eskalation Teamleitung
- D5.plan.planungsfallErinnerung : Offener Planungsfall: taegliche Erinnerung an die Einsatzleitung (Autopilot Plan)
- D5.plan.zuweisungBestaetigung : Neue/geänderte Schicht-Zuweisung: MA informieren, Bestätigung einfordern, eskalieren
- D5.push.aboFehltErinnern : Konto ohne Push-Gerät — wöchentliche stille Glocke
- D5.qualitaet.stellungnahmeBewertung : Verursacher einer Stellungnahme: Zuverlässigkeitsnote automatisch senken
- D5.system.dateiWaisen : Verwaiste Dateien markieren (Vorfilter)
- D5.tagesbericht.autoErinnerung : Tagesbericht nicht ausgefüllt — Erinnerung 16:00 und 08:30
- D5.terrain.anforderungAbsender : Anforderung 24 Std. nach Frist offen: Absender informieren
- D5.terrain.anforderungFristErinnerung : Team-Anforderung: Erinnerung an Mitarbeiter vor/nach Frist und Autopilot-Takt
- D5.unterkunft.fristenGlocken : Unterkunft: Glocken Miete fällig/überfällig und Vertragsablauf/Kündigungsfrist täglich serverseitig
- D5.verwaltung.bgUnfallanzeigeFrist : BG-Unfallanzeige binnen 3 Tagen
- D5.zugaenge.austrittKontoDeaktivieren : Fiche ausgetreten — Mitarbeiter-Konto wird deaktiviert
- D5.zwilling.fuehrerscheinD2 : Fuehrerschein laeuft ab (Server) -> Kontrolle
- D5.zwilling.ketteWocheMahnen : Kettenwoche nicht gesichert: Mahnung an Leitung
- D5.zwilling.lnRuecklaufRechnung : LN-Ruecklauf bestaetigt -> Einsatz zur Rechnung
- D5.zwilling.netzVorschlagRechnen : Netz-Durchlauf: Fakten (Glocken, Kalender, Dossiers, D2-Ereignisse, T2-Ketten/Regeln) zu Ablauf-Vorschlaegen verdrahten
- D5.zwilling.nkRelance : Nichtkonformitaet: Frist ueberschritten / Wirksamkeit offen
- D5.zwilling.planSignaleServer : Plan-Signale vom Server (Problem, Fahrzeug, Unterkunft, Fahrt, Material)
- D5.zwilling.psaBestellung : PSA unter Mindestbestand -> Materialbestellung

## Keine Tür : warum (389)

- **Handlung des Mitarbeiters selbst: höchstens Stufe 1** (76) : D1.abwesenheit.auNachreichen, D1.abwesenheit.gespraechBestaetigen, D1.abwesenheit.maAntragZurueckziehen, D1.abwesenheit.maUrlaubAenderung, D1.app.maAntragSonstige, D1.app.maDispoChat, D1.app.maErsteinrichtung, D1.app.maFahrgemeinschaft, D1.app.maFahrzeug, D1.app.maKrank, D1.app.maMaterialNichtErhalten, D1.app.maNachweise, D1.app.maProfilPflegen, D1.app.maSchichtAntwort, D1.app.maUnterkunftProblem, D1.app.maUrlaub, D1.app.maVerfuegbarkeit, D1.app.maZeitMeldung, D1.befehle.tankAnfrage, D1.bestaetigung.maAntwortet, D1.durchfuehrung.sakraMeldung, D1.ma-einreichen.antragEinreichen, D1.ma-profil.fahrgemeinschaft, D1.ma-profil.fahrzeug, D1.ma-profil.meineDaten, D1.ma-profil.nachweise, D1.ma-profil.unterkunft, D1.ma.istZeit, D1.ma.leistungsnachweis, D1.ma.schichtTag, D1.ma.wocheBestaetigen, D1.maB3.materialUebergabe, D1.maB3.tankAnfrage, D1.maB3.tankBeleg, D1.maB3.tankNotfall, D1.maDesign2.kannNicht, D1.maDesign2.planAntworten, D1.maDesign2.zeitMeldung, D1.maHeute.autopilotEinspruch, D1.maHeute.fahrgemeinschaft, D1.maHeute.schichtDurchfuehren, D1.maTeamB1.dispoFaden, D1.maTeamB1.fuerDich, D1.maTeamB1.pushProbeSenden, D1.maTeamB1.teamChat, D1.maTeamB2.gruppe, D1.maTeamB2.sakraKanal, D1.maTeamB2.schwarzesBrett, D2.anschlaege.lesebestaetigung, D2.bautagebuch.eintrag, D2.ln.einreichung, D4.anforderungen.fuerDichBeantworten, D4.antraege.checkin, D4.antraege.tauschBeantragen, D4.antraege.tauschKollegeZusage, D4.chat.alleKanal, D4.chat.gruppeBestaetigung, D4.chat.maEingang, D4.chat.maImFaden, D4.chat.maKorrigiert, D4.chat.maTeamHeute, D4.notifications.glockeMaQuittieren, D4.notifications.meldungAnDispo, D4.notifications.pushEinrichten, D4.notifications.quittungKorrigieren, D4.notifications.schichtAvisEntscheiden, D4.zeitbefund.sakraMeldung, D4.zeitMeldung.nachmelden, fahrgemeinschaft.ablauf.maAntwort, fuhrpark.ablauf.maFahrzeug, kraftstoff.ablauf.maAnfrage, kraftstoff.ablauf.maBeleg, material.ablauf.ma_rueckgabe, material.ablauf.ma_selbstbedienung, material.ablauf.ma_uebernahme, unterkunft.ablauf.problemMa
- **Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2** (27) : D4.verwaltung.einsatzFreigabe, D4.zeitbefund.istFreigabe, D4.zeitbefund.lohnAbrechnung, D4.zeitbefund.stundenOhnePerson, DL.abwesenheit.auNachreichen, DL.dateien.lohnExportAblegen, DL.lohn.azkEinstellungenPflegen, DL.lohn.baustelleLoeschenLohnmonatSperre, DL.lohn.bueroDatevExport, DL.lohn.bueroPersonalPflegen, DL.lohn.datevPnrPflegen, DL.lohn.einsatzbereichUmstellen, DL.lohn.feiertageListePflegen, DL.lohn.konditionenPflegen, DL.lohn.monatsgrundlagenKorrigieren, DL.lohn.sonderfaelleUmhaengen, DL.lohn.stundenAbrechnen, DL.lohn.uezUmwandeln, DL.lohn.urlaubKuerzungEntscheiden, DL.lohn.vertragVerlaufNachtragen, DL.lohnsaetze.tabellenAbgleichen, DL.netz.lohnSchrittZuteilen, DL.netz.monatsabschlussLohn, DL.netz.vorschuss, DL.statistik.lohnkostenBeimAbschluss, DL.tagesbericht.lohnSignalZuteilen, DL.verwaltung.mitarbeiterUmbenennenLohnspur
- **Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (27) : D1.abwesenheit.auMahnung, D1.app.laufendeWoche, D1.bestaetigung.erinnerungMitteilungenAblegen, D1.bestaetigung.planUmbau, D1.bestaetigung.umbenennen, D1.bestaetigung.wochenprojektionSetzen, D1.durchfuehrung.fahrerAusfallKaskade, D1.einsatzsteuerung.mitarbeiterUmbenannt, D1.koordination.aufgabeEskalation, D1.projekte.planLvGlockeSenden, D2.projektierung.erinnerungen, D4.antraege.entfallenKaskade, D4.notifications.austrittGlocken, D4.smart.dossierAbgleich, D4.verwaltung.urlaubAntragWirkung, D4.zeitbefund.namenUmhaengen, fahrgemeinschaft.ablauf.aktualitaet, fahrgemeinschaft.ablauf.austritt, fahrgemeinschaft.ablauf.autopilot, fuhrpark.ablauf.austritt, fuhrpark.ablauf.lesen, fuhrpark.ablauf.waechter, material.ablauf.austritt, material.ablauf.fehlschlag_automatisch, material.ablauf.rueckgabe_nachsenden, unterkunft.ablauf.austritt, unterkunft.ablauf.waechter
- **Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1** (13) : D1.app.abwesenheitAbgleich, D1.app.aenderungUebertragen, D1.app.baustelleLoeschen, D1.app.demoLadenModule, D1.app.kastenAusstatten, D1.app.kastenDuplizieren, D1.app.kraftstoffWoche, D1.app.materialPlanen, D1.app.mitAutoPlanen, D1.app.schichtLoeschen, D1.app.schichtStornieren, D1.app.schichttausch, D1.koordination.leserBreiteMerken
- **Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1** (12) : D1.app.baustellenAdressen, D1.app.einsatzplanungEntfernen, D1.app.erloesZuordnen, D1.app.istZeitEntscheiden, D1.app.kostenmodell, D1.app.manuelleRechnung, D1.app.mitarbeiterUmbenennen, D1.app.nachweisVerwaltung, D1.app.rechnungManuell, D1.app.rechnungRegister, D1.app.wocheAbrechnen, D1.befehle.schichtAendern
- **Eine Einstellung des Hauses setzt nur die Leitung: höchstens Stufe 1** (9) : D2.dokumentation.schwellen, D2.ln.korrekturGrundListe, D2.notation.barem, D2.tagesbericht.auftragAbteilung, D2.tagesbericht.fristenPflegen, D2.tagesbericht.hinweisPflegen, D2.tagesbericht.stammPflegen, D2.tagesbericht.vertretungRangPflegen, projekte.ablauf.projektModusSetzen
- **Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb: höchstens Stufe 1** (6) : DL.lohn.abrechnungLoeschenGlocke, DL.lohn.abwesenheitHinweise, DL.lohn.istzeitFehltHinweis, DL.lohn.klaerungUeberfaellig, DL.lohn.nachweisAusgeben, DL.statistik.lohnkostenAblegen
- **Der Assistent ist die Tür, durch die ein Mensch fragt und Ja sagt: der Zwilling ruft sich nicht selbst auf und sagt nicht selbst Ja: höchstens Stufe 1** (5) : D4.assistent.auftragMitJa, D4.assistent.auftragsliste, D4.assistent.geste, D4.assistent.relais, D4.assistent.szenario
- **Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState): höchstens Stufe 1** (5) : D1.app.materialWoche, D1.app.personEntfernen, D1.app.tagDuplizieren, D1.app.wochenplanAufbauen, D1.einsatzsteuerung.schichtDetailPflegen
- **Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert: höchstens Stufe 1** (5) : DL.lohn.ausgleichFolgemonat, DL.lohn.konditionDatiertWirken, DL.lohn.lohnRechnen, DL.lohn.mindestGrundPflicht, DL.statistik.lohnkostenJeBaustelle
- **Das sieht nur, wer vor Ort ist: höchstens Stufe 1** (4) : projekte.ablauf.checkliste, projekte.ablauf.mehrleistungBestaetigen, projekte.ablauf.mehrleistungMelden, projekte.ablauf.mehrleistungTerrain
- **Das tut die Person selbst, mit ihren eigenen Worten: höchstens Stufe 1** (4) : D2.tagesbericht.uebergabeAbwesenheit, D2.tagesbericht.weitergabe, D2.tagesbericht.zielStandMelden, D4.zeitMeldung.reklamieren
- **Die Porte braucht die Identität des schreibenden Kontos aus der Ansicht (ich, Nachricht als Objekt): der Zwilling legt einen Entwurf vor: höchstens Stufe 2** (4) : D1.dispoteam.aufgabeGeben, D1.dispoteam.erinnerung, D1.dispoteam.showroomUebernahme, D4.chat.faktFaden
- **Ein Fakt vor Ort (Anwesenheit, Durchführung): nur wer dort war, stellt ihn fest: höchstens Stufe 1** (4) : D1.befehle.durchfuehrung, D1.befehle.materialAusgabe, D1.durchfuehrung.praesenzKontrolle, D4.antraege.checkinKorrigieren
- **Ein Fakt vor Ort (Anwesenheit, Ist-Zeit, Durchführung, Kontrolle): nur wer dort war, stellt ihn fest: höchstens Stufe 1** (4) : D4.zeitbefund.durchfuehrungBefund, D4.zeitbefund.istErfassung, D4.zeitbefund.korrektur, D4.zeitbefund.praesenzQualifizieren
- **Ein Fakt vor Ort (Schaden, Panne, Ausgabe, Verbrauch, Rückgabe, Schlüssel, Führerschein, TÜV): nur wer dort war, stellt ihn fest: höchstens Stufe 1** (4) : fahrgemeinschaft.ablauf.fahrerAusfall, fuhrpark.ablauf.reparaturAbschluss, material.ablauf.rueckgabe_pruefung, material.ablauf.uebergabe_nachsorge
- **Kein Vorführtermin ist gespeichert: Demodaten legt der Zwilling nicht ungefragt an: höchstens Stufe 1** (4) : D4.notifications.demoSeed, fahrgemeinschaft.ablauf.start, fuhrpark.ablauf.start, unterkunft.ablauf.demo
- **Die Porte nimmt einen Zustand oder Zugriff der offenen Ansicht (Fuhrpark-Stand, Repository, Befehl des Schirms): der Zwilling legt einen Entwurf vor: höchstens Stufe 2** (3) : D2.projektierung.besetzung, D2.projektierung.schichtAusPlan, D2.projektierung.wochenplan
- **Die Türen des Assistenten werden im offenen Fenster gebaut (Wochen, updateWeek): kein Schreibweg außerhalb: höchstens Stufe 1** (3) : D1.app.assistentMeldung, D1.app.assistentPlan, D1.app.josanHandeln
- **Handlung der Abteilung selbst: der Zwilling schreibt nicht in ihrem Namen: höchstens Stufe 1** (3) : D1.koordination.berichtHochmelden, D1.koordination.zielRueckmelden, D4.todo.berichtAnDieLeitung
- **Handlung eines Menschen (Mitarbeiter, Einsatzleitung): nur er: höchstens Stufe 1** (3) : D1.bestaetigung.istzeitNachholen, DL.lohn.kraftstoffNachreichenGutschrift, DL.zeitbefund.sakraMeldungFremd
- **Steuert, was der Zwilling allein darf (Dauerauftrag, Lernen, Netz-Motor, Regler des Netzes): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr: höchstens Stufe 1** (3) : D2.tagesbericht.ablaufFuehren, D2.tagesbericht.netzEskalationEinstellen, D4.assistent.lernen
- **Wie das Netz arbeitet, stellt nur die Leitung ein: höchstens Stufe 1** (3) : D2.tagesbericht.netzPauseFragt, D2.tagesbericht.netzSteuern, D2.tagesbericht.signalWegEinstellen
- **Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx): kein Schreibweg außerhalb: höchstens Stufe 1** (3) : D4.stammdaten.parameter, D4.stammdaten.sperrregel, D4.stammdaten.vorschauHorizont
- **„Gelesen“ ist ein Fakt: nur wer gelesen hat, meldet es: höchstens Stufe 1 ; Die Porte braucht die Identität des schreibenden Kontos aus der Ansicht (ich, Nachricht als Objekt): der Zwilling legt einen Entwurf vor: höchstens Stufe 2** (2) : D1.dispoteam.mitarbeiterFaden, D4.chat.dispoAntwortet
- **Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState): höchstens Stufe 1 ; Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1** (2) : D1.app.lnKlassisch, D1.app.planVersand
- **Die Antwort kam per Telefon oder WhatsApp zu einem Menschen: der Zwilling hat diesen Kanal nicht: höchstens Stufe 1** (2) : D1.app.abwesenheitTelefon, D1.bestaetigung.ablehnungKorrigieren
- **Die Porte nimmt ein ganzes Objekt der Ansicht (Kosten, Datev, Entscheidung, Befund, Fakt): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor: höchstens Stufe 2** (2) : D4.statistik.datevEinstellungen, D4.statistik.entscheidungVorschlag
- **Die Tür schreibt nie allein: der Schreiber ist der Zustand des offenen Fensters (App.jsx): höchstens Stufe 1** (2) : D1.abwesenheit.urlaubAenderungEntscheiden, D1.app.antragEntscheidung
- **Ein Fakt vor Ort (Check-in, Ankunft): nur wer dort war, stellt ihn fest: höchstens Stufe 1** (2) : D1.dispoteam.checkinKorrektur, D1.dispoteam.checkinPruefung
- **Eine Unterschrift oder ein Abzeichnen wird nie vertreten: höchstens Stufe 1** (2) : D1.ma.psaAusgabe, D4.phasec.checklistePruefen
- **Handlung des Mitarbeiters selbst: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (2) : D1.bestaetigung.wocheBestaetigen, D4.chat.maSchreibt
- **Kein Vorführtermin ist gespeichert: Demodaten legt der Zwilling nicht ungefragt an: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (2) : kraftstoff.ablauf.system, material.ablauf.system
- **Konten liest nur die Konten-Prüfung mit Admin-Zugang: höchstens Stufe 1** (2) : D4.stammdaten.kontenPflegen, D4.stammdaten.kontenPruefen
- **Krankmeldungen sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand: höchstens Stufe 1** (2) : D1.abwesenheit.krankAusDurchfuehrung, D1.app.krankmeldung
- **Rechnet auf dem Plan und den Kästen des offenen Fensters (PhaseCSchirme): kein Schreibweg ohne sie: höchstens Stufe 1** (2) : D4.phasec.akteUndCheckliste, D4.phasec.akteWaehlen
- **Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert: höchstens Stufe 1 ; Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb: höchstens Stufe 1** (2) : DL.lohn.pruefAnomalien, DL.vorschau.monatAbschlussFrist
- **Steuert den Zwilling selbst (KI-Schalter, Relais des Assistenten): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr: höchstens Stufe 1** (2) : D4.smart.kiSchalter, D4.smart.relaisFrage
- **Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1 ; Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1** (2) : D1.app.arbzgAusnahme, D1.app.kraftstoffAuswertung
- **„Gelesen“ ist ein Fakt: nur wer gelesen hat, meldet es: höchstens Stufe 1 ; Die Mitteilungen leben im Zustand des offenen Fensters (setMsgs, App.jsx): kein Schreibweg außerhalb: höchstens Stufe 1** (1) : D4.mitteilungen.maNachrichtBeantworten
- **Absender und Empfänger der Post richtet ein Mensch ein: höchstens Stufe 1** (1) : projekte.ablauf.lnVersandEinrichten
- **AU-Bescheinigungen sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand: höchstens Stufe 1** (1) : D4.dateien.auFreigeben
- **Braucht den Dialog und die Repositories der offenen Ansicht: kein Schreibweg außerhalb: höchstens Stufe 1** (1) : kraftstoff.ablauf.nachfassen
- **Braucht den Dialog und die Repositories der offenen Ansicht: kein Schreibweg außerhalb: höchstens Stufe 1 ; Die Porte nimmt einen Zustand oder Zugriff der offenen Ansicht (Fuhrpark-Stand, Repository, Befehl des Schirms): der Zwilling legt einen Entwurf vor: höchstens Stufe 2** (1) : unterkunft.ablauf.wochenplanBedarf
- **Braucht den Wochenplan, der nur im offenen Fenster liegt: höchstens Stufe 1** (1) : D4.stammdaten.funktionsKatalog
- **Braucht den Wochenplan, der nur im offenen Fenster liegt: höchstens Stufe 1 ; Die Prüfung der Adresse läuft nur aus der Ansicht: höchstens Stufe 1 ; Wird in der Stammdaten-Fiche des offenen Fensters gespeichert (setStammdaten, App.jsx): kein Schreibweg außerhalb: höchstens Stufe 1** (1) : D4.stammdaten.baustellenAdressen
- **Braucht die Vorlage des Dokuments, die nur das offene Dokument lädt: höchstens Stufe 1** (1) : D4.dateien.lnDigitalManager
- **Das Dokument geht mit seiner Vorlage (Gabarit) aus der Ansicht hinaus: kein Versand ohne sie: höchstens Stufe 1 ; Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor: höchstens Stufe 2** (1) : D2.ln.unterschrift
- **Das Dokument geht mit seiner Vorlage (Gabarit) aus der Ansicht hinaus: kein Versand ohne sie: höchstens Stufe 1 ; Eine Unterschrift oder ein Abzeichnen wird nie vertreten: höchstens Stufe 1** (1) : D4.phasec.dokumentVersand
- **Das eigene Wort schwärzt nur die Person selbst; es lässt sich nicht zurückholen: höchstens Stufe 1** (1) : D2.tagesbericht.datenschutzSelbst
- **Das PDF oder die Datei entsteht in der offenen Ansicht (Druckmotor, Gerät): ohne sie nichts abzulegen oder zu senden: höchstens Stufe 1** (1) : D2.projektierung.dossierAblegen
- **Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor: höchstens Stufe 2 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1 ; Die Berechnung läuft im Fenster gegen den Kartendienst (GeoLauf): kein Schreibweg ohne sie: höchstens Stufe 1** (1) : D1.einsatzsteuerung.entfernungsMatrix
- **Den Nachweis der Wirksamkeit bringt nur ein Mensch: ein Vorschlag: höchstens Stufe 2** (1) : D4.audit.nkWirksamkeitQm
- **Den richtigen Wert einer Richtigstellung kennt nur ein Mensch: höchstens Stufe 1** (1) : D4.verlauf.richtigstellen
- **Den Tausch entscheidet ein Mensch (automatischer Tausch von der Eigentümerin nicht freigegeben): höchstens Stufe 1** (1) : D4.antraege.tauschEntscheiden
- **Den Zeitraum speichert nur der Bildschirm der Rentabilität: er verteilt den Erlös der Rechnung auf die Baustellen: höchstens Stufe 1** (1) : D4.statistik.leistungszeitraum
- **Der Stand folgt schon der Quelle (ein angenommener LN kommt „bearbeitet“): höchstens Stufe 1 ; Die Liste aller Dateien wird hier nicht gelesen: höchstens Stufe 1** (1) : D4.dateien.datencenterStatus
- **Der Stand folgt schon der Quelle (startStatus): höchstens Stufe 1 ; Ob eine Quelle wieder offen ist, wird nicht festgehalten: höchstens Stufe 1** (1) : D4.datencenter.dokumentBearbeitung
- **Der Vorschlag entsteht in der Ansicht (FgVorschlaege): der Zwilling legt ihn vor: höchstens Stufe 2** (1) : D1.befehle.fahrgemeinschaft
- **Der Vorschlag kommt vom Zwilling selbst: Ja oder Nein sagt ein Mensch: höchstens Stufe 1** (1) : D2.tagesbericht.netzVorschlagEntscheiden
- **Der Wochenplan liegt nur im offenen Fenster: höchstens Stufe 1** (1) : D4.datencenter.vorschlaegeSuchen
- **Die Alarmierung nach §12 läuft immer, unabhängig von jeder Stufe: höchstens Stufe 1** (1) : D4.verwaltung.sicherheitsrisiko
- **Die Datei des Imports liegt nur in der Vorschau des offenen Fensters: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D1.app.excelImport
- **Die Datei des Imports liegt nur in der Vorschau des offenen Fensters: höchstens Stufe 1 ; Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState): höchstens Stufe 1** (1) : D1.einsatzsteuerung.wochePlanenUndSenden
- **Die Deckung rechnet nur die geöffnete Mitarbeiter-Akte: höchstens Stufe 1** (1) : D4.pflichten.deckung
- **Die Dublettenliste baut nur die Datencenter-Ansicht: höchstens Stufe 1 ; Keine sichere Regel: nur auf Wunsch: höchstens Stufe 1** (1) : D4.datencenter.dokumentSchicht
- **Die Eingabe ist eine ganze Tabelle (Gewichte, Leitlinien): ein Entwurf trägt nur einfache Werte: höchstens Stufe 2** (1) : D1.koordination.gfSteuerung
- **Die Erinnerung baut der Hook der offenen Ansicht (Lesestand der Liste): kein Schreiber außerhalb davon: höchstens Stufe 1 ; Eine Erinnerung schickt nur ein Mensch: höchstens Stufe 2** (1) : D2.anschlaege.erinnern
- **Die Erklärung ist die Aussage des Mitarbeiters: höchstens Stufe 1** (1) : D4.audit.nkErklaerungMa
- **Die Frage ist an einen Menschen gestellt: seine Antwort gibt nur er: höchstens Stufe 1** (1) : D4.smart.relaisAntwort
- **Die Glocke des Aushangs geht an Empfänger, die nur der Hook der offenen Ansicht kennt: der Zwilling legt einen Entwurf vor: höchstens Stufe 2** (1) : D2.anschlaege.aushangVeroeffentlichen
- **Die Inbetriebnahme entscheidet nur ein Mensch: höchstens Stufe 1** (1) : D4.demo.werksReset
- **Die Kandidaten liest nur die Zuordnungs-Ansicht: höchstens Stufe 1** (1) : D4.datencenter.zielZuordnen
- **Die Mitteilungen leben im Zustand des offenen Fensters (setMsgs, App.jsx): kein Schreibweg außerhalb: höchstens Stufe 1** (1) : D4.mitteilungen.anAlle
- **Die Porte braucht die Identität des schreibenden Kontos aus der Ansicht (ich, Nachricht als Objekt): der Zwilling legt einen Entwurf vor: höchstens Stufe 2 ; Eine Sprachnachricht nimmt ein Mensch mit dem Mikrofon auf: höchstens Stufe 1** (1) : D1.dispoteam.direktnachricht
- **Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor: höchstens Stufe 2** (1) : D2.ln.mahnen
- **Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor: höchstens Stufe 2 ; Die Datei wählt ein Mensch auf seinem Gerät: höchstens Stufe 1 ; Läuft schon selbst (planFolger, Rücksprung der Rechnung); der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D2.ln.selbstHochladen
- **Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2 ; Läuft schon selbst (Spiegel, Sperre oder Nummer des Servers): höchstens Stufe 1** (1) : DL.lohnsaetze.stundensaetzeSpeichern
- **Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2 ; Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert: höchstens Stufe 1** (1) : DL.lohn.rechnungsausgangImport
- **Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2 ; Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb: höchstens Stufe 1** (1) : DL.lohn.lohnExport
- **Die Stufen stellt nur der Chef: höchstens Stufe 1** (1) : D2.tagesbericht.netzStufenEinstellen
- **Die Tür erhöht nur die Mahnstufe; die Erinnerung selbst geht über WhatsApp und die Mitteilungen der Ansicht: höchstens Stufe 1** (1) : D1.bestaetigung.erinnern
- **Die Tür schreibt nie allein: der Schreiber ist der Zustand des offenen Fensters (App.jsx): höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D1.abwesenheit.entscheiden
- **Die Uhrzeit fragt die Tür beim Menschen ab (Termin-Dialog): ein Vorschlag: höchstens Stufe 2** (1) : D1.abwesenheit.gespraechTermin
- **Die Unfallmeldung ist eine persönliche, gesetzliche Erklärung: höchstens Stufe 1 ; Die Verknüpfung entsteht beim Senden der Krankmeldung: höchstens Stufe 2** (1) : D4.arbeitsunfall.melden
- **Diese alte Karte gibt es nicht mehr; die Verteilung steht im Regler: höchstens Stufe 1** (1) : D2.tagesbericht.verteilungAlt
- **Ein abgelehnter LN wird korrigiert und neu gesendet: höchstens Stufe 1 ; Geld und ohne Rückweg: die Zuordnung lebt im Wochenplan des offenen Fensters: höchstens Stufe 1** (1) : D4.dateien.lnRueckbau
- **Ein abgeschlossener Monat wird nur von einem Menschen mit Grund geändert: höchstens Stufe 1** (1) : D4.zeitbefund.nachtrag
- **Ein Betrag wird nur von einem Menschen erfasst: höchstens Stufe 1 ; Braucht einen Grund von einem Menschen: höchstens Stufe 1** (1) : D4.verwaltung.kosten
- **Ein Fakt vor Ort (Anwesenheit, Durchführung): nur wer dort war, stellt ihn fest: höchstens Stufe 1 ; Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor: höchstens Stufe 2 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D1.durchfuehrung.feststellen
- **Ein Fakt vor Ort (Anwesenheit, Durchführung): nur wer dort war, stellt ihn fest: höchstens Stufe 1 ; Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1** (1) : D1.app.materialLager
- **Ein nicht eingestellter Kunde wird nie vermutet: höchstens Stufe 1** (1) : D4.verwaltung.kundenStamm
- **Ein Paket entsteht erst beim Herunterladen: höchstens Stufe 1** (1) : D4.datencenter.nachweisPaket
- **Ein Passwort darf der Zwilling weder kennen noch vergeben: höchstens Stufe 1** (1) : D1.app.passwortAendern
- **Ein Vertrag oder eine Bewerbung ist in der App nicht erfasst: höchstens Stufe 1 ; Den Wert kennt nur ein Mensch: höchstens Stufe 2 ; Konten liest nur die Konten-Prüfung mit Admin-Zugang: höchstens Stufe 1 ; Braucht den Wochenplan, der nur im offenen Fenster liegt: höchstens Stufe 1** (1) : D4.stammdaten.neueinstellung
- **Ein Vorschlag des Zwillings wird von einem Menschen abgelehnt: der Zwilling lehnt sich nicht selbst ab: höchstens Stufe 1** (1) : D1.app.optimierung
- **Eine Abwesenheit über einen Zeitraum ist ein Fakt; Krankheit sind Gesundheitsdaten (Art. 9 DSGVO): nur von Hand: höchstens Stufe 1** (1) : D4.zeitbefund.abwesenheitZeitraum
- **Eine Audit-Probe ist ein Fakt vor Ort: nur wer sie genommen hat, legt sie ab: höchstens Stufe 1** (1) : D4.smart.radarAblage
- **Eine Meldung ist ein Akt des Mitarbeiters: höchstens Stufe 1** (1) : D4.audit.nkMeldungMitarbeiter
- **Eine persönliche Angabe (Status, Name, Stimme, Zusage, Bestätigung) gibt nur die Person selbst: höchstens Stufe 1** (1) : D1.dispoteam.namenVerwalten
- **Eine persönliche Angabe (Status, Name, Stimme, Zusage, Bestätigung) gibt nur die Person selbst: höchstens Stufe 1 ; Push erlaubt nur das Gerät des Menschen (Berechtigung des Browsers): höchstens Stufe 1** (1) : D1.dispoteam.profil
- **Eine Unterschrift leistet nur ein Mensch: höchstens Stufe 1 ; Braucht die Vorlage des Dokuments, die nur das offene Dokument lädt: höchstens Stufe 1** (1) : D4.dateien.dokumentSakra
- **Eine Unterschrift wird nie vertreten: höchstens Stufe 1** (1) : D4.verwaltung.psaAusgabeUnterschrift
- **Einen Auftrag nimmt nur die Geschäftsführung an: höchstens Stufe 1** (1) : projekte.ablauf.machbarkeitAnnehmen
- **Einen Auftrag schreibt ein Mensch: höchstens Stufe 1** (1) : D2.tagesbericht.auftragGeben
- **Einen neuen Ablauf entwirft die Leitung; gestartet wird er danach vom Ereignis: höchstens Stufe 1** (1) : D2.tagesbericht.ablaufEinrichten
- **Einen Schlüssel (Geheimnis) einer Schnittstelle darf der Zwilling weder kennen noch setzen: höchstens Stufe 1** (1) : kraftstoff.ablauf.lexofficeSchluessel
- **Endgültiges Löschen geschieht nur in der Speicher-Ansicht: höchstens Stufe 2 ; Die Listen (LN, AU, Lohn) rechnet nur die Speicher-Ansicht des offenen Fensters: kein Schreibweg ohne sie: höchstens Stufe 1** (1) : D4.dateien.speicherFreigeben
- **Entfernen läuft in der Stammdaten-Fiche des offenen Fensters (App.jsx): ein Vorschlag, kein Schreibweg außerhalb: höchstens Stufe 2 ; Teil der Geste „Entfernen“, die in der Stammdaten-Fiche des offenen Fensters läuft (App.jsx): höchstens Stufe 1 ; Teil der Geste „Entfernen“, die in der Stammdaten-Fiche des offenen Fensters läuft (App.jsx); kein eigener Lohn-Schreibweg: höchstens Stufe 1** (1) : D4.stammdaten.austritt
- **Entscheidung der Geschäftsführung: nur von Hand: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D1.koordination.berichtGfVerwalten
- **Folgt dem Plan des offenen Fensters (PlanEdit, App.jsx): kein Schreibweg außerhalb: höchstens Stufe 1** (1) : D4.chat.faedenVerschieben
- **Folgt schon dem Geld-Autopiloten (Freigabe ab Stufe 4, unverändert): höchstens Stufe 1** (1) : D2.ln.tankbeleg
- **Freigeben kann nur das Qualitätsmanagement: höchstens Stufe 1** (1) : projekte.ablauf.qmFreigabe
- **Gelesen hat es nur, wer es gelesen hat: höchstens Stufe 1** (1) : D2.tagesbericht.hinweisBestaetigen
- **Gelesen oder gesehen hat es nur, wer es gelesen hat: höchstens Stufe 1** (1) : D1.koordination.befundWiederkehr
- **Gelöscht wird nie von selbst: das macht ein Mensch mit Grund: höchstens Stufe 1** (1) : projekte.ablauf.projektLoeschen
- **Gesundheitsdaten (Art. 9 DSGVO): nur von Hand: höchstens Stufe 1** (1) : D4.verwaltung.medizinisch
- **Kein Einspruch gegen ein Schließen wird erfasst: höchstens Stufe 1** (1) : D4.datencenter.zeigerWiederOeffnen
- **Kein Vorführtermin ist gespeichert: höchstens Stufe 1** (1) : D4.demo.globaleDemo
- **Keine Eingangsliste: ein LN kommt nur über das Hochladen: höchstens Stufe 1 ; Die Zuordnung lebt im Wochenplan des offenen Fensters: höchstens Stufe 1** (1) : D4.dateien.lnPostfachAblage
- **Läuft schon selbst (Datenpflege); der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1 ; Wie im Ablauf „Nachweis-Ablauf“ (ein Fall, ein Vorgang): höchstens Stufe 1 ; Die Daten eines Dokuments trägt nur ein Mensch ein: höchstens Stufe 1** (1) : D4.verwaltung.dokumentAblauf
- **Läuft schon selbst (Folge einer genehmigten Nachmeldung, zeitMeldung/folge.js); der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D4.zeitMeldung.folge
- **Läuft schon selbst (Spiegel, Sperre oder Nummer des Servers): höchstens Stufe 1 ; Handlung eines Menschen (Mitarbeiter, Einsatzleitung): nur er: höchstens Stufe 1** (1) : DL.lohn.abrechnungAblegen
- **Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1 ; Eine schriftliche Vereinbarung kennt nur ein Mensch: höchstens Stufe 1** (1) : D4.verwaltung.uebertragVerfall
- **Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1 ; Handlung des Mitarbeiters selbst: höchstens Stufe 1** (1) : D4.notifications.sitzungZustellung
- **Läuft schon von selbst bis zum Entwurf; übernehmen kann ihn nur die Leitung: höchstens Stufe 1** (1) : D2.tagesbericht.netzLernen
- **Läuft schon von selbst, wenn der Kontrollbogen offen ist: höchstens Stufe 1** (1) : projekte.ablauf.kontrolleVorbereiten
- **Läuft schon von selbst: das Zurücknehmen einer Schicht holt ihre Hinweise zurück: höchstens Stufe 1** (1) : D4.rueckgaengig.schichtAvis
- **Läuft schon von selbst: der Check-in legt den Vorschlag an, ein Mensch entscheidet: höchstens Stufe 1** (1) : D2.notation.puenktlichkeitVorschlag
- **Läuft schon von selbst: der Punktabzug folgt der Feststellung und geht mit ihrer Korrektur zurück: höchstens Stufe 1** (1) : D2.notation.durchfuehrungMalus
- **Läuft schon von selbst: die Glocke kommt, wenn der Rest unter die Schwelle fällt: höchstens Stufe 1** (1) : projekte.ablauf.lvVerbrauchAlarm
- **Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Den Inhalt kennt nur ein Mensch: der Zwilling legt einen Entwurf vor: höchstens Stufe 2** (1) : D1.app.unterkunftBedarf
- **Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D1.app.wocheAnlegen
- **Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1 ; Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState): höchstens Stufe 1** (1) : D1.app.wocheKopieren
- **Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1** (1) : D1.app.kontingentFreigabe
- **Leert alle Bewegungen und Rückgaben: nur von Hand, mit Grund und dem Wort ZURÜCKSETZEN: höchstens Stufe 1** (1) : material.ablauf.uebergabe_nachsorge.chefin
- **Nach 30 Tagen räumt schon der tägliche Lauf des Servers: höchstens Stufe 1** (1) : D4.papierkorb.endgueltig
- **Ob die WhatsApp-Nachricht wirklich ging, weiß nur, wer sie geschickt hat: höchstens Stufe 1** (1) : D1.einsatzsteuerung.planPerWhatsapp
- **Ob ein Löschen ein Irrtum war, erkennt nur ein Mensch: höchstens Stufe 1** (1) : D4.papierkorb.zurueckholen
- **Ob eine Nachricht aus „Alle“ weg muss, entscheidet nur ein Mensch der Leitung: höchstens Stufe 1** (1) : D4.chat.alleModeration
- **Ob Geld eingegangen ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein: höchstens Stufe 1** (1) : D2.ln.zahlungseingang
- **Ob Geld eingegangen oder gezahlt ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein: höchstens Stufe 1 ; Ein Fakt vor Ort (Schaden, Panne, Ausgabe, Verbrauch, Rückgabe, Schlüssel, Führerschein, TÜV): nur wer dort war, stellt ihn fest: höchstens Stufe 1** (1) : unterkunft.ablauf.kautionSchluessel
- **Preise und Machbarkeit gibt ein Mensch ein; das Projekt selbst legt « Projekt aus dem Wochenplan anlegen » an: höchstens Stufe 1** (1) : projekte.ablauf.projektAnlegenMachbarkeit
- **Punkte von Hand bucht ein Mensch, der den Vorfall kennt: höchstens Stufe 1** (1) : D2.notation.objektivePunkte
- **Rechnet das offene Cockpit selbst (Momentaufnahme, Alarme): kein Schreibweg außerhalb: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D4.smart.bilanzWochenbild
- **Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert: höchstens Stufe 1 ; Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2** (1) : DL.lohn.bueroMonatUebernehmen
- **Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert: höchstens Stufe 1 ; Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2 ; Läuft schon selbst (Spiegel, Sperre oder Nummer des Servers): höchstens Stufe 1** (1) : DL.lohn.azkMonatsentscheid
- **Rechnet der Lohnmotor selbst (Lohn, Abzüge, AZK, Ausgleich): läuft schon, die Berechnung bleibt unverändert: höchstens Stufe 1 ; Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb: höchstens Stufe 1 ; Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2** (1) : DL.lohn.lohnmonatAbrechnen
- **Rückgängig ist eine menschliche Wahl: höchstens Stufe 1** (1) : D4.rueckgaengig.archivRueckgaengig
- **Steuert, was der Zwilling allein darf (Dauerauftrag, Lernen, Netz-Motor, Regler des Netzes): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr: höchstens Stufe 1 ; Der Assistent ist die Tür, durch die ein Mensch fragt und Ja sagt: der Zwilling ruft sich nicht selbst auf und sagt nicht selbst Ja: höchstens Stufe 1** (1) : D4.assistent.dauerauftragGeraet
- **Steuert, was der Zwilling allein darf (Dauerauftrag, Lernen, Netz-Motor, Regler des Netzes): das stellt nur ein Mensch ein — sonst bremst der Regler nicht mehr: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D5.assistent.dauerauftragVorbereiten
- **Teil der menschlichen Geste „Entfernen“: höchstens Stufe 1** (1) : D4.verwaltung.austrittDokumente
- **Um Geld bittet nur die Person selbst: höchstens Stufe 1** (1) : D4.antraege.vorschussStellen
- **Unterschreiben kann nur ein Mensch: höchstens Stufe 1** (1) : projekte.ablauf.projektDokuUnterschrift
- **Verträge und Mengen trägt ein Mensch ein; der Alarm läuft von selbst: höchstens Stufe 1** (1) : projekte.ablauf.lvLoseFuehren
- **Was der Auftraggeber sagt oder bekommt, geht durch einen Menschen: höchstens Stufe 1** (1) : projekte.ablauf.nachtragEntscheiden
- **Welche Baustellen zu einer Akte gehören, entscheidet ein Mensch: höchstens Stufe 1** (1) : projekte.ablauf.akteAnlegen
- **Wie im Ablauf „Austritt“ der Stammdaten (ein Fall, ein Vorgang): höchstens Stufe 1** (1) : D4.verwaltung.austritt
- **Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1 ; Die Datei wählt ein Mensch auf seinem Gerät: höchstens Stufe 1** (1) : D1.app.meinZugang
- **Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1 ; Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an: höchstens Stufe 1** (1) : D1.app.ersterStart
- **Wird über einen Zustand des offenen Fensters geschrieben (App.jsx: setFin, updateWeek, setStammdaten …): kein Schreibweg außerhalb: höchstens Stufe 1 ; Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie: höchstens Stufe 1 ; Der Versand braucht den Nachrichten- und WhatsApp-Zustand des offenen Fensters (setMsgs, setWaState): höchstens Stufe 1** (1) : D1.app.zwilling
- **Wirkt schon im Ablauf „Planung nach Vertrag“ (ein Fall, ein Vorgang): hier nur das Signal: höchstens Stufe 1** (1) : D1.stammdaten.wochenkontingentSetzen
- **Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb: höchstens Stufe 1 ; Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2** (1) : DL.lohn.einstellungSetzen
- **Zeigt das offene Lohn-Fenster selbst (Hinweis, Vorschau, Nachweis): kein Schreibweg außerhalb: höchstens Stufe 1 ; Die Porte nimmt ein ganzes Objekt der Lohn-Ansicht (Kondition, Einstellung, Kalender, Export): der Zwilling schlägt vor: höchstens Stufe 2 ; Läuft schon selbst (Spiegel, Sperre oder Nummer des Servers): höchstens Stufe 1** (1) : DL.lohn.monatAbschluss

## Der Zwilling könnte es, es fehlt noch etwas (12)

- **Eine überfällige Frist erinnert niemanden : dafür gibt es noch keine Tür** (1) : D2.tagesbericht.fristErledigen (Frist erledigen)
- **Der Zeitpunkt wird gerechnet, eine eigene Tür zum Erinnern an diesem Zeitpunkt fehlt** (1) : D5.bestaetigung.erinnerungUndRisiko (Unbestätigte Schichten: Risiko und richtiger Erinnerungszeitpunkt)
- **Nur bei offenem Bildschirm : es fehlt der Takt am Server** (2) : D5.diagnose.vorhersageFesthalten (Wochenvorhersage festhalten und später gegen Ist legen), D5.zwillingRegler.prognoseFotoMerken (Tägliches Prognosefoto (Deckung, Abwesenheit) speichern und mit Ist vergleichen)
- **Der Fund ist da, die Tür « neu zusammensetzen » allein fehlt ; der Knopf steht im Zwilling** (1) : D5.fahrgemeinschaft.neuZusammensetzen (Absage oder Planänderung: Fahrgemeinschaft neu zusammensetzen)
- **Nach einer Absage startet die nächste Person noch nicht allein** (1) : D5.ketten.ersatzAbgelehnt (Ersatz hat abgelehnt - naechster Ersatz)
- **Nur bei offenem Leitstand : es fehlt der Takt am Server** (2) : D5.leitstand.vorwarnungMelden (Vorwarnung vor einer Fristabweichung (heute/morgen)), D5.leitstand.wocheSichernUndLernen (Wochenabschluss: Vorwoche in die Historie, Prognose der nächsten Woche, fünfte Schleife schlägt ein Gesamt-Soll vor)
- **Das Risiko wird gezeigt, die Tür zum Erinnern fehlt** (1) : D5.q2.aushangRisiko (Aushang nicht gelesen + geplante Schicht in 14 Tagen -> Risiko sichtbar machen)
- **Der Verzug wird gezeigt, die Tür zum Erinnern fehlt** (1) : D5.zwillingRegler.ablaufKontrolle (Ablauf-Kontrolle: Schritt in Verzug, übersprungen, Träger abwesend ohne Vertretung)
- **Der fehlende Nachweis zum Nachtrag wird noch nicht allein angefordert** (1) : projekte.ablauf.nachtragNachweisTerrain (LN / Nachweis zum Nachtrag beifügen (LN-Management))
- **Am Ende der Woche könnte die Dokumentation allein entstehen : es fehlen Takt und Tür** (1) : projekte.ablauf.projektDoku (Projekt-Dokumentation erzeugen)

## Geschieht laut Katalog schon ohne Klick (Server oder offene App ; nicht einzeln nachgemessen), ohne Tür im Register (36)

- **Folgt der Löschung der Baustelle** (1) : D4.dateien.baustelleArchiv
- **Der Server und die offene App erinnern den Träger** (1) : D4.todo.fristErinnerung
- **Wird beim Öffnen des Antrags gerechnet** (1) : D5.antraege.tauschPruefen
- **Nach der Genehmigung, wenn die Stufe der Planung es sagt** (1) : D5.autopilotPlanung.tauschImPlanEintragen
- **Die offene App handelt nach der Stufe des Reglers** (1) : D5.band.bandHandeln
- **Aus der Nachricht wird von selbst ein Fall** (1) : D5.chat.problemGemeldet
- **Ein neues Dokument schließt die Anfrage** (1) : D5.datencenter.anfrageErledigen
- **Jeder Fehler geht von selbst ans Journal** (1) : D5.diagnose.clientFehlerMelden
- **Folgt dem Geld-Autopiloten, der aus bleibt** (1) : D5.geld.tankbelegZuordnungArchiv
- **Den Ersatz plant der Zwilling über die Ersatzkette, wenn seine Stufe es sagt** (1) : D5.ketten.ersatzVorbereiten
- **Die Glocke kommt vom Server ; bestätigen muss ein Mensch** (1) : D5.ln.ruecklaufSignal
- **Die offene App misst von selbst** (1) : D5.messung.stundenAbgleich
- **Jede Glocke wird vom Server zugestellt** (1) : D5.notify.glockeZustellen
- **Der Server erinnert nach sieben Tagen** (1) : D5.psa.ausgabeUnterschrift
- **Die Rangliste wird von selbst gerechnet** (1) : D5.q2.abwesenheitErsatz
- **Innerhalb der Grenzen, die die Leitung gesetzt hat** (1) : D5.regler.stufe5Schwellen
- **Jede Nacht am Server** (2) : D5.system.sicherungTaeglich, D5.verlauf.archivKopieTaeglich
- **Der Vorschlag steht schon da ; abgeben tut die Person** (1) : D5.tagesbericht.vorbelegen
- **Der Server kündigt an, wartet 24 Stunden und zieht zurück** (1) : D5.terrain.anforderungSchliessen
- **Der Vorschlag entsteht von selbst** (1) : D5.verhalten.abwesenheitErsatz
- **Erscheint von selbst bei der Geschäftsführung** (1) : D5.verhalten.arbeitsunfallAnGf
- **Ein gespeichertes Dokument schließt die Anforderung** (1) : D5.verwaltung.anforderungErfuellt
- **Erscheint von selbst ; das Dokument wird schon allein angefordert** (1) : D5.vorausblick.nachweisVorEinsatz
- **Das Ereignis entsteht von selbst** (5) : D5.zustand.aufnahme, D5.zustand.baustellenende, D5.zustand.lnAbgelehnt, D5.zustand.nachweisAblauf, D5.zustand.neuerAuftrag
- **Der Fund entsteht von selbst** (1) : D5.zustand.ausfallSchichtOffen
- **Der hochgeladene Nachweis schließt die Anforderung** (1) : D5.zustand.lnPlanUpload
- **Die offene App meldet von selbst** (1) : D5.zustand.sinneFaktenMelden
- **Wird von selbst gezeigt** (1) : D5.zwillingMa.kettenbruchErkennen
- **Das Netz startet je nach Stufe oder wartet auf das Ja** (1) : D5.zwillingRegler.ereignisStartAnzeige
- **Alle Arbeitsplätze lesen von selbst neu** (1) : D5.zwillingRegler.katalogVerteilungSofort
- **Folgt dem Senden des Plans** (1) : D5.zwillingRegler.planGesendetNachziehen

## Nur ein Mensch kann es, ohne Tür im Register (42)

- **Seine Stellungnahme schreibt der Mitarbeiter** (1) : D2.notation.stellungnahmeBeantworten
- **Ob ein Schritt getan ist, sagt, wer ihn getan hat** (2) : D2.tagesbericht.ablaufSchritt, D2.tagesbericht.netzSchrittErledigen
- **Quittieren heißt : die Person hat es gelesen** (1) : D2.tagesbericht.auftragAnnehmen
- **Eine Antwort schreibt die Person** (1) : D2.tagesbericht.dialogAntworten
- **Die Rückmeldung schreibt die Geschäftsführung** (1) : D2.tagesbericht.dialogGF
- **Den Tagesbericht schreibt die Person ; er wird schon vorbelegt** (1) : D2.tagesbericht.tagesberichtSchreiben
- **Die Übergabe schreibt, wer die Funktion hat ; die Glocken gehen schon von selbst** (1) : D2.tagesbericht.uebergabe
- **Die Vertretung bestätigt, dass sie gelesen hat** (1) : D2.tagesbericht.uebergabeUebernehmen
- **Absagen kann nur die Vertretung selbst** (1) : D2.tagesbericht.vertretungAbsagen
- **Wer vertritt, entscheidet die Leitung** (3) : D2.tagesbericht.vertretungRegeln, D5.zwillingRegler.ausfallVertretungRegeln, D5.zwillingRegler.vertretungVorschlag
- **Ziele setzt die Leitung** (1) : D2.tagesbericht.zieleFuehren
- **Ein Gespräch führen zwei Menschen** (2) : D2.tagesbericht.zielgespraech, D2.tagesbericht.zielgespraechPerson
- **« Gesehen » heißt : die Person hat es gesehen** (1) : D4.zeitbefund.blick
- **Einen Nachtrag mit Betrag schreibt ein Mensch ; der Hinweis erscheint von selbst** (1) : D5.bilanz.nachtragNoetig
- **Glocken zieht der Administrator nach Rückfrage zurück** (1) : D5.diagnose.meldungenOhneEmpfaengerZurueckziehen
- **Eine Lehre schreibt, wer sie erlebt hat** (1) : D5.erfahrung.lehreFesthalten
- **Lexoffice geht nie allein : ein Mensch gibt frei** (1) : D5.geld.lexofficeFreigabe
- **Eine Probe beginnt ein Mensch** (1) : D5.ketten.auditProbe
- **Eine neue Person nimmt ein Mensch auf** (1) : D5.ketten.aufnahme
- **Das Ende einer Baustelle sagt ein Mensch** (1) : D5.ketten.baustellenende
- **Ob ein Auftrag angenommen wird, entscheidet ein Mensch** (1) : D5.ketten.neuerAuftrag
- **Die Wahl der Leitung** (1) : D5.leitstand.ausnahmeOption
- **Welcher Hebel gezogen wird, wählt die Leitung ; gemessen wird von selbst** (1) : D5.leitstand.engpassRegelschleife
- **Ein Konto legt der Administrator an ; der Fall entsteht von selbst** (1) : D5.q1.kontoFehlt
- **Ein Szenario übernimmt die Leitung** (3) : D5.regler.szenarioUebernehmen, D5.zwillingRegler.fgSzenarioUebernehmen, D5.zwillingRegler.szenarioImPlanUebernehmen
- **Das Ja der Leitung** (1) : D5.tagesbericht.naturAlleBestaetigen
- **Zurücknehmen will ein Mensch** (1) : D5.verlauf.rueckweg
- **Welcher Auftrag geprüft wird, wählt ein Mensch** (1) : D5.zwilling.machbarkeitPruefen
- **Ein neues Soll setzt die Leitung** (1) : D5.zwillingRegler.monatsSollLernen
- **Eine neue Schwelle setzt die Leitung** (1) : D5.zwillingRegler.schwellenLernen
- **Eine Störung meldet, wer sie sieht** (1) : D5.zwillingRegler.stoerungMelden
- **Bei mehreren Akten wählt ein Mensch** (1) : projekte.ablauf.akteWaehlen
- **Was auf der Baustelle zu sehen ist, trägt ein, wer dort war** (1) : projekte.ablauf.kontrolleErfassen
- **Geht an den Auftraggeber : nie allein** (1) : projekte.ablauf.lnVersand
- **Nachtrag und Geld : nur von Hand** (1) : projekte.ablauf.nachtragAbrechnen
- **Den Nachtrag entscheidet die Geschäftsführung** (1) : projekte.ablauf.nachtragEntscheidungGF

## Noch nicht angesehen (0)

