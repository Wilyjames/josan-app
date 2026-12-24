# Les 255 phrases que le concept V5 cite, jouées chez Josan (Z0, N10, 24.12.)

## Pour le Chef : sept phrases du concept V5 qui butent sur un droit
Le concept donne la phrase au profil ; les droits d'aujourd'hui non. Aujourd'hui Wily répond « gehört nicht zu deinem Bereich » et propose de demander à qui peut. Rien n'est changé tant que le Chef n'a pas dit. La colonne « proposé » est l'avis de Z0, pas une décision.

| Phrase (profil) | Aujourd'hui, qui voit | Proposé | Qui le verra en plus |
|---|---|---|---|
| Was hat sich seit gestern im Plan geändert? (Einsatzleitung) | Geschäftsführung, Teamleiter, QM, Administrator | ouvrir : elle écrit le plan, elle doit voir ce qui y a changé | Einsatzleitung |
| Zeig mir die 24 ohne Stundensatz (Einsatzleitung) | Lohnbuchhaltung, Geschäftsführung, Administrator | ne pas ouvrir : c'est la paie ; garder « Soll ich fragen? » | personne |
| Welche Dokumente fehlen für Musterstadt? (Verwaltung) | Geschäftsführung, QM | ouvrir pour les pièces du personnel (son dossier), pas pour l'Audit-Mappe | Verwaltung |
| Was wurde gestern geändert und von wem? (Verwaltung) | Geschäftsführung, Teamleiter, QM, Administrator | ouvrir seulement pour les changements de son propre domaine (personnel, documents) | Verwaltung, pour son domaine |
| Zeig mir den Verlauf von Enno Sandmark diese Woche. (Verwaltung) | Teamleiter, Geschäftsführung, QM, Administrator | ouvrir pour le dossier d'une personne, sans paie ni santé | Verwaltung |
| Was würde ein Prüfer finden? (Projektmanager) | QM, Geschäftsführung, Administrator | ouvrir pour les chantiers de ses propres projets | Projektmanager, pour ses projets |
| Welche Entscheidung wartet auf die Geschäftsführung? (Teamleiter) | Geschäftsführung, QM, Administrator | ouvrir le nombre et le titre (il coordonne), jamais le contenu de paie | Teamleiter |


Chaque phrase de V5 §4.2 (questions et ordres par domaine), §7.4, §7.5, §8 et §3, tapée chez Josan dans l'app montée au banc, sous le profil de son domaine. Monde inventé, clés de la production, base `c4/josan-fragen-1224` @ 0a910d012b5. Lot de ce tableau : `c4/z0-smart-v5-1224`, tête 05c33f3baff (contient b766fbf51b9), pas en ligne. L'assistant s'appelle Wily depuis 16:21 (F/WILY-1224.md) ; les phrases ont été jouées avant, sans « Wily, … » devant. Les noms du concept sont remplacés par ceux du monde inventé. Aucun « Ja » n'a été donné : une carte est lue, puis refermée.

Outil : `scripts/z0-smart-v5/saetze.mjs` (branche `c4/z0-smart-v5-1224`). Règle du Chef (24.12., 16:19) : une réponse n'est bonne que si elle donne la vraie valeur de la base du banc. Voir « Réponses comparées à la base du banc » : 51 valeurs vérifiées justes, 1 fausse (réparée), 1 douteuse, 2 pas tranchées, 19 réponses à côté ; restent environ 50 réponses pas comparées (celles qui demandent de refaire tout un calcul de l'app : planbar, Ruhezeit, Audit, DB-Erklärung, Stundensatz) ; les autres ne sont pas encore comparées une par une. Pas essayé : vraie base, vrai téléphone, les cinq autres langues.

| Résultat | Phrases |
|---|---|
| répond sur le sujet | 107 |
| répond À CÔTÉ de la question | 19 |
| ouvre un écran | 30 |
| carte prête pour « Ja » | 29 |
| carte : il manque une donnée | 27 |
| droit : dit qui peut | 14 |
| PAS COMPRIS | 15 |
| branché dans ce lot | 10 |
| NICHT GELESEN | 2 |
| renvoie / pas tenu | 1 |
| rien | 1 |

## Ce qui ne va pas, et à qui c'est

| Phrase | Profil | Ce que Josan fait | À qui |
|---|---|---|---|
| Plane Beispielhausen Montag bis Freitag, 22 bis 6, eine SA und zwei SiPO. | einsatzleiter | « Es fehlt ein Name » et « Wochenplan nicht gelesen » : la phrase type du concept ; le Planungsassistent la lit | S2 |
| Übersetz das für Linus Tannreich. | einsatzleiter | ordre pas compris (traduire pour une personne) | S2 |
| Schick das der Lohn | einsatzleiter | « Schick das an <Abteilung> » : destinataire inconnu ; « Frag die … » marche | S2 |
| Welche Achse ist messbar? | einsatzleiter | Plan / Ist : la phrase n'est lue ni par Josan ni par le Planungsassistent | A1 |
| Plane Beispielhausen Montag bis Freitag, Nachtschicht, eine SA und zwei SiPO | einsatzleiter | « Es fehlt ein Name » et « Wochenplan nicht gelesen » : la phrase type du concept ; le Planungsassistent la lit | S2 |
| Fordere Cleos Ausweis an. | verwaltung | un prénom au génitif n'est pas trouvé | S2 |
| Bereite die Aufnahme von Enno Sandmark vor. | verwaltung | pers-a2 pas compris quand la personne est nommée | S2 |
| Lege die Schulung „BÜP“ für Linus Tannreich am 23.10. an. | verwaltung | le thème entre guillemets n'est pas lu ; « 23.10. » devient 2027 | S2 |
| Leg den Scan zu Musterstadt ab. | verwaltung | ordre pas compris | S2 |
| Ordne den Scan vom 22.12. zu. | lnb | ln-a2 pas compris quand le jour est nommé | S2 |
| Fordere die Unterschrift des Kunden an. | lnb | sans LN nommé : destinataire inconnu, la carte ne demande pas lequel | S2 |
| Mahne die fehlenden LN von Beispielhausen. | lnb | « Beispielhausen » pas trouvé alors que « Beispielhausen Bf » existe (les questions le trouvent) | S2 |
| Schließ den November ab. | lohn | « kenne ich nicht » ; devrait dire : la clôture reste à la Lohn, et proposer « Bereite den Abschluss vor » | A5 |
| Wie kommt der Betrag zustande? | lohn | répond sur « Projektierung » : mauvais sujet | A5 / S1 |
| Erinnere die 4 an die Bestätigung | lohn | « die 4 » (les personnes de la liste d'avant) pas suivies | S2 |
| Öffne den 22.12. im Plan | lohn | lu comme « Im Plan schreiben » | S2 |
| Nimm die Zukunft aus dem Monat | lohn | ordre pas compris | A5 |
| Wie kommt Brunos Betrag zustande? | lohn | répond sur « Ohne Platz im Auto » : mauvais sujet ; « Brunos » pas lu comme une personne | A5 / S1 |
| Was sagt der Vertrag von Linus Tannreich? | lohn | renvoyé à Dokumente ; le concept le donne à la Lohn | A5 |
| Schick das an Kraftstoff | lohn | idem | S2 |
| Was wiederholt sich bei diesem Kunden? | lohn | renvoyé au QM ; le concept le donne à la Lohn (mémoire des mois) | A5 |
| Bereite die Ausgabe für Musterstadt Dienstag vor. | material | idem pour « Musterstadt » | S2 |
| Warum ist sie so schlecht? | chefin | la suite d'une question (« sie » = la marge d'avant) n'est pas suivie | S1 |
| Was läuft in 30 Tagen ab? | chefin | demande « Meintest du » au lieu de réunir Nachweise, TÜV, Führerscheine | S1 |
| Was blockiert Musterstadt? | chefin | pas compris pour une Baustelle | S1 |
| Nimm Enno Sandmark auf | chefin | ordre pas compris (Aufnahme) | S2 |
| Prüfe die Machbarkeit von A-9001. | projektmanager | ordre pas compris | S2 / ZWILLING-SMART-4 |
| Schließ Musterstadt ab. | projektmanager | ordre pas compris (fin de chantier) | S2 |
| Was wiederholt sich? | qm | renvoyé au QM ; le concept le donne à la Lohn (mémoire des mois) | A5 |
| Weise die Aufgabe „Adresse erfassen“ der Verwaltung zu. | teamleiter | le titre entre guillemets n'est pas lu | S2 |
| Lehn das ab, weil …. | teamleiter | refus motivé d'une chose : pas compris | S2 |
| Wer war heute angemeldet? | master | le banc ne sert pas la liste des comptes (déjà noté par S1) | banc |
| Setz das Recht „Plan schreiben“ für den Teamleiter. | master | lu comme « Im Plan schreiben » | S2 |
| Melde meine Ist-Zeiten für heute. | ma | le Mitarbeiter reçoit « gehört nicht zu deinem Bereich » : c'est son propre geste | MA-3 / S2 |
| Beantrage Urlaub vom 11. bis 15.1. | ma | la carte ne garde que « 15.1 » : le premier jour est perdu | MA-3 / S2 |
| Melde das Material als „nicht erhalten“. | ma | idem : « nicht erhalten » est un geste du Mitarbeiter | MA-3 / S2 |
| Melde eine Abweichung. | ma | « nicht freigegeben » ; le concept le donne au Mitarbeiter | MA-3 / S2 |
| Woche vorschlagen für Probeheim | einsatzleiter | ni Josan ni le Planungsassistent ne lisent la phrase : « Woche vorschlagen » n'est qu'un bouton | A1 |
| Mach weiter | ma | au téléphone du Mitarbeiter : répond par un manuel (au bureau : réparé dans ce lot) | MA-3 |
| Was ist offen zu Musterstadt? | teamleiter | ne rend que les Abweichungen de la Baustelle, pas les dossiers ouverts (V5 §8.4) | S1 / ZWILLING-SMART |

## Réponses comparées à la base du banc
La base inventée du banc est lue directement (`scripts/z0-smart-v5/schau.mjs <welt.tar> "<sql>"`), puis comparée à ce que Josan a répondu.

### Juste (51)
| Phrase | Josan dit | La base dit |
|---|---|---|
| Wer arbeitet am 24.12.? / Wer ist frei? | 11 Personen eingeplant | 11 personnes dans les Schichten du 24.12. |
| Welche Posten sind offen in KW 52? | 1 Posten, 100 SI, Fr 25.12., Testdorf BÜ | une seule ligne sans nom : 100 SI, 25.12., Testdorf BÜ |
| Wer ist nächste Woche abwesend? | 1 Person abwesend, 1 Antrag wartet | 1 congé accepté jusqu'au 28.12., 1 demande « eingereicht » dès le 31.12. |
| Welche Tankanfragen sind offen? | 2 | 2 « eingereicht » |
| Welcher TÜV läuft ab? | 1 abgelaufen, 1 in 60 Tagen | 18.12.2026 passé, 31.12.2026 à venir |
| Welche Fahrzeuge sind Montag frei? | 1 (XX-UE 107) | 8 voitures, 6 données, 1 à l'atelier, 1 libre |
| Wer fährt diese Woche welches Auto? | 6 vergeben, 2 ohne Fahrer | 6 avec une personne, 2 sans |
| Welche Ereignisse sind offen? | 1 Panne | 1 voiture « werkstatt » |
| Welche Häuser sind frei? | 2 Betten frei in 1 Haus | 9 lits, 7 pris le 24.12., 2 libres dans une maison |
| Prüfe die Unterkunft für Musterstadt neu | 3 Unterkünfte, 9 Betten, 7 belegt | pareil |
| Wo wohnt Enno Sandmark? / Wo wohne ich in Musterstadt? | in keiner Unterkunft | aucune Belegung à ce nom |
| Welche Abweichungen sind offen? | 1 | 1 « offen » |
| Wie viele Stunden pro Kunde? | 1.560 Std., 106 / 72 / 30 | 208 lignes × 7,5 h, une fois ôtées les absences acceptées |
| Prüfe den November. | 253 Schichten, 15 Personen | 253 lignes, 15 personnes |
| Wie viele Stunden habe ich diesen Monat? | 18 geleistete Schichten, 37,5 Std. geplant | 18 jusqu'à aujourd'hui, 5 restent ; à voir : 144 Std. = 18 × 8, alors que les 5 restantes comptent 7,5 |
| Wie viel Urlaub habe ich noch? | Urlaubsanspruch nicht eingetragen | `urlaubKonto` est vide : vrai |
| Was kostet uns die PSA dieses Jahr? | keine Bestellung eingetragen | `psaBestellungen` est vide : vrai |
| Wie viele Kilometer spart die Woche? | Kilometer nicht eingetragen | aucune Fahrgemeinschaft ne porte de kilomètres : vrai |
| Welche Belege fehlen? (Lohn et Kraftstoff) | 2 Tankbelege fehlen | 2 demandes « angenommen » sans reçu |
| Wer schuldet was? | 2 Personen schulden einen Beleg | les deux mêmes personnes |
| Wie viel Kraftstoff hat Musterstadt diesen Monat gekostet? | 3,00 € (3 Anfragen) | 3 demandes acceptées ou closes à 1 € |
| Wer fährt morgen von wo? | 2 Fahrten | 2 Fahrgemeinschaften le 25.12. |
| Was ist überfällig? | 3 Aufgaben | échéances du 22.12., du 23.12. et du 24.12. midi |
| Was wartet auf die Verwaltung? | 2 Aufgaben | 2 tâches au rôle Verwaltung, non finies |
| Wie stehen die Wochenziele? | 0 von 1 erreicht | un but de la semaine, « offen » |
| Wer hat den GSM-R Nr. 7? | trois articles sortis | les trois mouvements « ausgabe » du magasin |
| Wer hat nicht bestätigt? | 4 Schichten, 1 Person, dazu 1 abgelehnt | 6 lignes sans confirmation, dont 2 sur une Schicht « storniert » : 4 ; 1 refus |
| Welche Nachweise laufen in 30, 7, 0 Tagen ab? | 2 abgelaufen, 1 in 30 Tagen | 04.12. et 19.12. passés, 02.01.2027 à venir |
| Was fehlt Cleo Musterfeld, um planbar zu sein? | planbar, 1 Nachweis abgelaufen (Erste Hilfe) | sa pièce « Erste Hilfe » a expiré le 04.12. |
| Wie ist die Marge von A-9001? | Erlös 1,00 € (Rechnungen gestellt) | une facture de 1 € sur ce projet |
| Was kostet der Transporter Nr. 3 pro Monat? | für kein Fahrzeug Kosten gebucht | la liste des coûts de voiture est vide : vrai |
| Wessen Führerschein läuft ab? | 1 in den nächsten 60 Tagen | un permis valable jusqu'au 05.01.2027 |
| Welche Ketten laufen auf Musterstadt? | keine Kette | huit chaînes, aucune ne nomme ce chantier |
| Welche sind abgelehnt und warum? | 2 Leistungsnachweise abgelehnt | 2 « abgelehnt », motif « Unterschrift fehlt » |
| Welche Kunden lehnen am häufigsten ab? | Kunde Zwei, 2-mal | les deux refus sont sur le chantier de Kunde Zwei |
| Wo steht der LN Beispielhausen? | 1 von 5 Tagen angenommen, 2 fehlen | lundi contrôlé, mardi et mercredi déposés, jeudi et vendredi sans LN |
| Soll gegen Ist von Musterstadt? | 5.355 von 3.600 Std. (Projekt Übung Eins) | Soll 2 520 + 1 080 ; Ist 714 lignes × 7,5 h pour les deux chantiers du projet |
| Wie viele Nächte hat Enno Sandmark diesen Monat? | keine Nacht | 23 Schichten, toutes de jour |
| Welche Ist-Zeiten fehlen? | 15 von 9 Personen, 10 nicht entschieden | 8 jusqu'à hier + 7 Schichten finies aujourd'hui (sans la Schicht annulée ni la personne malade) : 15, neuf personnes ; 10 Ist « offen » |
| Was ist heute meine Schicht? / Lies mir meine Schicht vor. (Mitarbeiter) | 07:00–15:00, Musterstadt Gbf | sa ligne du 24.12. : 07:00-15:00, Musterstadt Gbf |
| Wo ist der Treffpunkt? | Musterstadt Gbf | « Treffpunkt Musterstadt Gbf » dans la Schicht |
| Wer fährt mit mir? | du fährst, mit dir zwei Personen | la Fahrgemeinschaft du 24.12. : lui au volant, les deux mêmes |
| Wer hat keinen Platz? | 2 Personen am 25.12. | 8 personnes au plan, 6 dans deux voitures |
| Welche Schulung endet wann? | keine Schulung | `schulungen` est vide : vrai |
| Welche Maßnahmen sind überfällig? / Wessen Wirksamkeit ist zu prüfen? | keine | l'unique Abweichung n'a aucune Maßnahme |
| Welche Protokolle fehlen? | bei 6 Fahrzeugen | 6 voitures données, aucun protocole dans la base |
| Vergleiche November mit Oktober beim Kraftstoff. | keine Kosten erfasst | toutes les demandes de carburant sont de décembre |
| Wie viele Überstunden hat das Team Beispielhausen? | keine Schicht länger als 8 Std. | toutes les Schichten durent 8 h |

Douteux, à S1 : « Welche Nachträge sind fällig? » répond « Es ist kein Nachtrag offen » alors que la base a un Nachtrag à l'état « entwurf » (40 Std.). Un brouillon n'est pas « fällig », mais il n'est pas « kein Nachtrag offen ».
Pas tranché : « Welche Anträge sind offen? » dit 3 ; la base a 2 absences « eingereicht » et 2 autres demandes « beantragt » (un échange, une avance) : 3 si la Verwaltung ne voit pas l'avance, sinon 4. À S1.
Pas tranché : « Welche LN fehlen für KW 51? » dit 7 manquants (dont 1 refusé) et 7 à contrôler ; la base a 7 « hochgeladen » (juste), 1 refusé, et 5 ou 6 jours sans LN selon qu'on compte le LN « digital ». À S1.
Après la réparation, vu à l'écran : « Was ist offen zu Musterstadt? » → « Bei Musterstadt Gbf ist keine Abweichung offen » ; « … zu Probeheim? » → l'écart de Probeheim.

### Faux (1), réparé dans ce lot
| Phrase | Josan disait | La base dit | Réparé |
|---|---|---|---|
| Was ist offen zu Musterstadt? | « Baustelle : Musterstadt … Eine Abweichung ist offen » | la seule Abweichung est à Probeheim | le chantier lu dans la phrase filtre aussi après « zu / auf / für » (avant : seulement « in / bei ») ; 5 essais |

### À côté de la question (19) : la valeur montrée est vraie, mais ce n'est pas ce qu'on a demandé
| Phrase | Profil | Josan répond | À qui |
|---|---|---|---|
| Was fehlt bei den 26 Fällen? | einsatzleiter | « Heute ist keine Schicht für dich geplant » | S1 |
| Was fehlt für Musterstadt Dienstag? | material | « Heute ist keine Schicht für dich geplant » | S1 |
| Was ist nicht zugeordnet? | chefin | les voitures données (la question porte sur les coûts sans Baustelle) | S1 |
| Was lief beim letzten Mal in Musterstadt schief? | chefin | « Josan denkt nach … Quelle: KI », rien d'autre | S1 |
| Was ist auffällig? | kraftstoff | « Alle 26 gelesenen Werte sind gleich », source Wochenplan, pas le carburant | S1 |
| Erzähl mir den Verlauf von gestern. | master | les actions d'aujourd'hui | S1 |
| Was war im Oktober anders? | lohn | un manuel | S1 / A5 |
| Trag Dario Beispiels Krankheit ein. | einsatzleiter | la liste des absences, pas de carte | S2 |
| Trag den Stundensatz für die 24 Personen ohne Satz ein. (deux formes) | lohn | « Ist-Zeiten im Dezember: nichts offen » | S2 / A5 |
| Bearbeite das „nicht erhalten“ von Enno Sandmark. | material | trois sections de manuel | S2 |
| Bereite die Entscheidung über Ennos Anfrage vor. | kraftstoff | « Mein Regelkreis » | S2 |
| Ordne den Beleg vom 22.12. zu. | kraftstoff | « Mein Regelkreis » | S2 |
| Stell die Autos für Musterstadt Dienstag zusammen. | fahrgemeinschaft | la liste du Fuhrpark, pas de carte | S2 |
| Bereite die Audit-Probe für A-9001 vor | chefin | « noch keine Audit-Probe gezogen », pas de carte | S2 |
| Schreib die Lektion „Treffpunkt vor Beginn klären“ für Musterstadt. | qm | les Fahrgemeinschaften | S2 |
| Verschieb das auf Freitag. | teamleiter | la liste des absences | S2 |
| Bestätige meine Schicht am Freitag. | ma | décrit la Schicht du vendredi (juste), mais ne confirme rien et ne propose pas de carte | MA-3 / S2 |
| Zeig die AZK-Abweichungen | lohn | « Keine Abweichung ist offen », du registre de la qualité : ce n'est pas le compte de temps | A5 / S1 |

### Le monde du banc lui-même
L'Abweichung du banc porte `baustelle` au lieu de `ziel` (la forme de l'app) : aucun filtre par chantier ne peut la trouver. À corriger dans le monde du banc (`scripts/planspiel-abnahme-1222/woche.mjs`), sinon « Welche Abweichungen sind offen in Probeheim? » ne se vérifie pas au banc.

## Branché dans ce lot (b766fbf51b9, pas en ligne)
Vu dans l'app montée, 1440 et 390, profil Einsatzleitung ; le « Ja » de la carte ouvre seulement le plan. La Lohn ne reçoit pas la carte (pas de droit sur le plan).

| Phrase chez Josan | Après « Ja », le Planungsassistent répond |
|---|---|
| Wie weit ist Enno Sandmark von Musterstadt? | « Enno Sandmark – Musterstadt Gbf: Diese Strecke ist noch nicht berechnet. » |
| Wer wohnt am nächsten an Beispielhausen? | « Für diese Baustelle ist noch keine Strecke berechnet. » |
| Welche Strecken sind nicht berechnet? | « 0 von 159 Strecken sind berechnet. » et la liste par Baustelle |
| Warum Enno Sandmark und nicht Bruno Probst-Probe? | « Dazu brauche ich einen Vorschlag. Bitte zuerst „Woche vorschlagen“ drücken. » |
| Bevorzuge diese Woche kurze Wege | « Reihenfolge der Vorschläge: Ausgewogen → Zuerst die kürzesten Wege » |
| Zurück auf Ausgewogen | « Diese Reihenfolge gilt schon: Ausgewogen. » |
| Vergleiche die Variante günstig mit wenigste Änderungen | les deux variantes côte à côte |
| Speichere die Variante | « Dazu brauche ich einen Vorschlag. » |
| Was fehlt, damit die Woche optimierbar ist? | le bloc « Was fehlt, damit die Woche bewertbar ist » rempli (par métier) |
| Mach weiter (Teamleiter, Lohn) | la liste « Was jetzt bei dir liegt », plus un manuel |

Le monde inventé du banc n'a aucune distance calculée : les réponses « nicht berechnet » sont justes pour ce monde. Pas vu avec de vraies distances.

## Les lignes du V5 qui ne sont pas des phrases
Lu dans le code de la base 0a910d012b5 et dans les tableaux des autres fenêtres ; je n'ai pas rejoué chaque écran aujourd'hui.

| Ligne du V5 | État | Où est la preuve / ce qui manque |
|---|---|---|
| §4.3 lire le matin, dire par quoi commencer | FAIT, en ligne (zug21) | « Dein Tag », ma part de SMART-JOSAN-100 : 15 profils à 390 |
| §4.3 parler le premier dans l'écran | FAIT | bande « Josan denkt mit » ; rien en haut de l'écran (ordre 556) |
| §4.3 relancer ce qui attend depuis un jour | FAIT | « Etwas wartet seit gestern auf dein Ja » (livre des ordres) |
| §4.3 veiller sur ce qu'on lui a confié | FAIT | Wachen (S2) ; côté serveur : lot 5d2e26504ea, pas en ligne |
| §4.3 tenir le livre des ordres | FAIT | Aufträge (S2) |
| §4.3 relayer au profil compétent | FAIT | « Nachfragen » / « Frag die … » ; manque : « Schick das an <Abteilung> » (S2, plus haut) |
| §4.3 rendre compte le soir | FAIT, en ligne | « Dein Abend » dès 16 h ; vu 3 profils seulement |
| §4.3 expliquer chaque chiffre | en partie | « Warum? » sous les réponses ; « Wie kommt der Betrag zustande? » répond à côté (A5 / S1) |
| §4.3 se souvenir des refus motivés | FAIT dans la bande | la bande ne remontre pas une chose refusée ou reportée ; « Lehn das ab, weil … » chez Josan : pas compris (S2) |
| §4.3 dire ce qu'il n'a pas lu | en cours | N1 à N9 de NICHT-GELESEN-1224 (Z3 : 1 634 cas mesurés) |
| §8.1 à §8.3 le dossier a une page, partagé, fermé sur un fait | FAIT pour les faits du serveur ; fermeture seule : lots 5c67ceac13e et 68c5bc639cb, pas en ligne | T1 à T6 : ZWILLING-SMART-1 à 4 |
| §8.4 Josan parle en dossiers | 2 sur 3 | « Was wartet auf mich? » oui ; « Mach weiter » ce lot ; « Was ist offen zu <Baustelle>? » : seulement les Abweichungen |
| §9 Herkunft de chaque nombre | en partie | voir « expliquer chaque chiffre » |
| §12.4 le catalogue mesuré, chaque phrase mal lue devient un cas | FAIT ici | ce tableau ; `scripts/z0-smart-v5/saetze.mjs` rejoue les 255 |
| §12.5 et §12.6 la bande et la boucle mesurées | FAIT, en ligne | « 30 % der Hinweise … » ; il faut des semaines de vraies données |

## Droits : Josan dit qui peut voir, et propose de demander
POUR LE CHEF, sept phrases : le concept V5 les donne à ce profil, les droits d'aujourd'hui non. Faut-il ouvrir ce droit au profil, ou la phrase reste-t-elle « demander à qui peut » ? Rien n'est changé ici.
Les sept autres réponses « gehört nicht zu deinem Bereich » ne sont pas des questions de droit mais des phrases mal lues (Lohn : quatre ; Mitarbeiter : trois) : elles sont dans « Ce qui ne va pas ».

| Phrase | Profil | Josan dit |
|---|---|---|
| Was hat sich seit gestern im Plan geändert? | einsatzleiter | « Änderungen im Plan » : Geschäftsführung oder Teamleiter |
| Zeig mir die 24 ohne Stundensatz | einsatzleiter | « Fehlende Stundensätze » : Lohnbuchhaltung oder Geschäftsführung |
| Welche Dokumente fehlen für Musterstadt? | verwaltung | « Fehlende Dokumente » : Geschäftsführung oder Qualitätsmanagement |
| Was wurde gestern geändert und von wem? | verwaltung | « Änderungen » : Geschäftsführung oder Teamleiter |
| Zeig mir den Verlauf von Enno Sandmark diese Woche. | verwaltung | « Verlauf » : Teamleiter, Geschäftsführung, Qualitätsmanagement, Administrator |
| Was würde ein Prüfer finden? | projektmanager | « Blick des Prüfers » : Qualitätsmanagement oder Geschäftsführung |
| Welche Entscheidung wartet auf die Geschäftsführung? | teamleiter | « Wartet auf die Geschäftsführung » : Geschäftsführung oder Qualitätsmanagement |

## Toutes les phrases


### Planung (einsatzleiter)
| Phrase | | Résultat |
|---|---|---|
| Wer arbeitet am 24.12.? | question | répond |
| Wer ist frei? | question | répond |
| Wer kann die SA in Musterstadt machen? | question | répond |
| Wer hat nicht bestätigt? | question | répond |
| Wer hat diese Woche zu wenig Ruhe? | question | répond |
| Welche Posten sind offen in KW 52? | question | répond |
| Welche Schichten sind unvollständig? | question | répond |
| Wer ist nächste Woche abwesend? | question | répond |
| Wie viele Nächte hat Enno Sandmark diesen Monat? | question | répond |
| Was hat sich seit gestern im Plan geändert? | question | droit : dit qui peut |
| Plane Beispielhausen Montag bis Freitag, 22 bis 6, eine SA und zwei SiPO. | ordre | carte : il manque une donnée : voir plus haut |
| Dupliziere Musterstadt Dienstag auf Mittwoch. | ordre | carte prête pour « Ja » |
| Lege eine Nachtschicht auf dieselbe Zeile. | ordre | ouvre un écran |
| Fülle die offenen Posten der KW 52. | ordre | carte prête pour « Ja » |
| Tausche Enno Sandmark und Bruno Probst-Probe am Freitag. | ordre | carte prête pour « Ja » |
| Such einen Ersatz für Dario Beispiel. | ordre | carte prête pour « Ja » |
| Frag Linus Tannreich nach seiner Verfügbarkeit. | ordre | carte prête pour « Ja » |
| Erinnere alle Unbestätigten der KW 51. | ordre | carte : il manque une donnée |
| Trag Dario Beispiels Krankheit ein. | ordre | répond |
| Kopiere die Woche 41 auf 42. | ordre | carte prête pour « Ja » |
| Nimm den Vorschlag zurück. | ordre | ouvre un écran |

### Kommunikation (einsatzleiter)
| Phrase | | Résultat |
|---|---|---|
| Was ist seit gestern im Chat Beispielhausen passiert? | question | répond |
| Welche Frage ist seit zwei Stunden unbeantwortet? | question | répond |
| Wer hat die Planänderung noch nicht gelesen? | question | répond |
| Schick dem Team Beispielhausen : Treffpunkt ab morgen Bahnhof Nord. | ordre | carte prête pour « Ja » |
| Bereite die WhatsApp-Nachricht mit dem Plan vor. | ordre | ouvre un écran |
| Übersetz das für Linus Tannreich. | ordre | PAS COMPRIS : voir plus haut |
| Erinnere Enno Sandmark an die Bestätigung. | ordre | carte prête pour « Ja » |

### §7/§8/§3 (einsatzleiter)
| Phrase | | Résultat |
|---|---|---|
| Bevorzuge diese Woche kurze Wege | §7, §8, §3 | branché dans ce lot |
| Warum Enno Sandmark und nicht Bruno Probst-Probe? | §7, §8, §3 | branché dans ce lot |
| Zurück auf Ausgewogen | §7, §8, §3 | branché dans ce lot |
| Zeig mir die 24 ohne Stundensatz | §7, §8, §3 | droit : dit qui peut |
| Schick das der Lohn | §7, §8, §3 | carte : il manque une donnée : voir plus haut |
| Was fehlt, damit die Woche optimierbar ist? | §7, §8, §3 | branché dans ce lot |
| Was fehlt bei den 26 Fällen? | §7, §8, §3 | répond |
| Prüfe die Unterkunft für Musterstadt neu | §7, §8, §3 | répond |
| Fordere die Ist-Zeiten der KW 51 an | §7, §8, §3 | carte : il manque une donnée |
| Welche Achse ist messbar? | §7, §8, §3 | PAS COMPRIS : voir plus haut |
| Was wäre, wenn Enno Sandmark nächste Woche krank ist? | §7, §8, §3 | NICHT GELESEN |
| Vergleiche die Variante günstig mit wenigste Änderungen | §7, §8, §3 | branché dans ce lot |
| Speichere die Variante | §7, §8, §3 | branché dans ce lot |
| Wie weit ist Enno Sandmark von Musterstadt? | §7, §8, §3 | branché dans ce lot |
| Wer wohnt am nächsten an Beispielhausen? | §7, §8, §3 | branché dans ce lot |
| Welche Strecken sind nicht berechnet? | §7, §8, §3 | branché dans ce lot |
| Woche vorschlagen für Probeheim | §7, §8, §3 | PAS COMPRIS : voir plus haut |
| Plane Beispielhausen Montag bis Freitag, Nachtschicht, eine SA und zwei SiPO | §7, §8, §3 | carte : il manque une donnée : voir plus haut |
| Fülle die offenen Posten der KW 52 | §7, §8, §3 | carte prête pour « Ja » |
| Dupliziere Musterstadt Dienstag auf Mittwoch | §7, §8, §3 | carte prête pour « Ja » |
| Tausche Enno Sandmark und Bruno Probst-Probe am Freitag | §7, §8, §3 | carte prête pour « Ja » |
| Such einen Ersatz für Dario Beispiel am Freitag | §7, §8, §3 | carte prête pour « Ja » |
| Kopiere die Woche 41 auf 42 | §7, §8, §3 | carte prête pour « Ja » |

### Personen & Verwaltung (verwaltung)
| Phrase | | Résultat |
|---|---|---|
| Welche Nachweise laufen in 30, 7, 0 Tagen ab? | question | répond |
| Wer ist nicht planbar und warum? | question | répond |
| Was fehlt Cleo Musterfeld, um planbar zu sein? | question | répond |
| Welche Unterweisungen fehlen für Musterstadt? | question | répond |
| Wer hat noch Resturlaub? | question | répond |
| Welche Anträge sind offen? | question | répond |
| Was kostet uns die PSA dieses Jahr? | question | répond |
| Welche Schulung endet wann? | question | répond |
| Fordere Cleos Ausweis an. | ordre | carte : il manque une donnée : voir plus haut |
| Bereite die Aufnahme von Enno Sandmark vor. | ordre | PAS COMPRIS : voir plus haut |
| Weise Enno Sandmark die vierzehn Unterweisungen zu. | ordre | carte prête pour « Ja » |
| Genehmige den Urlaub von Bruno Probst-Probe. | ordre | carte : il manque une donnée |
| Lege die Schulung „BÜP“ für Linus Tannreich am 23.10. an. | ordre | carte : il manque une donnée : voir plus haut |
| Erinnere alle, deren Nachweis in 7 Tagen abläuft. | ordre | carte prête pour « Ja » |

### Dokumente & Datencenter (verwaltung)
| Phrase | | Résultat |
|---|---|---|
| Welche Dokumente fehlen für Musterstadt? | question | droit : dit qui peut |
| Wo ist der Mietvertrag der Unterkunft? | question | répond |
| Was wurde gestern geändert und von wem? | question | droit : dit qui peut |
| Was beweist dieses Dokument? | question | répond |
| Welche Dokumentation hat die Verwaltung? | question | répond |
| Leg den Scan zu Musterstadt ab. | ordre | PAS COMPRIS : voir plus haut |
| Erstell die Dokumentation der Abteilung für November. | ordre | ouvre un écran |
| Erstell das Nachweis-Paket. | ordre | ouvre un écran |
| Zeig mir den Verlauf von Enno Sandmark diese Woche. | ordre | droit : dit qui peut |

### Leistungsnachweise (lnb)
| Phrase | | Résultat |
|---|---|---|
| Welche LN fehlen für KW 51? | question | répond |
| Welche sind abgelehnt und warum? | question | répond |
| Welche Scans sind nicht zugeordnet? | question | répond |
| Wo steht der LN Beispielhausen? | question | répond |
| Was fehlt dem Entwurf von Musterstadt? | question | répond |
| Welche Kunden lehnen am häufigsten ab? | question | répond |
| Bereite die LN der KW 51 für Infrago vor. | ordre | répond |
| Ordne den Scan vom 22.12. zu. | ordre | PAS COMPRIS : voir plus haut |
| Fordere die Unterschrift des Kunden an. | ordre | carte : il manque une donnée : voir plus haut |
| Mahne die fehlenden LN von Beispielhausen. | ordre | carte : il manque une donnée : voir plus haut |
| Sag mir, wenn der LN Beispielhausen da ist. | ordre | carte prête pour « Ja » |
| Erstelle das Nachweis-Paket für A-9001. | ordre | ouvre un écran |

### Lohn (lohn)
| Phrase | | Résultat |
|---|---|---|
| Prüfe den November. | question | répond |
| Was blockiert den Abschluss? | question | répond |
| Was blockiert Enno Sandmark? | question | répond |
| Welche Ist-Zeiten fehlen? | question | répond |
| Erkläre mir die Zuschläge von Bruno Probst-Probe. | question | répond |
| Wer hat Ist unter Plan ohne Grund? | question | répond |
| Welche Belege fehlen? | question | répond |
| Wie viele Überstunden hat das Team Beispielhausen? | question | répond |
| Was unterscheidet die Büro-Abrechnung? | question | répond |
| Fordere die fehlenden Ist-Zeiten an. | ordre | carte prête pour « Ja » |
| Fordere die Tankbelege von Enno Sandmark und Bruno Probst-Probe an. | ordre | carte : il manque une donnée |
| Simuliere den Abschluss ohne die offenen Punkte. | ordre | ouvre un écran |
| Bereite die Nachweise des Monats vor. | ordre | ouvre un écran |
| Trag den Stundensatz für die 24 Personen ohne Satz ein. | ordre | répond |
| Schließ den November ab. | ordre | PAS COMPRIS : voir plus haut |

### §7/§8/§3 (lohn)
| Phrase | | Résultat |
|---|---|---|
| Wie kommt der Betrag zustande? | §7, §8, §3 | droit : dit qui peut : voir plus haut |
| Erinnere die 4 an die Bestätigung | §7, §8, §3 | carte : il manque une donnée : voir plus haut |
| Fordere die Ist-Zeiten an | §7, §8, §3 | carte prête pour « Ja » |
| Zeig mir den 22.12. von Bruno Probst-Probe | §7, §8, §3 | ouvre un écran |
| Öffne den 22.12. im Plan | §7, §8, §3 | carte : il manque une donnée : voir plus haut |
| Erklär mir den 22.12. von Cleo Musterfeld | §7, §8, §3 | ouvre un écran |
| Nimm die Zukunft aus dem Monat | §7, §8, §3 | PAS COMPRIS : voir plus haut |
| Zeig die 2 Zulagen | §7, §8, §3 | ouvre un écran |
| Wie kommt Brunos Betrag zustande? | §7, §8, §3 | droit : dit qui peut : voir plus haut |
| Zeig die AZK-Abweichungen | §7, §8, §3 | répond |
| Was sagt der Vertrag von Linus Tannreich? | §7, §8, §3 | droit : dit qui peut : voir plus haut |
| Schlag die Einbehaltung vor | §7, §8, §3 | ouvre un écran |
| Schick das an Kraftstoff | §7, §8, §3 | carte : il manque une donnée : voir plus haut |
| Was war im Oktober anders? | §7, §8, §3 | répond |
| Was wiederholt sich bei diesem Kunden? | §7, §8, §3 | droit : dit qui peut : voir plus haut |
| Trag den Stundensatz für die 24 ein | §7, §8, §3 | répond |
| Bereite den Abschluss vor | §7, §8, §3 | ouvre un écran |

### Material (material)
| Phrase | | Résultat |
|---|---|---|
| Was geht heute raus? | question | répond |
| Was ist überfällig zurück? | question | répond |
| Was fehlt für Musterstadt Dienstag? | question | répond |
| Wer hat den GSM-R Nr. 7? | question | répond |
| Was wurde „nicht erhalten“ gemeldet? | question | répond |
| Was brauchte der letzte vergleichbare Auftrag? | question | répond |
| Bereite die Ausgabe für Musterstadt Dienstag vor. | ordre | carte : il manque une donnée : voir plus haut |
| Mahne die Rückgabe von Bruno Probst-Probe. | ordre | carte : il manque une donnée |
| Bearbeite das „nicht erhalten“ von Enno Sandmark. | ordre | répond |
| Lege den Bedarf für A-9001 an. | ordre | carte : il manque une donnée |

### Fuhrpark (fuhrpark)
| Phrase | | Résultat |
|---|---|---|
| Welche Fahrzeuge sind Montag frei? | question | répond |
| Welche Protokolle fehlen? | question | répond |
| Welcher TÜV läuft ab? | question | répond |
| Wessen Führerschein läuft ab? | question | répond |
| Was kostet der Transporter Nr. 3 pro Monat? | question | répond |
| Wer fährt diese Woche welches Auto? | question | répond |
| Welche Ereignisse sind offen? | question | répond |
| Weise Enno Sandmark für KW 52 den Transporter Nr. 3 zu. | ordre | carte : il manque une donnée |
| Fordere das Protokoll von Bruno Probst-Probe an. | ordre | carte : il manque une donnée |
| Lege den TÜV-Termin an. | ordre | carte : il manque une donnée |
| Bereite die Fahrten der Woche vor. | ordre | ouvre un écran |
| Melde das Ereignis vom 22.12. der Versicherung. | ordre | ouvre un écran |

### Kraftstoff (kraftstoff)
| Phrase | | Résultat |
|---|---|---|
| Welche Tankanfragen sind offen? | question | répond |
| Welche Belege fehlen? | question | répond |
| Wer schuldet was? | question | répond |
| Wie viel Kraftstoff hat Musterstadt diesen Monat gekostet? | question | répond |
| Was ist auffällig? | question | répond |
| Bereite die Entscheidung über Ennos Anfrage vor. | ordre | répond |
| Ordne den Beleg vom 22.12. zu. | ordre | répond |
| Schlag die Einbehaltung vor. | ordre | ouvre un écran |
| Fordere die fehlenden Belege an. | ordre | carte prête pour « Ja » |

### Unterkunft (unterkunft)
| Phrase | | Résultat |
|---|---|---|
| Wer braucht nächste Woche ein Bett? | question | répond |
| Welche Häuser sind frei? | question | répond |
| Wo wohnt Enno Sandmark? | question | répond |
| Was kostet Musterstadt mit Unterkunft gegen Fahrt? | question | répond |
| Welche Entscheidungen hat die Prüfung vorbereitet? | question | répond |
| Was war beim letzten Aufenthalt zu beachten? | question | répond |
| Buche eine Unterkunft in Musterstadt, Dienstag bis Donnerstag, drei Personen. | ordre | carte prête pour « Ja » |
| Beende die Unterkunft von Bruno Probst-Probe. | ordre | carte prête pour « Ja » |
| Vergleiche Fahrt gegen Unterkunft für A-9001. | ordre | ouvre un écran |
| Prüfe die 26 nicht beurteilbaren Fälle. | ordre | ouvre un écran |

### Fahrgemeinschaft (fahrgemeinschaft)
| Phrase | | Résultat |
|---|---|---|
| Wer fährt morgen von wo? | question | répond |
| Wer hat keinen Platz? | question | répond |
| Welche Fahrt ist nach der Planänderung zu prüfen? | question | répond |
| Wie viele Kilometer spart die Woche? | question | répond |
| Stell die Autos für Musterstadt Dienstag zusammen. | ordre | répond |
| Informiere die Besatzung von Auto 2. | ordre | carte : il manque une donnée |
| Bestätige die Fahrt. | ordre | carte prête pour « Ja » |
| Prüfe die Fahrten nach dem Ersatz. | ordre | ouvre un écran |

### Wirtschaft & Statistik (chefin)
| Phrase | | Résultat |
|---|---|---|
| Wie ist die Marge von A-9001? | question | répond |
| Warum ist sie so schlecht? | question | PAS COMPRIS : voir plus haut |
| Vergleiche November mit Oktober beim Kraftstoff. | question | répond |
| Was ist nicht zugeordnet? | question | répond |
| Welche Kosten sind auffällig? | question | répond |
| Wie viele Stunden pro Kunde? | question | répond |
| Was hat Josan diese Woche verhindert? | question | répond |
| Erstell den Wochenbericht. | ordre | carte prête pour « Ja » |
| Ordne die 12 offenen Kosten zu. | ordre | ouvre un écran |
| Simuliere A-9001 mit Unterkunft statt Fahrt. | ordre | ouvre un écran |
| Bereite den Monatsbericht für die Geschäftsführung vor. | ordre | ouvre un écran |
| Speichere die Variante. | ordre | ouvre un écran |

### §7/§8/§3 (chefin)
| Phrase | | Résultat |
|---|---|---|
| Zeig mir alles zu Musterstadt | §7, §8, §3 | ouvre un écran |
| Was läuft in 30 Tagen ab? | §7, §8, §3 | PAS COMPRIS : voir plus haut |
| Was fehlt uns in KW 44? | §7, §8, §3 | répond |
| Wer ist nächsten Monat nicht planbar? | §7, §8, §3 | répond |
| Was lief beim letzten Mal in Musterstadt schief? | §7, §8, §3 | répond |
| Welche Lektionen gelten für diese Woche? | §7, §8, §3 | répond |
| Was blockiert Musterstadt? | §7, §8, §3 | PAS COMPRIS : voir plus haut |
| Such einen Ersatz für Dario Beispiel | §7, §8, §3 | carte prête pour « Ja » |
| Nimm Enno Sandmark auf | §7, §8, §3 | PAS COMPRIS : voir plus haut |
| Bereite die Audit-Probe für A-9001 vor | §7, §8, §3 | répond |
| Was hat Josan verhindert? | §7, §8, §3 | répond |

### Projekte & Aufträge (projektmanager)
| Phrase | | Résultat |
|---|---|---|
| Können wir A-9001 annehmen? | question | répond |
| Was fehlt uns dafür? | question | répond |
| Soll gegen Ist von Musterstadt? | question | répond |
| Welche Nachträge sind fällig? | question | répond |
| Welche Ketten laufen auf Musterstadt? | question | répond |
| Was würde ein Prüfer finden? | question | droit : dit qui peut |
| Prüfe die Machbarkeit von A-9001. | ordre | PAS COMPRIS : voir plus haut |
| Lege die Baustelle aus dem Auftrag an. | ordre | carte prête pour « Ja » |
| Schließ Musterstadt ab. | ordre | PAS COMPRIS : voir plus haut |
| Bereite den Kundentermin vor. | ordre | ouvre un écran |
| Erstell den Nachtrag. | ordre | carte prête pour « Ja » |

### Qualität & Audit (qm)
| Phrase | | Résultat |
|---|---|---|
| Welche Abweichungen sind offen? | question | répond |
| Welche Maßnahmen sind überfällig? | question | répond |
| Wessen Wirksamkeit ist zu prüfen? | question | répond |
| Was würde ein Prüfer morgen in Musterstadt finden? | question | répond |
| Wie steht die DB-Erklärung? | question | répond |
| Was wiederholt sich? | question | répond : voir plus haut |
| Erfass eine Abweichung zu Musterstadt. | ordre | carte : il manque une donnée |
| Lege die Maßnahme an. | ordre | carte : il manque une donnée |
| Starte die Audit-Probe für A-9001. | ordre | ouvre un écran |
| Bereite das Nachweis-Paket vor. | ordre | ouvre un écran |
| Schreib die Lektion „Treffpunkt vor Beginn klären“ für Musterstadt. | ordre | répond |
| Bereite die Meldung an den Auftraggeber vor. | ordre | ouvre un écran |

### Koordination & Aufgaben (teamleiter)
| Phrase | | Résultat |
|---|---|---|
| Was ist heute meins? | question | répond |
| Was wartet auf die Verwaltung? | question | répond |
| Was ist überfällig? | question | répond |
| Welche Entscheidung wartet auf die Geschäftsführung? | question | droit : dit qui peut |
| Wer hat zu viele Aufgaben? | question | renvoie / pas tenu |
| Wie stehen die Wochenziele? | question | répond |
| Weise die Aufgabe „Adresse erfassen“ der Verwaltung zu. | ordre | carte : il manque une donnée : voir plus haut |
| Verschieb das auf Freitag. | ordre | répond |
| Lehn das ab, weil …. | ordre | PAS COMPRIS : voir plus haut |
| Frag die Verwaltung für mich. | ordre | carte prête pour « Ja » |
| Setz das Wochenziel. | ordre | carte : il manque une donnée |

### §7/§8/§3 (teamleiter)
| Phrase | | Résultat |
|---|---|---|
| Was ist offen zu Musterstadt? | §7, §8, §3 | répond |
| Was wartet auf mich? | §7, §8, §3 | répond |
| Mach weiter | §7, §8, §3 | branché dans ce lot (bureau) |

### System (master)
| Phrase | | Résultat |
|---|---|---|
| Wie geht es dem System? | question | répond |
| Was hat sich seit gestern geändert? | question | répond |
| Welche Rechte hat die Verwaltung? | question | répond |
| Wer war heute angemeldet? | question | NICHT GELESEN : voir plus haut |
| Welche Daten sind doppelt oder widersprüchlich? | question | répond |
| Lade Enno Sandmark zur App ein. | ordre | carte : il manque une donnée |
| Setz das Recht „Plan schreiben“ für den Teamleiter. | ordre | carte : il manque une donnée : voir plus haut |
| Spiel die Sicherung ein. | ordre | ouvre un écran |
| Bereinige die 22 unbekannten Namen des Imports. | ordre | ouvre un écran |
| Erzähl mir den Verlauf von gestern. | ordre | répond |

### Mitarbeiter (ma)
| Phrase | | Résultat |
|---|---|---|
| Was ist heute meine Schicht? | question | répond |
| Wo ist der Treffpunkt? | question | répond |
| Was fehlt mir noch für morgen? | question | répond |
| Was muss ich unterschreiben? | question | répond |
| Wie viele Stunden habe ich diesen Monat? | question | répond |
| Wie viel Urlaub habe ich noch? | question | répond |
| Wo wohne ich in Musterstadt? | question | répond |
| Wer fährt mit mir? | question | répond |
| Was ist eine BÜ-Sicherung? | question | répond |
| Wie mache ich …? | question | répond |
| Bestätige meine Schicht am Freitag. | ordre | répond |
| Melde meine Ist-Zeiten für heute. | ordre | droit : dit qui peut : voir plus haut |
| Lade meinen Tankbeleg hoch. | ordre | carte prête pour « Ja » |
| Beantrage Urlaub vom 11. bis 15.1. | ordre | rien : voir plus haut |
| Melde das Material als „nicht erhalten“. | ordre | droit : dit qui peut : voir plus haut |
| Melde eine Abweichung. | ordre | droit : dit qui peut : voir plus haut |
| Sag der Dispo, dass ich morgen krank bin. | ordre | carte prête pour « Ja » |

### §7/§8/§3 (ma)
| Phrase | | Résultat |
|---|---|---|
| Lies mir meine Schicht vor.einsatzleiter|Plane Beispielhausen am Montag, 22 bis 6, eine SA und zwei SI | §7, §8, §3 | répond |
