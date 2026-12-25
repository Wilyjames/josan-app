# 80 questions de direction jamais vues sur la version de S2 (c4/wily-antwort-zuerst-1225 @ f5abce454f1, réunie avec le train 55)

Z0, 25.12.2026, 20:10. Sans lecteur, sans IA, chaque valeur comparée à la base inventée. Mêmes parts de sujets que la liste du train 54 (20 jours, 14 personnes, 14 Baustellen, 14 argent, 8 véhicules, 10 divers), donc comparable à elle.

| | répond juste | question utile | répond à côté | ouvre un écran | rien |
|---|---|---|---|---|---|
| **80 jamais vues** | 36 (45 %) | 3 | 34 | 0 | 7 |
| dont tapées | 18 sur 40 | 1 | 15 | 0 | 6 |
| dont comme le micro | 18 sur 40 | 2 | 19 | 0 | 1 |

Train 54, autre liste, mêmes parts : 46 sur 80 (58 %). L'écart peut venir des phrases ; ce qui est sûr : pas de progrès sur des questions neuves.

| sujet | justes |
|---|---|
| jours | 3 sur 20 |
| personnes | 6 sur 14 |
| Baustellen | 4 sur 14 |
| argent | 8 sur 14 |
| véhicules | 7 sur 8 |
| divers | 8 sur 10 |

## Les causes

1. **Le plan sait répondre, mais Wily ne sait pas combiner** : ce qu'on veut (quel jour, combien, qui, jusqu'à quand) × le filtre dit (nuit, Baustelle, personne, fonction) × la période. Il choisit une réponse toute faite et perd le reste (g1, g2, g3, g6, g7, g9, g10, g14, g17, g22, g23, g24, h1, h5, h7, h9, h16). Z0 le construit une fois pour toutes, à partir de maintenant.
2. **Deux jours ou deux périodes dans la phrase, un seul répondu** (g4, g26, h3, h8, h24, h30).
3. **Rien dans la base, mais Wily parle d'autre chose** au lieu de « nicht eingetragen » (g15, h4, h11, h13, h18, h29).
4. **Une question devient une carte d'ordre** (g22, g31, h13), sans « Ja », donc sans danger.
5. **« bei spiel hausen »** est encore pris pour une personne (h20, et f12).

## Les ratés (maintenant vus)

| n° | métier | question | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|
| g1 | chefin | an welchem tag im november warn die meisten leute draussen | lesen | Nennt Personen mit den meisten Schichten statt Tag; wahr: je 13 Leute an allen Dienstagen und Mittwochen |
| g2 | chefin | welcher tag letzte woche hatte die meisten nachtstunden | lesen | Nur Wochensumme und Anteile, kein Tag; wahr: Montag bis Donnerstag gleich viel, je 3 Leute nachts |
| g3 | chefin | Fällt der Dreikönigstag nächstes Jahr auf einen Tag, an dem wir Schichten geplant haben? | daten | Zeigt KW 52 statt 06.01.2027; wahr: ja, 13 Leute auf 5 Baustellen geplant |
| g4 | chefin | mehr krank diese wochhe oder letzte? | lesen | Nur KW 52, kein Vergleich; wahr: KW 51 keine Krankmeldung, also diese Woche mehr |
| g5 | chefin | An welchem Werktag war dieses Jahr zuletzt überhaupt niemand draußen? | lesen | Nicht verstanden, Vorschläge zu Material; wahr: seit Planbeginn 13.07.2026 war jeder Werktag besetzt |
| g6 | einsatzleiter | sylvester nachtschicht wer is da eingeteilt | daten | Alle 11 Leute des Tages, Nachtschicht verdeckt; wahr: Arvid Brachfeld, Elif Übungsberg, Falk Demowski, 22:00–06:00 |
| g7 | einsatzleiter | dienstag wann ham die letztn feierabend laut plan | lesen | Nicht verstanden; wahr: Probeheim Strecke 22:00 bis 06:00 am Mittwoch, Tagschichten bis 16:00 |
| g9 | einsatzleiter | dienstag oder mitwoch, wo hatten wir mehr sipos draussen | lesen | Zählt Funktionen im Bestand statt Einsätze; wahr: beide Tage gleich viele Sicherungsposten im Plan |
| g10 | einsatzleiter | Welche Schichten laufen heute Nacht über Mitternacht hinaus? | lesen | Antwortet mit Material; wahr: Probeheim Strecke 22:00–06:00, Arvid Brachfeld, Elif Übungsberg, Falk Demowski |
| g14 | einsatzleiter | alba im januar scho irgendwo eingeplant oder no nix | lesen | Zählt Nächte statt Einsätze; wahr: Musterstadt Gbf am 01.01. und 04. bis 08.01.2027 |
| g15 | einsatzleiter | wen ruf ich an wenn dem joris was passirt | lesen | Nicht verstanden, Vorschläge treffen den Notfallkontakt nicht; wahr: keiner hinterlegt |
| g17 | einsatzleiter | elif war wo eingesetz vorige woche | daten | Nennt heute statt KW 51; wahr: Probeheim Strecke, Montag bis Donnerstag 14. bis 17.12. |
| g18 | chefin | probeheim strecke wie viel von den soll std sind schon weg | lesen | Liste der nächsten Besetzung statt verbrauchter Soll-Stunden; Soll steht nur am Projekt Zwei: 1260 und 540 |
| g20 | chefin | Welche Baustellen enden noch vor Ostern? | lesen | Nicht nach Ostern gefiltert, nennt auch Projekt Drei (03.04.2027), keine Baustellen; Daten selbst stimmen |
| g21 | einsatzleiter | wer is ansprechpartnr vom kunde in modellingen | wert | Sagt nicht eingetragen, verweist nur auf Wochenplan; dort steht für Modellingen: Erfundene Bauleitung |
| g22 | einsatzleiter | testdorf wieviel büp brauchen die pro schicht | lesen | FRAGEKARTE Posten anlegen statt Antwort; wahr im Plan: 1 BÜP je Schicht (Joris Fernbach) |
| g23 | einsatzleiter | wieviel aufsicht sind montag in beispielhausen im plan | lesen | Nicht sicher, Vorschläge Lage und Treffpunkt treffen nicht; wahr: 1 Aufsicht, Linus Tannreich |
| g24 | einsatzleiter | auf welcher baustell is heut keiner von uns gwesen | lesen | Nicht verstanden, Vorschlag Planänderung ohne Bezug; wahr: Modellingen Hbf und Übungstal Tunnel |
| g26 | chefin | umsatz dezember bis jetz im vergleich zu dez letztes jahr? | daten | Vergleicht mit November 2026 statt Dezember 2025; 3,00 € für Dezember 2026 stimmt |
| g31 | chefin | is der nachtrag bei projekt übung zwei scho bezahlt worden | lesen | FRAGEKARTE Zahlung eintragen statt Antwort; wahr: nicht bezahlt, Nachtrag ist erst Entwurf |
| g37 | chefin | Wer hat über den Jahreswechsel Urlaub genehmigt bekommen? | daten | Fragt nach dem Tag, obwohl Jahreswechsel gesagt; wahr: niemand genehmigt, Oda Skizze nur eingereicht |
| h1 | chefin | du sag mal welcher feiertag kommt denn nach neujahr als nächstes wo wir trotzdem arbeiten müssen | lesen | Listet Schichten an Neujahr selbst; gefragt war der nächste Feiertag danach, 8 Schichten am 01.01. stimmen |
| h2 | chefin | ähm war letzten freitag eigentlich jemand unentschuldigt nicht da also am achtzehnten | lesen | Sagt nur, niemand sei abwesend gemeldet; unentschuldigt fehlt. Wahr: alle 8 Eingeplanten waren vor Ort |
| h3 | chefin | wie viele stunden haben wir denn am montag zusammen gemacht und wie viele am dienstag nee am mittwoch mein ich | wert | Montag 82,5 Std. stimmt; Mittwoch fehlt, nur als Knopf. Wahr laut Plan: 97,5 Std. in 13 Schichten |
| h4 | chefin | wann hammer denn das letzte mal eine qualitätskontrolle auf der baustelle gehabt weißt du das datum | lesen | Allgemeine QM-Lage mit 66 offenen Punkten statt Datum der letzten Kontrolle; sagt nicht, dass keines eingetragen ist |
| h5 | chefin | sag mal in welcher woche im neuen jahr geht es denn wieder richtig los so mit allen baustellen | lesen | Antwortet zu neuen Baustellen in KW 52; wahr: KW 1 ab 04.01.2027, alle sechs Baustellen belegt |
| h7 | einsatzleiter | äh wann war heute früh der erste auf der arbeit also um wie viel uhr eingestempelt | lesen | Nicht verstanden, spricht von „01.01.“, das niemand gesagt hat |
| h8 | einsatzleiter | wie viele schichten haben wir am samstag und wie viele am sonntag also jetzt das wochenende | wert | Samstag 2 Schichten stimmt; Sonntag fehlt, nur als Knopf. Wahr: Sonntag ebenfalls 2 |
| h9 | einsatzleiter | wann ist denn das nächste mal ne nachtschicht in muster stadt | daten | Nur Dezember gezählt statt nächster Termin; wahr: in Musterstadt bis 10.01.2027 keine Nachtschicht geplant |
| h11 | chefin | wie viele stunden in der woche stehen denn beim linus tann reich im vertrag | lesen | Geplante Stunden (37,5) statt Vertrag; sagt nicht, dass keine Vertragsstunden eingetragen sind |
| h13 | chefin | sag amol wie viel urlaub hat die alba test mann no übrig für des jahr | lesen | Frage nach Resturlaub wurde Nachrichtenkarte an Alba (ohne Ja); Urlaubskonto ist in der Datenbank leer |
| h16 | einsatzleiter | wer wäre denn am zweiten weihnachtstag noch frei der äh sicherungsaufsicht machen kann | daten | Falscher Tag: 02.01.2027 statt 26.12.2026; frei am 26.12. wären zufällig dieselben drei laut Plan |
| h18 | chefin | liegt denn modell ingen noch im budget oder sind wir da schon drüber | lesen | Antwortet zu Lagermaterial statt Budget; wahr: Budget steht auf 0, also keines eingetragen |
| h20 | chefin | wie lange geht des in bei spiel hausen eigentlich noch bis wann läuft der auftrag | daten | Hält „spiel hausen“ für eine Person; wahr: Projekt P-9001 läuft bis 22.02.2027 |
| h23 | einsatzleiter | was für material steht denn alles noch in test dorf am bahnübergang | lesen | Nennt fehlendes Material (8 Absperrbaken) statt vorhandenes; wahr: nach Testdorf wurde nichts ausgegeben |
| h24 | einsatzleiter | wie viele leute sind denn gestern in musterstadt gewesen und wie viele hätten es sein sollen | wert | Nur Plan (3 Personen, stimmt); wer da war, fehlt. Wahr: alle 3 vor Ort gemeldet |
| h25 | chefin | was ist denn grad die höchste rechnung die noch nicht bezahlt ist und äh von wem | wert | Liste ohne höchste und ohne Kunden; alle drei je 1,00 €; M-77 über 850 € (state:finanzen, unbezahlt) fehlt |
| h29 | chefin | was kriegt der enno sand mark für die nacht an zulage pro stunde mein ich | lesen | Nennt Grundlohn 18,00 € (stimmt) statt Nachtzulage; sagt nur „ohne Zuschläge“ |
| h30 | chefin | wie viel haben wir im november für sprit ausgegeben nein warte im ganzen herbst also september bis november | daten | Nur November statt September bis November; 0 Anfragen gelten auch für den ganzen Zeitraum |
| h31 | chefin | wie viel geld haben wir dieses jahr denn durch nachträge noch extra rein geholt | lesen | Sagt nur, kein Nachtrag offen; wahr: 0 genehmigt, ein Entwurf über 40 Stunden |
| h32 | chefin | was war denn dieses jahr der teuerste schaden an einem auto von uns | wert | Zählt Schäden nach Fahrer, Kosten fehlen; wahr: einziger Schaden Bus 5, Kosten 0 eingetragen |
