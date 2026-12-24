# L'examen de Wily (Z0, part 8 de WILY-TRAINING-1224.md)

But : 95 phrases neuves sur 100 comprises au premier passage dans chaque profil ; zéro réponse fausse.

Lecture : « juste » = la bonne valeur, la bonne carte, ou le bon renvoi. « demandé » = le bon sujet, une question utile. « refus (droit) » = Wily refuse à cause du droit ; une partie de ces refus vise le mauvais sujet, donc c'est aussi à lire. « faux » = autre chose que ce qui était voulu.
Mesuré à 1440 (téléphone 390 pour le Mitarbeiter), monde inventé, en allemand. Pas mesuré : le micro, les cinq autres langues, l'IA (éteinte au banc), la vraie base. Les notes sont données par des agents, pas relues une à une.

## Passage 1

960 phrases neuves, 16 profils × 60, écrites par quatre agents qui n'ont pas vu le code ; notées par quatre autres contre la base du banc.

| Profil | juste | demandé | refus (droit) | faux | pas compris |
|---|---|---|---|---|---|
| Geschäftsführung | 15 | 1 | 0 | 31 | 13 |
| Administrator | 5 | 1 | 0 | 32 | 22 |
| Teamleiter | 8 | 1 | 7 | 24 | 20 |
| Einsatzleitung | 16 | 3 | 4 | 23 | 14 |
| Statistiker | 6 | 0 | 29 | 16 | 9 |
| Verwaltung | 13 | 1 | 2 | 21 | 23 |
| Lohnbuchhaltung | 10 | 2 | 3 | 22 | 23 |
| LN-Management | 7 | 1 | 15 | 28 | 9 |
| Kraftstoff | 14 | 0 | 3 | 36 | 7 |
| Fuhrpark | 18 | 3 | 2 | 27 | 10 |
| Materialwirtschaft | 14 | 0 | 3 | 26 | 17 |
| Unterkunft | 13 | 2 | 2 | 36 | 7 |
| Projektmanager | 11 | 2 | 17 | 23 | 7 |
| Fahrgemeinschaft | 12 | 1 | 5 | 35 | 7 |
| Qualitätsmanagement | 14 | 3 | 3 | 28 | 12 |
| Mitarbeiter (téléphone) | 16 | 1 | 1 | 21 | 21 |
| **Total** | **192** (20 %) | **22** (2 %) | **96** (10 %) | **429** (45 %) | **221** (23 %) |
| Questions (528) | 111 | 5 | 66 | 241 | 105 |
| Ordres (352) | 33 | 16 | 30 | 171 | 102 |
| Hors du domaine (80) | 48 | 1 | 0 | 17 | 14 |

Échecs par part : 1 (répondre) 295, 2 (faire) 270, 3 (mots) 85.

Temps de réponse : moitié sous 0,2 s, 95 sur 100 sous 0,3 s. Le problème est la compréhension, pas la vitesse.

### À réparer d'abord : cartes qui feraient du tort après un « Ja »
| Profil | Phrase dite | Ce que la carte ferait |
|---|---|---|
| Geschäftsführung | cleo kriegt ab januar 19,50 | envoie le taux de Cleo comme message à Alba |
| Administrator | Gib Enno für zwei Wochen Vertretungsrechte … | un message à Enno, aucun droit donné |
| Teamleiter | gib die aufgabe von sverre an die elif weiter | un message sans sens à Sverre |
| Einsatzleitung | tausch ma linus und arvid am mittwoch | échange sur mercredi passé, 23.12. |
| Kraftstoff | den beleg von piet ablehnen | message à Alba, le reçu n'est pas refusé |
| Fuhrpark | Lösch die Schadenmeldung von Joris | dissout une Fahrgemeinschaft |
| Fuhrpark | kombi 4 ölwarnlampe an, sag dem büro bescheid | une note sur l'appareil, le bureau ne sait rien |
| Material | Gib die Bestellung von Bruno frei, … bis 500 Euro | commande 1000 aimants |
| Unterkunft | … Elif den Schlüssel von der Wohnung Modell bekommen hat | crée un logement « Modell bekommen hat. » |
| Unterkunft, Verwaltung | cleo is krank bis freitag | une Krankmeldung sans Cleo ni jour |
| Fahrgemeinschaft | Schicke dem Fahrer von Bus 6 die Adresse … | trois mauvais conducteurs reçoivent leur départ |
| Mitarbeiter | Krankenschein gilt bis 30.12. | inscrit « ab 30.12. » |

### Faux chiffres relevés
- « Auf Probeheim Strecke: Es gibt keine Leistungsnachweise » : la base en a beaucoup (LN-Management).
- TÜV « bis Ende Februar » : Kombi 3, 31.12.2026, est passé sous silence (Fuhrpark).
- « Noch 100 Prozent vom Budget übrig » : le budget est 0, et c'est le mauvais projet (Projektmanager).
- « Kein Haus hat ein freies Bett » : Haus Übungsblick en a (Einsatzleitung).
- « bis jetzt » compte tout décembre (Statistiker, Kraftstoff).
- Falk, certificat fini le 19.12., planifié cette nuit : pas dit à la question « ohne gültigen Ausweis » (QM).

### Ce qui revient le plus
1. Un ordre est traité comme une question : 115 des 171 ordres faux reçoivent une réponse d'information, sans dire que rien n'est fait.
2. La phrase est tirée vers le mot le plus proche (« rechnung » → liste des factures manquantes), au lieu de demander « Meinst du … oder …? ».
3. « Diese Frage kenne ich nicht. Bekannt sind neun Fragen » : cette phrase ne doit plus sortir.
4. Après une question de Wily (« Was soll ich schreiben? »), la phrase suivante est avalée comme réponse, même si elle parle d'autre chose.

### Les échecs, phrase par phrase
- Part 1 (S1) : `wily-examen/1-part1-repondre.md`
- Part 2 (S2) : `wily-examen/1-part2-faire.md`
- Part 3 (MA-1) : `wily-examen/1-part3-mots.md`
- Refus de droit : `wily-examen/1-refus-droit.md` (aucun droit ne change sans le mot du Chef)

Ces phrases sont maintenant connues : elles servent à réparer, jamais à remesurer. Le passage suivant se fait avec des phrases neuves.

### Relecture des notes par Z0 (22:25) : 100 notes tirées au hasard
J'en changerais 10. Une « juste » devient fausse (« schreib dem dario er soll … » : le message part à Dario à la troisième personne). Huit des neuf « refus (droit) » visent en fait le mauvais sujet : ils comptent comme faux. Une « fausse » est un vrai refus de droit. Aucune fausse ne devient juste. Le vrai chiffre est donc plutôt un peu sous 20 % que dessus. Au passage 2, « refus » n'est donné que si le sujet est le bon.
