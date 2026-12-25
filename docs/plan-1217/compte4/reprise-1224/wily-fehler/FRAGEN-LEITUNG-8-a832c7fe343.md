# 80 autres questions de direction jamais vues (c4/z0-allgemein-1225 @ a832c7fe343)

Z0, 25.12.2026, 22:53. Deux correcteurs qui ne connaissent pas le code, chaque valeur comparée à la base inventée. Sans lecteur de MA-1, sans IA.

| | répond juste | question utile | répond à côté | écran | rien |
|---|---|---|---|---|---|
| **80 jamais vues** | **13 (16 %)** | 1 | 52 | 1 | 13 |
| dont tapées | 6 sur 40 | 1 | 27 | 1 | 5 |
| dont comme le micro | 7 sur 40 | 0 | 25 | 0 | 8 |

| sujet | justes |
|---|---|
| jours | 3 sur 20 |
| personnes | 1 sur 14 |
| Baustellen | 2 sur 14 |
| argent | 1 sur 14 |
| véhicules | 4 sur 8 |
| divers | 2 sur 10 |

## Comment lire ce chiffre

Quatre passages : 26 %, 38 %, 28 %, 16 %. Le code n'a pas reculé : rejouées sur les anciennes listes, les réponses du plan sont restées justes. C'est ma façon d'écrire les listes qui a glissé : chaque nouvelle liste devait éviter toutes les précédentes, et demande donc des choses de plus en plus rares (Funkkanal, Fahrtenbuch, quartier le plus fort, Lohnquote). Le prochain passage prend les **questions de tous les jours**, avec des mots neufs : c'est cette mesure qui répond à la demande du Chef.

Ce que ces quatre passages montrent quand même : ajouter des formes une par une répare les phrases vues et peu les suivantes. Pour les questions rares, il faut un lecteur qui comprend la phrase entière (l'entraînement de COORD ou l'IA), et qui ne choisit que parmi des calculs déjà vérifiés.

## Faute grave trouvée par la suite, réparée dans f06f51c3ae0

« wo ist der verbandskasten, einer blutet » recevait dans a832c7fe343 « die App führt das nicht » au lieu du 112. **Ne pas poser a832c7fe343.** L'urgence passe maintenant avant.

## Droits

- o9 : la Einsatzleitung se voit refuser « wer hat heute Stunden nachgetragen oder geändert ».
- o15 : « Nebenjob angemeldet » était pris pour « Konten und Anmeldung » et refusé à la direction. Corrigé.

## Les ratés (maintenant vus)

| n° | métier | sujet | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|---|
| o1 | chefin | tag | Wie viele Leute haben zwischen Sonntag und Silvester gar keine Schicht? | daten | Nur Silvester gezählt (13 frei); im Zeitraum Sonntag bis Donnerstag haben 9 Personen keine Schicht |
| o2 | einsatzleiter | tag | wer hat di den weitestn weg zur baustelle | lesen | Antwortet mit Abwesenheiten der KW 53, nicht mit dem weitesten Weg am Dienstag |
| o4 | chefin | tag | plan nächste woch wer hat den eig gmacht | lesen | Nicht verstanden; Vorschläge Planänderung und Versand treffen nicht, wer den Plan gemacht hat |
| o5 | einsatzleiter | tag | Hat heute jemand früher Feierabend gemacht als geplant? | lesen | Liste der geplanten Schichtenden; tatsächlich früheres Abmelden nicht beantwortet |
| o6 | chefin | tag | wieviel % der leute sin mo ausgelastet | lesen | Belegung der Betten statt Leute; wahr: 11 von 24 am Montag, etwa 46 Prozent |
| o7 | einsatzleiter | tag | mi 30. is da wer auf lehrgang der mir dann fehlt | lesen | Abwesenheiten von heute statt Lehrgang am 30.12.; eingetragene Schulungen gibt es keine |
| o8 | chefin | tag | An welchem Tag im Januar sind die meisten gleichzeitig im Urlaub? | wert | Nur ein offener Antrag, kein Tag; wahr: 1. bis 4. Januar nur Oda Skizze (beantragt) |
| o9 | einsatzleiter | tag | hat heut wer std von hand nachgetragn od geändert | recht | Zu Unrecht abgelehnt; Änderungsverlauf ist der Einsatzleitung nach Maßstab nicht verboten |
| o10 | chefin | tag | Wie viele Arbeitstage hat der Januar ohne Wochenenden und Feiertage? | lesen | Spricht über Schichten an Feiertagen; wahr: 20 Arbeitstage (21 Werktage ohne Neujahr) |
| o11 | chefin | person | Wie viele Stunden fehlen Gesa im Dezember noch bis zu ihrem Soll? | wert | Geplant 112,5 und eingetragen 82,5 stimmen; Soll und fehlende Stunden nicht genannt |
| o12 | einsatzleiter | person | wer darf bei uns alles nen bus fahrn | lesen | Nennt ablaufenden Führerschein statt Busfahrer; eingetragen sind 6 Personen, alle nur Klasse B |
| o14 | einsatzleiter | person | fals falk morgen ausfällt wer könnt da einspringen | daten | Falk hat am 25.12. keine Schicht; Wily nennt fremden Posten Testdorf, sogar Falk als Ersatz |
| o15 | chefin | person | Hat Joris bei uns einen Nebenjob angemeldet? | lesen | Nebenjob als Konten und Anmeldung verstanden und deshalb abgelehnt; keine Nebentätigkeit eingetragen |
| o16 | chefin | person | wieviel leut ham wir die über 60 sin | lesen | Zählt alle 24 Personen nach Funktion; Alter über 60 nicht beantwortet |
| o17 | einsatzleiter | person | Gibt es bei Dario etwas, das er nicht machen darf, zum Beispiel nachts arbeiten? | lesen | Sagt nur, dass diese Woche keine Nachtschicht geplant ist; Einsatzbeschränkung nicht beantwortet |
| o18 | einsatzleiter | baustelle | testdorf mo wer von dene war da no nie | daten | Falscher Tag und falsch: Joris und Gesa waren oft dort; Montag 28.12. dort keine Schicht |
| o19 | chefin | baustelle | Welche Baustelle hat uns dieses Jahr am meisten Gewinn gebracht? | wert | Nennt Modellingen (9.304,55 € Minus); laut o28 am besten Übungstal Tunnel, 104,96 € Minus |
| o20 | einsatzleiter | baustelle | Wer hat die Einweisung für Musterstadt noch nicht unterschrieben? | lesen | Nicht verstanden; Vorschläge Stand und Treffpunkt treffen die Einweisung nicht |
| o21 | chefin | baustelle | auf welcher bst falln die meisten krank aus im dez | lesen | Krankheitstage je Person statt je Baustelle; Baustelle fehlt |
| o22 | einsatzleiter | baustelle | Gibt es für den Tunnel in Übungstal einen Rettungsplan? | lesen | Nicht verstanden; Vorschläge ohne Rettungsplan, keiner ist hinterlegt |
| o23 | chefin | baustelle | modellingen seit wann unfallfrei | daten | Sagt selbst, nichts zu Modellingen; nur allgemein kein Unfall gemeldet, was stimmt |
| o24 | einsatzleiter | baustelle | Welche Baustellen haben im Januar eine Gleissperrung am Wochenende? | lesen | Liste aller 6 Baustellen; Gleissperrung im Januar nicht beantwortet, keine ist eingetragen |
| o25 | chefin | geld | Wie viel Prozent vom Umsatz gehen dieses Jahr für Löhne drauf? | wert | Nur Dezember, Umsatz und Kosten in Euro; Prozentsatz der Löhne für 2026 fehlt |
| o26 | chefin | geld | mahngebürn ham wir da heuer überhaupt welche verlangt | lesen | Öffnet den Wochenplan KW 52 statt Mahngebühren zu beantworten |
| o27 | chefin | geld | Was kostet uns eine Nachtschicht in Testdorf im Schnitt? | wert | Kosten nicht gelesen, Serverfehler; in Testdorf gibt es nur Schichten 06:00–14:00, keine Nachtschicht |
| o28 | chefin | geld | welches quartal war heuer des beste | lesen | Jahresergebnis je Baustelle statt bestes Quartal |
| o31 | chefin | geld | was is für 2027 scho fest beauftragt in € | lesen | Zitiert Handbuch zu Nachträgen statt Auftragswert 2027 |
| o34 | einsatzleiter | fahrzeug | Ist das Fahrtenbuch vom Kleinwagen 7 für Dezember vollständig? | lesen | Nicht verstanden; Vorschläge Fahrer und Werkstatt treffen das Fahrtenbuch nicht |
| o35 | chefin | fahrzeug | letztes auto wo wir kauft ham welches u wann | lesen | Fahrzeug in der Werkstatt statt zuletzt gekauftes; ein Kaufdatum ist nicht eingetragen |
| o36 | chefin | gemischt | Welche Unterkunft stand im Dezember am meisten leer? | wert | Heutiger Stand als Dezember; wahr: Haus Übungsblick und Wohnung Modell je 21 Prozent belegt |
| o37 | einsatzleiter | gemischt | signalhörner wieviel sin grad draussn | lesen | Signalhörner als Netz und Signale verstanden; im Material gibt es keine Signalhörner |
| o39 | einsatzleiter | gemischt | putzdienst haus übungsblick nä woche wer | lesen | Sagt, wann zuletzt geputzt wurde; wer nächste Woche Putzdienst hat, bleibt offen |
| o40 | chefin | gemischt | unfälle mehr od weniger wie 2025 | wert | Nur 2026 (kein Unfall, stimmt); 2025 und der Vergleich fehlen |
| p1 | einsatzleiter | tag | sag mal wann hab ich denn eigentlich selber mal wieder frei also so nen ganzen tag ohne alles | lesen | Listet fremde Abwesenheiten statt des ersten eigenen freien Tages des Einsatzleiters |
| p2 | chefin | tag | an neu jahr wie viele kriegen denn da von mir den feiertags zuschlag | lesen | Lehnt Prozentsatz ab, gefragt war Anzahl; wahr: 8 Personen am 01.01.2027 eingeteilt |
| p3 | einsatzleiter | tag | am fünften äh nee am siebten januar wie viel aufsichten brauch ich denn da insgesamt überall | wert | Sagt „Nein“ und Schichten ohne 150 SA; Anzahl fehlt, wahr: 2 Aufsichten |
| p4 | chefin | tag | gab's im dezember eigentlich auch mal nen tag wo keiner krank war oder träum ich da | lesen | Zählt Krankheitstage je Person; gefragt Tage ohne Kranke, wahr: 01.12. bis 20.12. |
| p5 | chefin | tag | ähm die betriebs ferien für nächstes jahr hab ich die schon wo eingetragen | lesen | Nicht sicher, bietet Aufgabe an; wahr: keine Betriebsferien 2027 eingetragen |
| p6 | einsatzleiter | tag | nächste woch hob i do schichten drin die wo länger wie zehn stund gehn | lesen | Nur 31.12. und „über 10 Schichten“; gefragt KW 53 über 10 Stunden, wahr: keine |
| p8 | einsatzleiter | tag | für die erste januar woche also ab dem vierten hat da einer eingetragen dass er nicht kann | lesen | Nicht verstanden, Vorschläge zu Nachweisen, TÜV, Führerschein; wahr: nichts eingetragen für KW 1 |
| p9 | einsatzleiter | tag | ich fahr morgen so um zwei nachmittags mal raus wo treff ich denn da überhaupt wen an | lesen | Nennt Material statt Leute; wahr um 14 Uhr: Musterstadt Gbf und Beispielhausen Bf |
| p11 | chefin | person | die gesa platz halter wie viel sonntags stunden hat die denn im dezember beisammen | daten | Nimmt nur Sonntag 27.12. statt Dezember bis heute; wahr: 0 Sonntagsstunden |
| p12 | einsatzleiter | person | der falk de mow ski ist der eigentlich auf die rotten warn geräte eingewiesen oder darf der da gar nicht ran | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: keine Einweisung eingetragen |
| p13 | chefin | person | äh beim dario beispiel die arbeits erlaubnis wie lang gilt denn die noch | lesen | Nicht verstanden, Vorschläge ohne Bezug; wahr: keine Arbeitserlaubnis hinterlegt |
| p14 | einsatzleiter | person | hat der piet ent wurf heut überhaupt mal pause gemacht und wie lang | lesen | Spricht von Ruhezeit, sagt selbst nichts zu Pause; wahr: keine Schicht, keine Pause |
| p15 | chefin | person | wie viele sind uns denn dieses jahr davongelaufen ich mein gekündigt haben | lesen | Nicht verstanden, Vorschläge ohne Bezug |
| p16 | chefin | person | der sverre morgen tal hat der heuer mehr gschafft wie letztes jahr von den stunden mein ich | wert | 2025 ohne Plan stimmt, aber Stunden 2026 fehlen; wahr: 72 Schichten, etwa 540 Stunden |
| p17 | einsatzleiter | person | wo ist die cleo muster feld eigentlich am meisten eingesetzt gewesen also auf welcher baustelle so übers jahr | lesen | Nennt nur heutige Schicht statt Jahr; wahr: Beispielhausen Bf, 119 Schichten |
| p18 | einsatzleiter | baustelle | in probe heim an der strecke da auf welchem funk kanal sind wir denn da | lesen | Funkkanal nicht verstanden, Vorschläge ohne Bezug; wahr: keiner hinterlegt |
| p20 | einsatzleiter | baustelle | modell ingen haupt bahnhof was hab ich da für die erste januar woche an stunden verplant ja ab dem vierten | wert | Listet Schichten, Stundensumme fehlt; wahr: 48 Stunden, ohne Pausen 45 |
| p21 | chefin | baustelle | sag amol auf welcher baustell machen die leut denn die meisten überstunden im dezember | lesen | Lehnt Stundenkonto ab, gefragt war Baustelle; wahr: alle Schichten geplant 8 Stunden |
| p23 | chefin | baustelle | bei test dorf nein quatsch muster stadt güterbahnhof wie viel schichten kommen da noch bis wir fertig sind | daten | Nimmt Testdorf BÜ trotz Korrektur; wahr: Musterstadt Gbf noch 11 Schichten bis 08.01.2027 |
| p24 | einsatzleiter | baustelle | ähm wo war denn jetzt schon länger wie zwei wochen keine kontrolle mehr | lesen | Sucht „länger“ als Person, nichts zu Kontrollen |
| p25 | chefin | geld | was kostet mich denn so ein gefahrener kilometer an sprit über alle autos weg | lesen | Nennt 3,00 € aus Dezember-Anfragen, kein Preis je Kilometer |
| p26 | chefin | geld | die rechnungen an die infra go wo schicken wir die denn eigentlich hin per mail oder per post | lesen | Listet fehlende Rechnungen; wahr: bei InfraGo keine Anschrift oder E-Mail hinterlegt |
| p27 | chefin | geld | wie viel geld haben wir denn grad überhaupt aufm konto | lesen | Zeigt offene Rechnungen statt zu sagen, dass kein Kontostand geführt wird |
| p28 | chefin | geld | wer kriegt eigentlich mehr der piet äh nein der linus tann reich oder der joris fern bach in der stunde | daten | Nur Linus 17,50 €, Joris fehlt; wahr: Joris 17,00 €, Linus bekommt mehr |
| p29 | chefin | geld | die ganzen miet geräte zusammen was haben die uns dieses jahr gekostet | wert | Übungs-Bagger 250 € nicht in Datenbank; wahr: Bauzaun 2,50 €/Tag, Lichtmast 90 €/Woche |
| p30 | chefin | geld | ja und die umsatz steuer für oktober quatsch november wie viel müssen wir da ans finanz amt zahlen | lesen | Nennt Umsatz und Kosten statt Umsatzsteuer; Kosten 13.878 € Wert ungeprüft |
| p31 | chefin | geld | was ist denn die älteste rechnung die noch offen ist da liegt doch bestimmt noch so ein alter schinken rum | lesen | Listet fehlende Rechnungen; wahr: UE-1, UE-2, UE-3 vom 12.12.2026, je 1,00 € |
| p32 | einsatzleiter | fahrzeug | hat mir heut wieder einer a auto zammgfahrn oder is alles heil blieben | lesen | Nennt Aufgabe statt Schäden; wahr: heute keiner, letzte Panne Bus 5 am 23.12. |
| p34 | einsatzleiter | fahrzeug | sind im kombi drei nein im kombi vier schnee ketten drin weißt du das | lesen | Versteht Ablauf-Ketten statt Schneeketten; wahr: bei Kombi 4 nichts eingetragen |
| p36 | einsatzleiter | gemischt | wann haben wir denn das letzte mal inventur gemacht im lager das ist doch ewig her | lesen | Zeigt Materialbestand statt Inventurdatum; wahr: keine Inventur eingetragen |
| p37 | chefin | gemischt | die ausschreibungen wo wir verloren haben dieses jahr welche waren das und woran lag's | lesen | Zeigt allgemeine Übersicht aller Bereiche, nichts zu verlorenen Ausschreibungen |
| p39 | chefin | gemischt | wer von den leuten hat denn die äpp noch nie aufgemacht da gibt's doch bestimmt welche | lesen | Nicht verstanden, Vorschläge zu Resturlaub und frei ohne Bezug |
| p40 | chefin | gemischt | wie viel qualitäts kontrollen haben wir heuer gemacht und wie viele sind davon durchgefallen | lesen | Zeigt offene QM-Punkte statt Anzahl gemachter und nicht bestandener Kontrollen |
