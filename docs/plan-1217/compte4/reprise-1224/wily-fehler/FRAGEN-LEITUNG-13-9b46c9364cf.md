# Examen 13 : 80 questions neuves de la direction, jouées deux fois

Z0, 26.12.2026, 08:40. Mêmes 80 phrases, clé du lecteur entraîné allumée, sans IA, dans l'app montée. Chaque fois deux correcteurs qui ne connaissent pas le code ; chaque valeur est comparée à la base inventée. Au deuxième passage ils ont noté les 80 chacun, et ne diffèrent que sur trois phrases (toutes ratées pour les deux).

| passage | juste | bonne question | à côté | écran | rien |
|---|---|---|---|---|---|
| 1er, train 62 (e18c2a09b3c) | 36 sur 80 | 2 | 28 | 2 | 12 |
| **2e, train 64 de S5 (9b46c9364cf)** | 40 sur 80 | 3 | 29 | 1 | 7 |
| 2e, tapées | 16 sur 40 | 2 | 18 | 0 | 4 |
| 2e, comme le micro | 24 sur 40 | 1 | 11 | 1 | 3 |

**40 justes sur 80 (50 %), 43 avec les bonnes questions (54 %).** Avant : 36 et 38. Cinq gagnées, aucune perdue. C'est loin du but (95 sur 100).

Les phrases ratées du premier passage n'avaient été montrées à personne : le gain vient des réparations générales, pas de ces phrases.

## Ce qui manque

- **27 fois la phrase n'est pas comprise** (étage `lesen`) : la réponse existe presque toujours dans l'app.
- **5 fois le mauvais jour, la mauvaise semaine ou la mauvaise personne** : « donnerstag » dit le jeudi soir (y3), « Zweite Januarwoche » (y9), « Oktoberumsatz » (y26), « nächste woche » (z23), « ich » = la personne qui parle (y39).
- **5 fois la valeur** : le client d'une facture ne se trouve que par le projet (y25, z25), le stock d'un article qui n'existe pas (y40), le compte d'heures (z12), les heures d'hier (z40).
- **Une question a ouvert une carte** : z29 (« lohnt sich das ») a donné la carte de la durée du chantier. Rien n'est écrit sans « Ja ».

Pas encore mesuré : ces 80 phrases avec les nouveaux poids et la clé `josan:wily_leser_vorn_1226`. **Elles sont maintenant vues** : elles servent à réparer, plus à noter.

## Les ratés, par fenêtre

| n° | qui répare | classe | métier | question | voulu | étage | ce qui ne va pas, et la vraie valeur |
|---|---|---|---|---|---|---|---|
| y8 | A1 | plan-f8 | chefin | wer macht grad blau.. äh is krankgeschriebn mein ich, u wie lang noch | Welche Mitarbeiter sind am Donnerstag, 24.12.2026 krankgemeldet, und bis zu welchem Datum jeweils? | lesen | Sucht eine Person „blau“; krank sind Dario bis 27.12., Piet bis 25.12., Alba bis 26.12. |
| y9 | A1 | plan-f8 | einsatzleiter | Zweite Januarwoche: Wer ist da nicht verfügbar? | Welche Mitarbeiter sind in der KW 2 (11.01. bis 17.01.2027) wegen Urlaub, Krankheit oder aus einem anderen Grund abwesend? | daten | Nimmt KW 52 statt KW 2; dort ist niemand abwesend eingetragen. |
| y13 | A1 | plan-f8 | einsatzleiter | kan ich dario am so anrufen od hat der urlaub | Hat Dario Beispiel am Sonntag, 27.12.2026 Urlaub? | lesen | Antwortet zur Telefonnummer statt Abwesenheit; Dario ist bis 27.12. abwesend, kein Urlaub. |
| y14 | A1 | pers-f5 ? | chefin | Elifs freie Tage: Was steht ihr dieses Jahr noch zu? | Wie viele Resturlaubstage hat Elif Übungsberg für das Jahr 2026 am Donnerstag, 24.12.2026 noch? | lesen | Zählt Tage ohne Schicht statt Resturlaub; Urlaubskonto ist leer. |
| y37 | A1 | pers-f33 | chefin | Liegen Urlaubswünsche für Januar vor, zu denen ich noch nichts gesagt habe? | Welche Urlaubsanträge für den Zeitraum 01.01. bis 31.01.2027 sind am Donnerstag, 24.12.2026 noch nicht genehmigt oder abgelehnt, und von wem sind sie? | lesen | Redet von eigener Personalakte; offen ist Odas Urlaub 31.12. bis 04.01. |
| z9 | A1 | pers-f32 | chefin | letzten monat ähm wie viele krank heits tage sind denn da bei der ganzen mannschaft angefallen | Wie viele Krankheitstage hatten alle Mitarbeiter im November 2026 (01.11. bis 30.11.2026) zusammen? | lesen | Zeigt aktuelle Abwesenheiten statt Krankheitstage November; im November ist keine eingetragen. |
| y20 | A4 | pro-f2 ? | einsatzleiter | wohin genau müssn die jungs in musterstadt, strasse? | Welche Adresse oder welcher Treffpunkt ist für die Baustelle Musterstadt Gbf hinterlegt? | lesen | Sagt, wer heute dort arbeitet, statt Adresse Güterbahnhof Musterstadt. |
| y21 | A4 | pro-f1 ? | chefin | Auf wie vielen Baustellen sind wir momentan gleichzeitig tätig? | Wie viele Baustellen laufen am Donnerstag, 24.12.2026? | lesen | Nennt 24 aktive Mitarbeiter statt 4 Baustellen heute. |
| y24 | A4 | pro-f6 | chefin | was kommt im feb an neuen bst dazu | Welche Baustellen beginnen im Februar 2027 (01.02. bis 28.02.2027), und an welchem Datum jeweils? | lesen | Listet 57 Fristen der nächsten 7 Tage; im Februar beginnt keine Baustelle. |
| z20 | A4 | pro-f2 ? | einsatzleiter | kannst du mir sagen wo ich in modell ingen hinfahren muss die straße mein ich | Welche Adresse oder welcher Treffpunkt ist für die Baustelle Modellingen Hbf hinterlegt? | lesen | Redet von fehlender Personalakte; Adresse ist Hauptbahnhof Modellingen. |
| z36 | A4 | unt-f8 ? | einsatzleiter | ich such noch einen schlaf platz für zwei mann ab montag wo hätten wir denn da was | In welchen Unterkünften sind ab Montag, 28.12.2026 mindestens zwei Betten frei, und wie viele jeweils? | lesen | Listet Bewohner statt freier Betten; frei sind Haus Übungsblick 3 und Wohnung Modell 2. |
| y38 | A6 | lohn-f4 ? | einsatzleiter | stdzettel letzte wo fehlt da noch einer | Welche Mitarbeiter haben für die KW 51 (14.12. bis 20.12.2026) noch keinen Stundenzettel abgegeben? | lesen | Sagt, niemand sei abwesend gemeldet, statt fehlende Stundenzettel der KW 51. |
| z8 | A6 | plan-f22 | einsatzleiter | wer von den leuten ist denn jetzt noch am arbeiten also hat sich noch net abgemeldet | Welche Mitarbeiter sind am Donnerstag, 24.12.2026 um 22:30 Uhr noch eingestempelt? | lesen | Antwortet zu fehlenden Endzeiten im Dezember; um 22:30 arbeiten Arvid, Elif, Falk in Probeheim. |
| z12 | A6 | lohn-f8 | chefin | wie schaut s denn beim falk demo ski mit den über stunden aus hat der viel im plus | Wie viele Überstunden hat Falk Demowski am Donnerstag, 24.12.2026 auf dem Arbeitszeitkonto? | wert | Liest den Kontostand nicht vor, verweist nur auf Stundennachweis, Zeile AZK. |
| z40 | A6 | lohn-f4 | einsatzleiter | von gestern die stunden sind die schon von allen da oder muss ich wem hinter her telefonieren | Welche Mitarbeiter haben ihre Stunden vom Mittwoch, 23.12.2026 noch nicht eingetragen? | wert | Sieht es nicht und schickt zu anderer Frage; am 23.12. fehlen Zeiten von Dario und Gesa. |
| y1 | S2 | plan-f1 | einsatzleiter | Kannst du mir kurz sagen, wen ich Samstag alles verplant habe? | Welche Mitarbeiter sind am Samstag, 26.12.2026 eingeteilt, und auf welcher Baustelle jeweils? | demandé | Erster Vorschlag „Wer arbeitet am Samstag“ ist genau das Gemeinte. |
| y2 | S2 | plan-f6 | chefin | sind wir di komplett od klemmts wo | Sind am Dienstag, 29.12.2026 alle Schichten voll besetzt, und wo fehlen gegebenenfalls wie viele Leute? | lesen | Listet Probleme je Baustelle über vier Wochen; am 29.12. ist alles besetzt. |
| y3 | S2 | plan-f2 | einsatzleiter | brauch nen ersatzman für donnerstag, wer hätt luft | Welche Mitarbeiter sind am Donnerstag, 31.12.2026 nicht eingeteilt und verfügbar (kein Urlaub, nicht krank)? | daten | Nimmt heute, 24.12., statt nächsten Donnerstag, 31.12. |
| y6 | S2 | plan-f50 | chefin | Gibt es am Sonntag irgendwo Betrieb, und falls ja, mit welcher Mannschaft? | Auf welchen Baustellen sind am Sonntag, 27.12.2026 Schichten geplant, und welche Mitarbeiter sind dafür eingeteilt? | demandé | Vorschlag „Auf welchen Baustellen wird am Sonntag gearbeitet“ trifft das Gemeinte. |
| y7 | S2 | plan-f50 | einsatzleiter | mittwoch abend die nachtschichtler, namen bitte | Welche Mitarbeiter sind in der Nacht von Mittwoch, 30.12.2026 auf Donnerstag, 31.12.2026 in der Nachtschicht eingeteilt? | lesen | Als Auftrag verstanden, bietet Aufgabe an; Nachtschicht haben Arvid, Elif, Falk. |
| y10 | S2 | plan-f50 | chefin | letzte woch gsamtstunden alle zam? | Wie viele Arbeitsstunden haben alle Mitarbeiter in der KW 51 (14.12. bis 20.12.2026) zusammen geleistet? | lesen | Erklärt Zuschlagsregeln statt Gesamtstunden der KW 51. |
| y23 | S2 | plan-f6 | einsatzleiter | Reicht die Besetzung im Tunnel am Montag oder brauche ich dort Verstärkung? | Ist die Baustelle Übungstal Tunnel am Montag, 28.12.2026 voll besetzt, und wie viele Leute fehlen gegebenenfalls? | lesen | Redet von Material statt Besetzung; am 28.12. ist im Tunnel keine Schicht geplant. |
| z1 | S2 | plan-f1 | chefin | ich wollt mal hören wer am mittwoch bei uns raus fährt und äh auf welche bau stelle | Welche Mitarbeiter sind am Mittwoch, 30.12.2026 eingeteilt, und auf welcher Baustelle jeweils? | lesen | Sagt, welches Projekt endet; gefragt war, wer am 30.12. wo eingeteilt ist (13 Leute, 5 Baustellen). |
| z10 | S2 | plan-f44 | einsatzleiter | kannst mir mal vorlesen was am silvester tag im plan steht ich hab grad keine hand frei | Welche Schichten sind am Donnerstag, 31.12.2026 (Silvester) geplant, auf welcher Baustelle und mit welchen Mitarbeitern? | lesen | Sagt etwas zu eigenen Aufgaben statt Plan am 31.12. (4 Baustellen, 11 Leute). |
| z23 | S2 | plan-f44 | chefin | nächste woche auf welchen baustellen sind wir denn da überhaupt zugange | Auf welchen Baustellen sind in der KW 53 (28.12.2026 bis 03.01.2027) Schichten geplant? | daten | Nimmt heute statt KW 53; dort zusätzlich Modellingen Hbf und Übungstal Tunnel. |
| y39 | SMART-1 | koo-f1 | chefin | Habe ich irgendeine Aufgabe verschlafen, die längst fertig sein müsste? | Welche Aufgaben der Geschäftsführerin sind am Donnerstag, 24.12.2026 überfällig, und seit wann? | daten | Zeigt 3 Aufgaben von LN-Management und Fuhrpark; für die Geschäftsführerin ist keine überfällig. |
| z39 | SMART-1 | koo-f1 ? | chefin | hab ich nächste woche eigentlich irgend welche termine ich hab da grad gar keinen über blick | Welche Termine hat die Geschäftsführerin in der KW 53 (28.12.2026 bis 03.01.2027)? | lesen | Zählt Abweichungen und Personalbedarf auf statt eigener Termine in KW 53. |
| y34 | Z1 | fz-f3 ? | chefin | Wie lange hat der Bus 5 noch TÜV? | Bis zu welchem Datum ist die Hauptuntersuchung (TÜV) von Bus 5 (XX-UE 104) gültig? | lesen | Nennt überfällige Aufgaben statt TÜV; wahr ist 23.05.2027. |
| y40 | Z1 | mat-f9 | einsatzleiter | helme lager bestand? | Wie viele Schutzhelme sind am Donnerstag, 24.12.2026 im Lager vorhanden? | wert | Lange Lagerliste, keine Angabe zu Helmen; in der Datenbank steht kein Eintrag Helm. |
| z34 | Z1 | fz-f1 | einsatzleiter | kann ich am dienstag den bus sechs haben oder braucht den schon ein anderer | Ist Bus 6 (XX-UE 105) am Dienstag, 29.12.2026 noch nicht verplant und einsatzbereit? | demandé | Erster Vorschlag „Wer fährt am Dienstag welches Fahrzeug (Bus 6)“ trifft; Bus 6 hat Sverre. |
| z38 | Z1 | mat-f9 | einsatzleiter | schutz helme nein warn westen mein ich haben wir davon noch welche da | Wie viele Warnwesten sind am Donnerstag, 24.12.2026 noch im Lager vorhanden? | lesen | Fragt nach dem Artikel, ohne Warnwesten in der Auswahl; in der Datenbank steht kein Eintrag Warnweste. |
| y25 | Z2 | wi-f30 | chefin | kunde drei, da noch was unbezahlt?? | Welche Rechnungen von Kunde Drei sind am Donnerstag, 24.12.2026 noch offen, und wie hoch sind sie? | wert | Rechnung UE-3 über 1 € offen, Projekt P-9003 gehört Kunde Drei; nicht „andere Kunden“. |
| y26 | Z2 | wi-f8 | chefin | Kannst du mir den Oktoberumsatz nennen? | Wie hoch war der Umsatz im Oktober 2026 (01.10. bis 31.10.2026)? | daten | Nennt 3,00 € für ganz 2026 statt Oktober; im Oktober ist keine Rechnung gestellt. |
| y27 | Z2 | wi-f14 | chefin | heut was aufs konto gekommen? | Welche Zahlungen sind am Donnerstag, 24.12.2026 eingegangen, und wie hoch sind sie? | lesen | Vorschläge zu Überstunden und Prüfungen, nichts zu Zahlungseingängen; heute ist keiner eingetragen. |
| y28 | Z2 | wi-f30 | chefin | Welcher Kunde steht bei uns am tiefsten in der Kreide? | Welcher Kunde hat am Donnerstag, 24.12.2026 den höchsten offenen Rechnungsbetrag, und wie hoch ist er? | lesen | Listet 6 Kunden statt höchsten offenen Betrag; offen sind drei Rechnungen zu je 1 €. |
| y31 | Z2 | wi-f10 | chefin | rg die nächste woche fällig wern, welche u wie hoch | Welche unserer offenen Rechnungen an Kunden werden in der KW 53 (28.12.2026 bis 03.01.2027) fällig, und wie hoch sind sie? | lesen | Vorschläge zu Nachweisen, Betten, Krankenkasse; in KW 53 wird keine Rechnung fällig. |
| z25 | Z2 | wi-f30 | chefin | der kunde zwei was hat denn der noch alles offen bei uns | Welche Rechnungen von Kunde Zwei sind am Donnerstag, 24.12.2026 noch offen, und wie hoch sind sie? | wert | Rechnung UE-2 über 1 € offen, Projekt P-9002 gehört Kunde Zwei; nicht „andere Kunden“. |
| z26 | Z2 | wi-f10 | chefin | wer lässt uns denn schon wieder auf sein geld warten also wo ist die frist schon rum | Welche Kunden haben am Donnerstag, 24.12.2026 überfällige Rechnungen, und wie hoch sind die Beträge? | lesen | Fragt nach Frist für Tankbelege oder Leistungsnachweise; überfällig ist Rechnung UE-1, 1 €, seit 20.12. |
| z29 | Z2 | wi-f1 | chefin | bei modell ingen lohnt sich das eigentlich was bleibt mir denn da übrig bis jetzt | Wie hoch ist der Gewinn auf der Baustelle Modellingen Hbf bis Donnerstag, 24.12.2026? | lesen | Fragt, bis wann Modellingen läuft, statt den Gewinn zu nennen. |
| z31 | Z2 | lohn-f30 | chefin | die löhne für diesen monat äh wo liegen wir denn da ungefähr bis heute | Wie hoch sind die Lohnkosten vom 01.12.2026 bis zum 24.12.2026? | lesen | Sucht einen Artikel im Lager statt der Lohnkosten Dezember. |

« ? » = classe à vérifier par la fenêtre.
