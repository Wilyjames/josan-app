# 160 questions de direction sur la version de S2 (c4/… @ 66ccff42e23, contient le train 55)

Z0, 25.12.2026, 19:57. Clé du lecteur éteinte, sans IA, chaque valeur comparée à la base inventée.

| | répond juste | question utile | répond à côté | ouvre un écran | rien |
|---|---|---|---|---|---|
| 80 déjà vues (a, b) | 76 (95 %) | 3 | 1 | 0 | 0 |
| **80 jamais vues (e, f)** | 31 (39 %) | 4 | 36 | 0 | 9 |
| dont tapées | 19 sur 40 | 0 | 15 | 0 | 6 |
| dont comme le micro | 12 sur 40 | 4 | 21 | 0 | 3 |

À lire avec soin : les 80 neuves sont plus dures que celles du train 54 (32 questions de jours au lieu de 20), donc 39 % ne veut pas dire que Wily a reculé depuis 58 %. Ce que ça montre : les phrases listées sont réparées, pas encore leur cause.

| sujet (jamais vues) | justes |
|---|---|
| jours | 9 sur 32 |
| personnes | 8 sur 10 |
| Baustellen | 3 sur 12 |
| argent | 3 sur 12 |
| véhicules | 4 sur 6 |
| divers | 4 sur 8 |

## Les causes, la plus grosse d'abord

1. **« Quel jour », « la dernière fois », « le premier jour », « à partir de quand »** : la question attend une DATE, Wily rend la liste d'une journée ou le mois (e3, e4, e5, e12, e13, f2, f4, f5, f7, f13, f14).
2. **Le détail dit est perdu** : « Diese Antwort sagt nichts zu … » s'affiche, mais la réponse est donnée pour toute la société (e27, f2, f13). Ou la Baustelle est comprise et la réponse parle d'autre chose (e25, f23, f24, f27).
3. **Le plus, le moins, la comparaison** : « mehr als letzten Samstag », « am längsten », « am öftesten », « am wenigsten gefahren », « höchster Stundenlohn » (e10, e15, e32, f15, f24, f36).
4. **La phrase de secours sur les Ist-Zeiten** (« Ob im Dezember noch Ist-Zeiten offen sind, sehe ich hier nicht ») sort pour des questions qui n'en parlent pas : 4 fois en deux passages (e32, f23, et avant c21, N4.70).
5. **Argent sans réponse** : dernière somme reçue, total reçu en décembre, offres sans réponse, total des Zuschläge, Nachtrag (e33, f28, f31, f32, f33).
6. **« Hat jeder die letzte Mitteilung gelesen »** : le nom de ceux qui ont confirmé l'Aushang est dans la base, Wily donne les messages au bureau (e39, f39).
7. **« am 17. … passiert / krank gemeldet »** lu 17.01.2027 au lieu du 17.12.2026 (e8, f16) : **réparé par Z0**, c4/z0-allgemein-1225 @ 6cc5afc96ba, à prendre dans un train.

Pas sûr : la facture M-77 (f29) est dans state:finanzen, pas dans rechnungsausgang ; il faut dire laquelle des deux listes fait foi.

## Les ratés parmi les 80 jamais vues (maintenant vues)

| n° | métier | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|
| e3 | einsatzleiter | wann sind wir wieder in musterstadt | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: Freitag 25.12., 07:00 Uhr |
| e4 | chefin | An welchem Tag im Dezember waren am wenigsten Leute auf Arbeit? | lesen | Nicht verstanden; wahr: je 2 Leute an den Wochenenden 5./6., 12./13., 19./20.12. |
| e5 | chefin | wann war gestern der letzte fertig | lesen | Monatsabschluss statt Feierabend; wahr: Probeheim-Nachtschicht bis 06:00 am 24.12., Arvid, Elif, Falk |
| e8 | chefin | is am 17. irgendwas passiert auf arbeit | daten | Nimmt 17.01.2027 statt 17.12.2026; am 17.12. ist nichts gemeldet |
| e10 | chefin | Sind diesen Samstag mehr Leute draußen als letzten Samstag? | lesen | Nur Liste zum 19.12., kein Vergleich; wahr: 2 und 2, also gleich viele |
| e11 | chefin | war heut nicht im büro, hab ich was verpasst | lesen | Nicht verstanden, Vorschlag Büro-Abrechnung ohne Bezug |
| e12 | chefin | an welche tage joris war krank november | lesen | Karte zu heute statt Kranktage im November; wahr: keine Krankmeldung von Joris eingetragen |
| e13 | einsatzleiter | bruno nächste woche welche tag frei | lesen | Nennt Arbeitstage statt freier Tage; wahr: frei Samstag 02.01. und Sonntag 03.01. |
| e15 | chefin | wer hat am 16.12 am längsten gschafft | lesen | Lange Planliste statt längster Arbeitszeit; wahr: alle gleich, je 7,5 Stunden |
| e16 | chefin | letztes wochende wo warn wir da überal | daten | Nimmt heute statt 19./20.12.; wahr: nur Übungstal Tunnel |
| e17 | chefin | als was is der sandmark eigentlich angestellt | lesen | Nicht verstanden; hinterlegt sind 150 SA und 100 SI |
| e23 | chefin | baustellen ohne verantwortlichen gibts da welche | lesen | Offene Maßnahmen statt Verantwortliche; wahr: bei keiner Baustelle ist einer eingetragen |
| e24 | chefin | Welche Baustellen haben wir dieses Jahr abgeschlossen? | lesen | Lohn-Monatsabschluss November statt beendeter Baustellen; wahr: keine beendet, alle aktiv |
| e25 | einsatzleiter | probeheim nur nachts oder a tagsüber | lesen | Nicht verstanden; wahr: nur Nachtschichten 22:00-06:00 |
| e27 | chefin | modellingen wieviel mann im schnitt am tag | daten | 8,6 gilt für die ganze Firma; wahr für Modellingen Hbf: 2 Leute am Tag |
| e31 | chefin | nachtzuschlag wieviel prozent zahlen wir da | lesen | Anteil der Nachtstunden (21 Prozent) statt Zuschlag; wahr: kein Nachtzuschlag eingetragen |
| e32 | chefin | wer hat bei uns den höchsten stundenlohn | lesen | Offene Ist-Zeiten statt Stundenlohn; wahr: Linus Tannreich, 21,00 € als 300 SAS |
| e33 | chefin | wann kam das letzte geld von fwd | lesen | Nicht verstanden; wahr: keine Rechnung und keine Zahlung von Fwd eingetragen |
| e35 | einsatzleiter | kombi 4 letzter werkstat besuch | lesen | Allgemeine Fahrzeugdaten statt Werkstatt; wahr: für Kombi 4 kein Werkstattbesuch eingetragen |
| e39 | einsatzleiter | ham alle die letzte mitteilung glesen | wert | Nennt ungelesene Nachrichten ans Büro; wahr: letzten Aushang hat nur Enno Sandmark bestätigt |
| e40 | chefin | wer hat dies jahr noch gar kein urlaub genommen | lesen | Nennt, wer Urlaub nahm; wahr: alle außer Nico Versuch, der bis heute 3 statt 5 Tage |
| f2 | chefin | wann haben wir das letzte mal an einem sonntag gearbeitet | lesen | Zeigt Donnerstag 24.12. statt des letzten Sonntags; wahr: 20.12.2026, Übungstal Tunnel, 2 Personen |
| f4 | chefin | an welchem tag war letzte woche am wenigsten los also ich mein wo waren die wenigsten leute auf schicht | daten | Zeigt laufende KW 52 statt KW 51; wahr: 19.12. und 20.12. mit je 2 Personen |
| f5 | chefin | ab wann ist der piet entwurf wieder aus dem urlaub zurück | lesen | FRAGEKARTE Antrag stornieren statt Antwort; wahr: kein Urlaub, krank bis 25.12. |
| f7 | einsatzleiter | der enno sand mark an welche tage könnt ich den nächste woche noch irgendwo hin stecken | lesen | Nicht verstanden, beide Vorschläge treffen nicht; wahr: frei am 02.01. und 03.01.2027 |
| f11 | chefin | alors äh was ist heute seit mittag alles passiert in die app ich war nämlich nicht im büro | lesen | Nennt eigene fällige Aufgaben statt der Ereignisse seit Mittag |
| f12 | einsatzleiter | bis wie viel uhr müssen die leute am 30 in bei spiel hausen bleiben | daten | Hält Beispielhausen für eine Person; wahr: Schicht am 30.12. endet um 15:00 |
| f13 | chefin | nu welcher tag is denn im neuen jahr der erste wo wir wieder raus machen auf de baustelle | lesen | Neue Baustellen in KW 52 statt erster Arbeitstag; wahr: 01.01.2027 mit 8 Personen |
| f14 | einsatzleiter | an welchen tagen in ka we eins hab ich in modelling hbf noch keine sicherungs auf sicht stehen | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: 07.01. bis 10.01. ohne Aufsicht, 04.–06.01. Sverre Morgental |
| f15 | chefin | sind am samstag den 9 januar mehr leute im einsatz als am samstag davor | wert | Nur 09.01. mit 2 Personen, Vergleich fehlt; wahr: 02.01. ebenfalls 2, also gleich viele |
| f16 | chefin | wer hat sich denn am sechzehnten äh quatsch am siebzehnten krank gemeldet | daten | Nimmt 17.01.2027 statt 17.12.2026; wahr: auch am 17.12. keine Krankmeldung |
| f17 | chefin | wie viele tage am stück hat der joris fern bach jetzt eigentlich schon durch gearbeitet ohne einen tag pause | wert | Zeigt Stunden der KW 52, Zahl der Tage fehlt; wahr: 3 Tage, 22. bis 24.12. |
| f22 | chefin | welche baustelle wird als nächstes fertig | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: Projekt Übung Zwei (Probeheim, Testdorf) endet 07.01.2027 |
| f23 | chefin | wie viel verschiedene leute waren diesen monat in modell ingen hauptbahnhof ich mein nicht die stunden sondern die köpfe | lesen | Spricht von offenen Ist-Zeiten statt Köpfen; wahr: 2, Sverre Morgental und Hanno Scheinbar |
| f24 | einsatzleiter | wer von unsre leit war scho am öftesten im übungs dahl tunnel der sich da auskennt | lesen | Gegenteil: listet 22, die nie dort waren; wahr: Ida Fantasius und Jaro Erfunden, je 46 |
| f26 | chefin | gibt es eine bau stelle wo jetzt den ganzen januar noch gar keiner drauf geplant ist | lesen | Kostenzuordnung Januar 2026 statt Einsätze Januar 2027; wahr: alle sechs Baustellen sind im Januar besetzt |
| f27 | einsatzleiter | die leute von der probe heimstrecke in welcher unter kunft schlafen die eigentlich | wert | Listet alle Unterkünfte ohne Namen; wahr: Arvid und Elif in Pension Probe, Falk ohne Bett |
| f28 | chefin | wie viel geld ist im dezember schon rein gekommen von den kunden | wert | Listet Rechnungen, nennt keine Summe der Eingänge; wahr: 0,00 € eingegangen |
| f29 | chefin | welche rechnungen haben wir diese woche raus geschickt und was macht das zusammen | wert | Sagt keine Rechnung; in state:finanzen steht M-77 vom 24.12.2026, 850,00 €; danach fremdes Handbuch |
| f30 | chefin | dieser gemietete übungs backer was zahlen wir da am tag für miete | lesen | Mieten der Unterkünfte statt Bagger; wahr: kein Übungs-Bagger eingetragen, nur Bauzaun und Lichtmast |
| f31 | chefin | bei welchen angeboten warten wir noch auf antwort und um wie viel geld geht es da | lesen | Unbeantwortete Nachrichten statt Angebote beim Kunden |
| f32 | chefin | die zuschläge also die zu lagen für nacht und sonntag was hat uns das im november aus gemacht alles in allem | lesen | Erklärt Zuschlagsregeln mit Datum 20.12.2026, Summe für November fehlt |
| f33 | chefin | haben wir bei projekt übung drei einen nach trag gestellt und wie hoch ist der | lesen | Projektübersicht, kein Wort zum Nachtrag; wahr: für Projekt Drei gibt es keinen |
| f36 | chefin | welches auto ist im dezember am wenigsten gefahren worden | lesen | Allgemeine Übersicht offener Bereiche statt Fahrzeug mit wenigsten Kilometern |
| f39 | chefin | wer hat meine letzte mitteilung noch nicht gelesen | lesen | Nennt ungelesene Nachrichten ans Büro; wahr: Aushang der Geschäftsführung nur von Enno Sandmark bestätigt |

## Le raté parmi les 80 déjà vues

- b26 : « also wily die infra go haben die die rechnung vom letzten monat eigentlich schon bezahlt oder muss ich da nochmal mahnen » : FRAGEKARTE Zahlungseingang statt Antwort; wahr: keine Rechnung für InfraGo eingetragen
