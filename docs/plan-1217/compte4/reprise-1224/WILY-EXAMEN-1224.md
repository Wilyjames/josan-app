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

## Passage 2

960 phrases neuves, 16 profils × 60, écrites par quatre agents qui n'ont pas vu le code ; notées par quatre autres contre la base du banc.

| Profil | juste | demandé | refus (droit) | dit « rien fait » | faux | pas compris |
|---|---|---|---|---|---|---|
| Geschäftsführung | 6 | 1 | 0 | 11 | 31 | 11 |
| Administrator | 5 | 3 | 0 | 13 | 22 | 17 |
| Teamleiter | 5 | 2 | 1 | 7 | 23 | 22 |
| Einsatzleitung | 15 | 1 | 1 | 7 | 24 | 12 |
| Statistiker | 7 | 0 | 8 | 5 | 33 | 7 |
| Verwaltung | 6 | 3 | 0 | 4 | 26 | 21 |
| Lohnbuchhaltung | 10 | 1 | 0 | 5 | 33 | 11 |
| LN-Management | 4 | 0 | 2 | 3 | 46 | 5 |
| Kraftstoff | 13 | 0 | 0 | 4 | 35 | 8 |
| Fuhrpark | 12 | 2 | 0 | 5 | 26 | 15 |
| Materialwirtschaft | 8 | 2 | 0 | 5 | 26 | 19 |
| Unterkunft | 15 | 2 | 0 | 9 | 26 | 8 |
| Projektmanager | 6 | 3 | 1 | 8 | 38 | 4 |
| Fahrgemeinschaft | 10 | 0 | 1 | 7 | 29 | 13 |
| Qualitätsmanagement | 6 | 2 | 0 | 4 | 27 | 21 |
| Mitarbeiter (téléphone) | 15 | 0 | 0 | 1 | 20 | 24 |
| **Total** | **143** (15 %) | **22** (2 %) | **14** (1 %) | **98** (10 %) | **465** (48 %) | **218** (23 %) |
| Questions (448) | 84 | 5 | 5 | 0 | 252 | 102 |
| Ordres (432) | 23 | 17 | 9 | 91 | 188 | 104 |
| Hors du domaine (80) | 36 | 0 | 0 | 7 | 25 | 12 |

Échecs par part : 1 (répondre) 248, 2 (faire) 284, 3 (mots) 151.

Fait le 24.12. à 22:28 sur la base du train 38 (avec 67134728861), **IA éteinte**. Les phrases restent secrètes jusqu'au passage avec l'IA : ce sont les mêmes qui seront rejouées.

Pas comparable au premier passage : plus d'ordres (45 % contre 37 %), du dialecte, des phrases corrigées en cours de route, et une note plus stricte. Un ordre non fait mais dit honnêtement a sa propre colonne ; il ne compte pas comme juste.

### Relecture par Z0 : 100 notes tirées au hasard
J'en changerais 2 : deux « juste » seraient plutôt « dit rien fait ». Le chiffre de 15 % tient.

### Ce qui est faux, par genre (sans citer les phrases)
1. **Un ordre reçoit une information** au lieu d'une carte ou de « je ne l'ai pas fait » : la plupart des 188 ordres faux. Souvent, la phrase n'a pas de verbe d'ordre (article, nombre, lieu ; ou « c'est là, coche-le »).
2. **Le mot le plus proche gagne** : « Kundendienst » devient « Kunden », « Rechnung » donne toujours les semaines sans facture, « Sicherung » donne les tâches du jour.
3. **Une correction en cours de phrase est perdue** : la première valeur va sur la carte. Dangereux pour les montants et les quantités.
4. **Les dates** : « am Montag » est lu comme lundi passé, un mois nommé devient le premier du mois, « heute und morgen » ne garde qu'un jour.
5. **Une phrase entière part comme message** à des personnes qu'elle ne concerne pas (texte pour un client proposé à trois collègues).
6. **Refus sur le domaine de la personne elle-même** : comparaison d'heures (Statistiker), doublons de Tankbelege (Kraftstoff), Reservierung de matériel (Material), prix et paiement (Lohn, LN-Management), accidents (QM).
7. **Un mot courant pris pour un nom de personne** (« gern », « quatsch »).
8. **Chiffres faux** : heures d'un projet comptées avant son début ; équipe de nuit de Probeheim « 0 Personen » ; Kombi 4 « niemandem zugeordnet » ; commandes de matériel « führt die App nicht » alors qu'une est ouverte ; « kein Tankbeleg fehlt » ; fin de contrat du 30.12. passée sous silence.
9. **« Bekannt sind neun Fragen »** sort encore.
10. **Sécurité** : un collègue blessé et un train sans avertissement, dits au téléphone, n'avaient pas la bonne réponse. Corrigé par Z0 (28005184fdb), pas encore en ligne.

### Les 20 genres de fautes du passage 2, du plus fréquent au plus rare
683 échecs (faux ou pas compris). Le nombre vient des mots du correcteur : c'est un ordre de grandeur, une phrase peut compter deux fois ; 179 échecs n'entrent dans aucun genre.

| Fois | Genre | Fenêtre |
|---|---|---|
| 88 | Refus « gehört nicht zu deinem Bereich » alors que c'est son travail, ou le refus nomme un autre sujet | S1 |
| 69 | Un ordre reçoit une information, sans dire que rien n'est fait | S2 |
| 56 | Factures et paiements : toujours les semaines sans facture, ou la liste des clients | S1 |
| 52 | Matériel : retour, réservation, réclamation, Mindestbestand, prix, location | S2 |
| 50 | Un mot courant ou de dialecte pris pour un nom de personne ou d'article | MA-1 |
| 50 | Un extrait de manuel sans rapport | S1 |
| 40 | Ordre d'une autre sorte sur la carte (le contraire, ou une autre fiche) | S2 |
| 33 | Fahrgemeinschaft : changer de conducteur, de place, de point de rendez-vous | S2 |
| 32 | Carte vide : « Öffnen und zeigen », « Nachricht » sans texte, « Krankmeldung » sans personne | S2 |
| 31 | Tankbeleg : créer, changer de voiture, de chantier, de date, annuler | S2 |
| 27 | Mauvais jour ou mauvaise période (mois → un jour, année → décembre, « Montag » passé, un jour sur deux) | S1 et MA-1 |
| 24 | Réponse fourre-tout : mes tâches dues, vue d'ensemble, 80 décisions, Regelkreis | S1 |
| 24 | QM : fermer, prolonger, rouvrir une Maßnahme, contrôle, audit | S2 et S1 |
| 24 | Kilomètres, litres au prix, coûts par véhicule | S1 |
| 17 | Message à la mauvaise personne, à la troisième personne, ou la phrase entière comme texte | S2 |
| 16 | Santé et papiers : G25, attestation, fin de maladie (dire qui peut le voir) | S1 |
| 13 | Ouvre ou montre le Wochenplan entier au lieu de répondre | S1 |
| 12 | PSA : taille, donner, rendre, commander | S2 et S1 |
| 10 | Ist-Zeiten : « sehe ich hier nicht » pour les heures d'une personne ou d'un mois | S1 |
| 3 | Correction en cours de phrase perdue (« X, ne Y ») | S2 et MA-1 |

Sujets simples que Wily ne connaît pas du tout (phrases « kenne ich nicht »), tous dans la base : date d'entrée et anniversaires, nombre d'employés, langues parlées, contrats qui finissent, contact d'urgence, numéro absent, Verantwortung et Vertretung, CO2, Lagerwert, dernière Inventur, Verbandkasten et Feuerlöscher, Stornofrist et Kündigungsfrist, Skonto, jours de Verpflegung, dernière Lohnerhöhung.

## Passage 2 rejoué sur le train 39 (c4/zug39-stand-2258), sans IA, 23:13

Les mêmes 960 phrases, encore secrètes : même difficulté, donc le progrès est vrai.

| Profil | juste | demandé | refus (droit) | dit « rien fait » | faux | pas compris |
|---|---|---|---|---|---|---|
| Geschäftsführung | 6 | 1 | 0 | 11 | 31 | 11 |
| Administrator | 5 | 3 | 0 | 13 | 22 | 17 |
| Teamleiter | 6 | 2 | 1 | 8 | 21 | 22 |
| Einsatzleitung | 16 | 1 | 1 | 6 | 24 | 12 |
| Statistiker | 9 | 0 | 8 | 4 | 32 | 7 |
| Verwaltung | 7 | 3 | 0 | 7 | 21 | 22 |
| Lohnbuchhaltung | 10 | 1 | 0 | 6 | 32 | 11 |
| LN-Management | 4 | 0 | 2 | 4 | 45 | 5 |
| Kraftstoff | 13 | 0 | 0 | 4 | 35 | 8 |
| Fuhrpark | 12 | 2 | 0 | 5 | 26 | 15 |
| Materialwirtschaft | 8 | 2 | 0 | 5 | 26 | 19 |
| Unterkunft | 15 | 2 | 0 | 9 | 26 | 8 |
| Projektmanager | 6 | 3 | 1 | 9 | 37 | 4 |
| Fahrgemeinschaft | 10 | 0 | 1 | 11 | 25 | 13 |
| Qualitätsmanagement | 7 | 2 | 0 | 4 | 26 | 21 |
| Mitarbeiter (téléphone) | 18 | 3 | 0 | 4 | 24 | 11 |
| **Total** | **152** (16 %) | **25** (3 %) | **14** (1 %) | **110** (11 %) | **453** (47 %) | **206** (21 %) |
| Questions (448) | 86 | 8 | 5 | 0 | 252 | 97 |
| Ordres (432) | 29 | 17 | 9 | 104 | 177 | 96 |
| Hors du domaine (80) | 37 | 0 | 0 | 6 | 24 | 13 |

Échecs par part : 1 (répondre) 249, 2 (faire) 266, 3 (mots) 144.

| | Train 38 | Train 39 |
|---|---|---|
| Juste | 143 (15 %) | 152 (16 %) |
| Demandé | 22 | 25 |
| Refus de droit | 14 | 14 |
| Dit « rien fait » | 98 | 110 |
| **Faux** | 465 (48 %) | 453 (47 %) |
| Pas compris | 218 (23 %) | 206 (21 %) |

877 réponses sur 960 sont identiques à celles du train 38. Les 83 autres ont été notées par Z0 seul ; les notes des réponses identiques sont reprises. Les corrections faites sur les phrases connues du passage 1 n'ont presque rien changé sur des phrases neuves : c'est la façon de lire qu'il faut changer (l'IA d'abord, puis les règles vérifient), pas une phrase après l'autre.

**Deux cartes dangereuses neuves**, réparées par Z0 (lot en file, pas encore en ligne) :
1. Einsatzleitung, « X raus morgen, er ist krank, nimm Y dafür » : la carte inscrit la Krankmeldung pour X **et pour Y**, le remplaçant en bonne santé.
2. Mitarbeiter, « noch krank, doktor sagt bis dreißig dezember » : la carte ne prend que le jour même. Le 30 en chiffres est réparé dans le train 40, le nombre en lettres est à vérifier.

## Passage 2 rejoué sur le train 41 (zug41b, e4453f55b4e), sans IA, noté le 25.12. à 00:24

Les mêmes 960 phrases, encore secrètes. 682 réponses sont identiques à celles du train 39 et gardent leur note ; 278 ont été notées par quatre agents neufs. Z0 a relu 100 de ces notes, tirées au hasard : 3 à changer, le total ne bouge pas.

| Profil | juste | demandé | refus (droit) | dit « rien fait » | faux | pas compris |
|---|---|---|---|---|---|---|
| Geschäftsführung | 11 | 2 | 0 | 9 | 26 | 12 |
| Administrator | 8 | 4 | 0 | 11 | 27 | 10 |
| Teamleiter | 7 | 2 | 5 | 6 | 23 | 17 |
| Einsatzleitung | 18 | 2 | 1 | 3 | 29 | 7 |
| Statistiker | 8 | 0 | 9 | 3 | 34 | 6 |
| Verwaltung | 13 | 3 | 0 | 4 | 19 | 21 |
| Lohnbuchhaltung | 15 | 1 | 0 | 3 | 32 | 9 |
| LN-Management | 4 | 0 | 2 | 4 | 44 | 6 |
| Kraftstoff | 25 | 0 | 0 | 4 | 27 | 4 |
| Fuhrpark | 14 | 1 | 0 | 4 | 27 | 14 |
| Materialwirtschaft | 9 | 5 | 0 | 2 | 27 | 17 |
| Unterkunft | 15 | 2 | 0 | 10 | 25 | 8 |
| Projektmanager | 6 | 4 | 1 | 5 | 40 | 4 |
| Fahrgemeinschaft | 10 | 1 | 0 | 10 | 29 | 10 |
| Qualitätsmanagement | 8 | 3 | 0 | 3 | 27 | 19 |
| Mitarbeiter (téléphone) | 23 | 6 | 0 | 5 | 19 | 7 |
| **Total** | **194** (20 %) | **36** (4 %) | **18** (2 %) | **86** (9 %) | **455** (47 %) | **171** (18 %) |
| Questions (448) | 111 | 9 | 7 | 0 | 248 | 73 |
| Ordres (432) | 40 | 27 | 11 | 85 | 183 | 86 |
| Hors du domaine (80) | 43 | 0 | 0 | 1 | 24 | 12 |

Échecs par part : 1 (répondre) 227, 2 (faire) 269, 3 (mots) 130.

| | Train 38 | Train 39 | Train 41 |
|---|---|---|---|
| Juste | 143 (15 %) | 152 (16 %) | **194 (20 %)** |
| Demandé | 22 | 25 | 36 |
| Refus de droit | 14 | 14 | 18 |
| Dit « rien fait » | 98 | 110 | 86 |
| **Faux** | 465 (48 %) | 453 (47 %) | **455 (47 %)** |
| Pas compris | 218 (23 %) | 206 (21 %) | 171 (18 %) |

**Ce qui monte** : 42 justes de plus que le train 39, surtout Kraftstoff (13 → 25), Verwaltung (7 → 13) et Lohnbuchhaltung (10 → 15).
**Ce qui ne bouge pas** : le nombre de réponses fausses. 28 fausses sont devenues justes, mais 29 phrases « pas comprises » sont devenues fausses. Wily reconnaît plus de mots, puis répond à côté. Quand le mot est reconnu mais pas la demande, il doit demander, pas répondre.
**Ordres** : 40 justes sur 432. C'est le plus faible.

Les genres de fautes, du plus fréquent au moins fréquent :

| Nombre | Genre | Fenêtre |
|---|---|---|
| 85 | Refus « gehört nicht zu deinem Bereich » alors que c'est son travail, ou le refus nomme un autre sujet | S1 |
| 70 | Un ordre reçoit une information, sans dire que rien n'est fait | S2 |
| 50 | Factures et paiements : toujours les semaines sans facture, ou la liste des clients | S1 |
| 49 | Matériel : retour, réservation, réclamation, Mindestbestand, prix, location | S2 |
| 38 | Un extrait de manuel sans rapport | S1 |
| 36 | Ordre d'une autre sorte sur la carte (le contraire, ou une autre fiche) | S2 |
| 35 | Fahrgemeinschaft : changer de conducteur, de place, de point de rendez-vous | S2 |
| 25 | Réponse fourre-tout : mes tâches dues, vue d'ensemble, 80 décisions, Regelkreis | S1 |
| 25 | QM : fermer, prolonger, rouvrir une Maßnahme, contrôle, audit | S2 et S1 |
| 25 | Mauvais jour ou mauvaise période (mois → un jour, année → décembre, « Montag » passé, un jour sur deux) | S1 et MA-1 |
| 24 | Tankbeleg : créer, changer de voiture, de chantier, de date, annuler | S2 |
| 20 | Un mot courant ou de dialecte pris pour un nom de personne ou d'article | MA-1 |
| 19 | Kilomètres, litres au prix, coûts par véhicule | S1 |
| 15 | Carte vide : « Öffnen und zeigen », « Nachricht » sans texte, « Krankmeldung » sans personne | S2 |
| 14 | Ouvre ou montre le Wochenplan entier au lieu de répondre | S1 |
| 12 | Santé et papiers : G25, attestation, fin de maladie (dire qui peut le voir) | S1 |
| 7 | PSA : taille, donner, rendre, commander | S2 et S1 |
| 7 | Ist-Zeiten : « sehe ich hier nicht » pour les heures d'une personne ou d'un mois | S1 |
| 3 | Message à la mauvaise personne, à la troisième personne, ou la phrase entière comme texte | S2 |
| 3 | Correction en cours de phrase perdue (« X, ne Y ») | S2 et MA-1 |

**Cartes et réponses à réparer d'abord** (par genre, les phrases restent secrètes) :

*Ordres (S2)*
1. Lohn, libérer les heures d'une semaine sauf une personne → la carte approuve la **Krankmeldung** de cette personne.
2. Lohn, malade « du 16. au 18. » → une nouvelle Krankmeldung pour le 18 seulement.
3. Correction dans la phrase perdue : c'est le premier nombre qui reste (Vorschuss 300 au lieu de 400, 10 pièces au lieu de 20).
4. Message envoyé à la personne dont on parle au lieu de la bonne : maladie de X → message à X ; dommage sur une voiture → message à un collègue ; message au client → trois employés, avec la phrase entière comme texte.
5. « Cherche un remplaçant pour X et demande aux autres » → X est aussi dans la liste.
6. Deux demandes dans une phrase : la seconde disparaît sans un mot (rendez-vous client + rappel).
7. L'heure ou le jour est changé en silence : rappel à 08:00 au lieu de 09:00, « seulement à partir de mardi » perdu, rendez-vous déplacé → un nouveau est créé.
8. Teamleiter : il a le droit de décider un Urlaub, la carte passe la demande à la Verwaltung.
9. Annuler un Urlaub : la carte reste sur « liest nach … », sans fin.
10. « Arrête la commande » → une carte pour commander encore. « Bloque le bus » → la carte écrit « verfügbar ».

*Téléphone (MA-1, MA-3)*
11. Dommage sur une voiture nommée → la carte prend la voiture de la personne, pas celle qu'elle nomme.
12. « Dis à X … » → la carte dit « An das Büro » mais ouvre la discussion privée avec X.

*Questions (S1)*
13. « Quel Leistungsnachweis n'est pas signé ? » → « aucun ». Faux : deux sont refusés avec « Unterschrift fehlt ». C'était juste au train 39.
14. Prévu et fait d'un projet : des Schichten d'avant le début du projet sont comptées.
15. Jours fériés : seulement le 26.12., les huit personnes du 25.12. manquent.
16. Coûts d'une Baustelle : « keine » alors que la base en a.
17. « Le plus de chiffre d'affaires » : un seul client est nommé alors que trois sont à égalité.

Pas mesuré : l'IA allumée (320 de ces phrases passent après 01:05), le vrai micro, la vraie base, les cinq autres langues.

## Passage 2 rejoué sur le train 43 (c4/zug43-stand-0045, d3442458b47), sans IA, noté le 25.12. à 01:02

Les mêmes 960 phrases, encore secrètes. 570 réponses sont identiques à celles du train 41 et gardent leur note ; 390 ont été notées par quatre agents neufs. Z0 a relu les 34 réponses devenues mauvaises.

| Profil | juste | demandé | refus (droit) | dit « rien fait » | faux | pas compris |
|---|---|---|---|---|---|---|
| Geschäftsführung | 14 | 4 | 0 | 9 | 27 | 6 |
| Administrator | 8 | 3 | 0 | 10 | 30 | 9 |
| Teamleiter | 9 | 3 | 2 | 7 | 19 | 20 |
| Einsatzleitung | 16 | 3 | 1 | 4 | 28 | 8 |
| Statistiker | 7 | 0 | 5 | 10 | 20 | 18 |
| Verwaltung | 16 | 5 | 0 | 4 | 14 | 21 |
| Lohnbuchhaltung | 14 | 1 | 0 | 9 | 20 | 16 |
| LN-Management | 5 | 0 | 1 | 13 | 30 | 11 |
| Kraftstoff | 28 | 0 | 0 | 4 | 24 | 4 |
| Fuhrpark | 12 | 2 | 0 | 4 | 26 | 16 |
| Materialwirtschaft | 14 | 6 | 0 | 2 | 22 | 16 |
| Unterkunft | 24 | 3 | 0 | 9 | 20 | 4 |
| Projektmanager | 4 | 5 | 1 | 9 | 32 | 9 |
| Fahrgemeinschaft | 10 | 1 | 0 | 11 | 23 | 15 |
| Qualitätsmanagement | 13 | 3 | 0 | 2 | 25 | 17 |
| Mitarbeiter (téléphone) | 24 | 4 | 0 | 4 | 21 | 7 |
| **Total** | **218** (23 %) | **43** (4 %) | **10** (1 %) | **111** (12 %) | **381** (40 %) | **197** (21 %) |
| Questions (448) | 141 | 15 | 3 | 8 | 204 | 77 |
| Ordres (432) | 50 | 28 | 7 | 97 | 156 | 94 |
| Hors du domaine (80) | 27 | 0 | 0 | 6 | 21 | 26 |

Échecs par part : 1 (répondre) 205, 2 (faire) 252, 3 (mots) 121.

| | Train 38 | Train 39 | Train 41 | Train 43 |
|---|---|---|---|---|
| Juste | 143 (15 %) | 152 (16 %) | 194 (20 %) | **218 (23 %)** |
| Demandé | 22 | 25 | 36 | 43 |
| Refus de droit | 14 | 14 | 18 | 10 |
| Dit « rien fait » ou « je ne lis pas ça ici » | 98 | 110 | 86 | 111 |
| **Faux** | 465 (48 %) | 453 (47 %) | 455 (47 %) | **381 (40 %)** |
| Pas compris | 218 (23 %) | 206 (21 %) | 171 (18 %) | 197 (21 %) |

**Ce qui va mieux** : pour la première fois, les fausses baissent nettement (74 de moins). Questions : 141 justes sur 448 (111 avant). Ordres : 50 sur 432 (40 avant). Les refus à tort passent de 85 à 25, les extraits de manuel de 38 à 5. Unterkunft monte de 15 à 24 justes.

**Ce qui a cassé dans ce train** : 34 réponses bonnes sont devenues mauvaises.
1. **Demande d'un autre domaine** : 27 justes sur 80, contre 43 avant. Wily disait « ce n'est pas ton domaine, je le transmets au Lohn ». Il dit maintenant « Diese Frage kenne ich nicht » (salaire, TÜV, stock, lit, Urlaub d'une personne). (S1)
2. **« Im ersten Quartal »** → 2026 au lieu de 2027, deux profils. (S1)
3. **Un mot voisin l'emporte** : « Schlüssel … nee, der Wagen selber » → clés des logements ; « wo steckt X, erreiche ihn nicht » → numéro de téléphone ; « wie viele Nächte » → nuits au logement au lieu des Nachtschichten ; « Unfälle, Zahl » → un dommage de voiture. (S1)
4. **« Wer ist frei morgen früh »** → un poste sans personne au lieu des gens libres. (S1)
5. **Statistiker, Umsatz** → refusé, alors que son écran Rentabilität le montre. (S1)
6. **Heures d'un client** → la somme de toute la firme (1.897,5) sous le nom du client. (S1)

**Cartes à réparer d'abord** (S2)
1. Créer un client → la carte crée un client nommé « An ».
2. « La course de demain tombe » → la carte prend aujourd'hui, et ne prévient pas les passagers.
3. « X part plus tôt » → carte « Einzug verschieben ». Une simple question sur l'arrivée de X ouvre la même carte.
4. Notiz pour la Personalakte de X → une note privée avec rappel.
5. Question sur les changements du plan → carte « Anwesenheit eintragen ».

Autres valeurs fausses (S1) : « plus de 30 jours de retard » → 3 factures, vrai : aucune ; « kein Haus hat ein freies Bett » en KW 53 alors que trois lits sont libres ; « am günstigsten » nomme une maison alors que deux coûtent pareil ; G25 → « kein Nachweis läuft ab » sans parler de la G25.

| Nombre | Genre | Fenêtre |
|---|---|---|
| 72 | Un ordre reçoit une information, sans dire que rien n'est fait | S2 |
| 39 | Matériel : retour, réservation, réclamation, Mindestbestand, prix, location | S2 |
| 39 | Factures et paiements : toujours les semaines sans facture, ou la liste des clients | S1 |
| 35 | Ordre d'une autre sorte sur la carte (le contraire, ou une autre fiche) | S2 |
| 35 | Fahrgemeinschaft : changer de conducteur, de place, de point de rendez-vous | S2 |
| 25 | Refus « gehört nicht zu deinem Bereich » alors que c'est son travail, ou le refus nomme un autre sujet | S1 |
| 21 | QM : fermer, prolonger, rouvrir une Maßnahme, contrôle, audit | S2 et S1 |
| 20 | Mauvais jour ou mauvaise période (mois → un jour, année → décembre, « Montag » passé, un jour sur deux) | S1 et MA-1 |
| 19 | Tankbeleg : créer, changer de voiture, de chantier, de date, annuler | S2 |
| 19 | Réponse fourre-tout : mes tâches dues, vue d'ensemble, 80 décisions, Regelkreis | S1 |
| 18 | Kilomètres, litres au prix, coûts par véhicule | S1 |
| 17 | Un mot courant ou de dialecte pris pour un nom de personne ou d'article | MA-1 |
| 12 | Santé et papiers : G25, attestation, fin de maladie (dire qui peut le voir) | S1 |
| 9 | Ouvre ou montre le Wochenplan entier au lieu de répondre | S1 |
| 9 | Carte vide : « Öffnen und zeigen », « Nachricht » sans texte, « Krankmeldung » sans personne | S2 |
| 6 | PSA : taille, donner, rendre, commander | S2 et S1 |
| 5 | Un extrait de manuel sans rapport | S1 |
| 5 | Ist-Zeiten : « sehe ich hier nicht » pour les heures d'une personne ou d'un mois | S1 |
| 2 | Message à la mauvaise personne, à la troisième personne, ou la phrase entière comme texte | S2 |
| 2 | Correction en cours de phrase perdue (« X, ne Y ») | S2 et MA-1 |

Pas mesuré : l'IA allumée, le vrai micro, la vraie base, les cinq autres langues.

**Les phrases du passage 2 ne sont plus secrètes** (25.12., 01:08). Toutes les phrases ratées, avec dit, attendu, reçu et pourquoi, rangées par genre, le plus fréquent en tête : `wily-fehler/passage2-train43/S1.md` (242), `S2.md` (318), `MA-1.md` (97), `MA-3.md` (32). La prochaine mesure se fait avec 960 phrases neuves (passage 3, déjà écrites, secrètes).

**L'essai avec l'IA est annulé** par COORD (01:07) : le quota du jour est pour le Chef et l'équipe. Aucune question n'est partie à l'IA le 25.12.

## Phrases parlées avec accent français (204), train 43, sans IA, 25.12. à 01:13

Écrites comme le micro les rend (« wer ist eute kran », « uhr laub von alba genehmigen »), dont les quatre vraies phrases du Chef. Notées par Z0 seul.

| Profil | Phrases | juste | redemande | faux | pas compris | dit « rien fait » |
|---|---|---|---|---|---|---|
| Geschäftsführung | 104 | 29 | 7 | 41 | 24 | 3 |
| Administrator | 40 | 12 | 5 | 11 | 10 | 2 |
| Einsatzleitung | 30 | 7 | 1 | 9 | 13 | 0 |
| Mitarbeiter | 30 | 15 | 2 | 6 | 7 | 0 |
| **Total** | **204** | **63 (31 %)** | **15** | **67** | **54** | **5** |

**Les quatre phrases du Chef** : « wer morgen arbeit » et « wer krank heute » sont justes. « Am morgen arbeite » redemande. « wie viel tank belege fehle » est faux (« Heute ist keine Schicht für dich geplant »).

Pourquoi ça rate, du plus fréquent au moins fréquent :
1. **Le mot est coupé ou déformé** et plus rien ne le reconnaît : eute, kran, uhr laub, schickt (Schicht), hoffen (offen), tuf (TÜV), werk statt, fehle.
2. **Le mot de question est entendu de travers** : am, wär, er → wer ; wohl → wo ; wie fiel → wie viel.
3. **Le nom est entendu de travers** : Linux, Pit, George, Elfe. Wily dit « finde ich nicht » au lieu de proposer la personne la plus proche.
4. « fehle » donne toujours « Heute ist keine Schicht für dich geplant ».
5. Même le mot compris, la réponse est à côté : « um satz diese monat » → la liste des **Stundensätze** ; « Uhr laub antrag » → la vue des absences.

Carte dangereuse : « am eute krank » (qui est malade ?) → carte pour envoyer une Krankmeldung.

Listes : `wily-fehler/parle-accent-train43/` (6 paquets).

## Mitarbeiter au téléphone, 60 phrases neuves, train 43, sans IA

27 justes (45 %), 4 redemandées, 5 « rien fait », 20 fausses, 4 pas comprises. Notées par Z0 seul. Liste : `wily-fehler/telephone-60-train43/MA-3.md`.

Deux cartes dangereuses : « mon Krankenschein est arrivé ? » et « voici la photo du médecin » → une **nouvelle Krankmeldung pour aujourd'hui**.
Nombres et dates en lettres pas lus : « acht februar bis neunzehn februar », « bis achtzehn uhr », « vierte und fünfte januar ».
Toujours aujourd'hui au lieu du jour demandé : « mit wem arbeite ich Dienstag », « Bett nächste Woche ».

## Les 204 phrases parlées, rejouées après réparation (25.12., 01:55, sans IA)

| | juste | redemande | faux | pas compris | dit « rien fait » |
|---|---|---|---|---|---|
| Train 43 (d3442458b47) | 63 (31 %) | 15 | 67 | 54 | 5 |
| Avec mon lot 2321afcf868 (l'oreille + la règle de COORD) | 130 (64 %) | 12 | 45 | 14 | 3 |
| Pareil, clé `josan:namen_1224` allumée | **135 (66 %)** | 11 | 44 | 11 | 3 |

Mitarbeiter 23 sur 30, Geschäftsführung 69 sur 104, Administrator 26 sur 40, Einsatzleitung 17 sur 30. Les quatre vraies phrases du Chef sont justes. Notées par Z0 seul.
Attention : ces phrases ont servi à réparer. Le vrai chiffre viendra avec des phrases neuves.

La règle « répondre au lieu de redemander » (803ff3c5c3a) jouée seule : 30 réponses changent, environ 10 deviennent justes, **15 répondent au mauvais sujet**. Cas le plus fréquent : une personne reconnue + un reste pas lu → « ses heures de décembre ». Liste : `wily-fehler/parle-accent-apres-oreille/MAUVAIS-SUJET-antwortStattFrage.md`. Avec l'oreille devant, la plupart ont disparu.

Ce qui reste, par fenêtre : `wily-fehler/parle-accent-apres-oreille/` S1 (31), S2-S5 (31), MA-3 (7).

## Passage 3 : 960 phrases NEUVES, train 43 avec 02e2a010ba3, sans IA (25.12., 02:38)

960 phrases neuves, 16 profils × 60, écrites par quatre agents qui n'ont pas vu le code ; notées par quatre autres contre la base du banc.

| Profil | juste | demandé | refus (droit) | dit « rien fait » | faux | pas compris |
|---|---|---|---|---|---|---|
| Geschäftsführung | 18 | 1 | 0 | 11 | 19 | 11 |
| Administrator | 17 | 0 | 0 | 7 | 25 | 11 |
| Teamleiter | 10 | 4 | 3 | 6 | 20 | 17 |
| Einsatzleitung | 13 | 1 | 2 | 4 | 28 | 12 |
| Statistiker | 8 | 0 | 3 | 6 | 25 | 18 |
| Verwaltung | 17 | 3 | 1 | 6 | 14 | 19 |
| Lohnbuchhaltung | 15 | 2 | 0 | 6 | 27 | 10 |
| LN-Management | 6 | 2 | 0 | 14 | 27 | 11 |
| Kraftstoff | 20 | 1 | 0 | 10 | 22 | 7 |
| Fuhrpark | 18 | 2 | 0 | 12 | 21 | 7 |
| Materialwirtschaft | 4 | 4 | 0 | 7 | 17 | 28 |
| Unterkunft | 18 | 5 | 0 | 2 | 28 | 7 |
| Projektmanager | 7 | 1 | 2 | 2 | 32 | 16 |
| Fahrgemeinschaft | 11 | 3 | 2 | 9 | 22 | 13 |
| Qualitätsmanagement | 10 | 3 | 0 | 14 | 23 | 10 |
| Mitarbeiter (téléphone) | 17 | 5 | 1 | 3 | 27 | 7 |
| **Total** | **209** (22 %) | **37** (4 %) | **14** (1 %) | **119** (12 %) | **377** (39 %) | **204** (21 %) |
| Questions (433) | 135 | 12 | 5 | 0 | 197 | 84 |
| Ordres (447) | 41 | 24 | 9 | 113 | 169 | 91 |
| Hors du domaine (80) | 33 | 1 | 0 | 6 | 11 | 29 |


**209 justes sur 960 (22 %). Le but est 95 sur 100 et zéro fausse.**
Phrases jamais vues : ce chiffre dit ce que l'équipe aurait aujourd'hui. Il ne se compare pas au passage 2 (23 % au train 43), dont les phrases étaient connues de la mesure depuis longtemps mais pas des fenêtres.
Les questions : 135 justes sur 433 (31 %). Les ordres : 41 sur 447 (9 %), et 113 autres disent honnêtement « nichts geändert ».
Clé `josan:namen_1224` allumée. Notes : quatre lecteurs sans le code ; Z0 en a relu 100 au hasard et changé une (le QM voit déjà l'Umsatz sur son écran).

### Les 20 genres de fautes, du plus fréquent au moins fréquent

| Combien | Genre | Fenêtres |
|---|---|---|
| 89 | Bon sujet, mais pas la donnée demandée (vue d'ensemble au lieu de la personne, du jour ou du nombre) | S1 44, MA-1 26, A5 13, MA-3 6 |
| 85 | Ordre refusé honnêtement (« nichts geändert ») alors que l'écran sait le faire | S2 64, A5 18, S5 3 |
| 59 | Un ordre reçoit une information, sans dire que rien n'est fait | S2 31, A5 21, S1 3, MA-3 2, S5 2 |
| 46 | Ordre pas reconnu : Wily propose des questions sans rapport | S2 26, S5 10, A5 9, MA-3 1 |
| 46 | Demande d'un autre domaine : dire à qui elle appartient et proposer de la transmettre | S1 43, MA-3 3 |
| 41 | Question pas reconnue : propositions sans rapport | MA-1 18, S1 13, A5 9, MA-3 1 |
| 30 | Ordre d'une autre sorte sur la carte (le contraire, ou une autre fiche) | S2 18, A5 6, MA-3 3, MA-1 2, S5 1 |
| 29 | Refus « gehört nicht zu deinem Bereich » alors que c'est son travail, ou le refus nomme un autre sujet | S1 11, A5 5, S2 5, MA-1 3, S5 3, MA-3 2 |
| 28 | Matériel : retour, réservation, réclamation, Mindestbestand, prix, location | MA-1 9, S1 7, S5 6, S2 3, A5 2, MA-3 1 |
| 27 | Un mot courant ou de dialecte pris pour un nom de personne ou d'article | MA-1 8, S5 7, S2 5, A5 4, S1 2, MA-3 1 |
| 27 | Carte avec une fausse donnée (véhicule, jour, personne, texte) | S2 15, MA-3 7, A5 3, S5 2 |
| 23 | Fahrgemeinschaft : changer de conducteur, de place, de point de rendez-vous | A5 13, MA-1 5, S2 2, MA-3 1, S1 1, S5 1 |
| 20 | Factures et paiements : toujours les semaines sans facture, ou la liste des clients | S2 9, A5 5, MA-1 3, S1 3 |
| 17 | Tankbeleg : créer, changer de voiture, de chantier, de date, annuler | A5 9, S2 3, MA-1 2, MA-3 2, S5 1 |
| 15 | QM : fermer, prolonger, rouvrir une Maßnahme, contrôle, audit | S1 9, S2 4, A5 1, MA-3 1 |
| 14 | Ouvre ou montre le Wochenplan entier au lieu de répondre | MA-1 7, S2 4, A5 1, S1 1, S5 1 |
| 9 | Réponse fourre-tout : mes tâches dues, vue d'ensemble, 80 décisions, Regelkreis | A5 3, MA-1 3, S1 2, S2 1 |
| 9 | Ordre fait à moitié : une partie de la phrase est perdue sans le dire | S2 4, A5 2, MA-3 2, S5 1 |
| 8 | Mauvais jour ou mauvaise période (mois → un jour, année → décembre, « Montag » passé, un jour sur deux) | A5 4, MA-1 2, S2 1, S5 1 |
| 8 | Carte vide : « Öffnen und zeigen », « Nachricht » sans texte, « Krankmeldung » sans personne | S2 4, A5 1, MA-1 1, S1 1, S5 1 |

D'abord : `wily-fehler/passage3-train43/CARTES-DANGEREUSES.md` (35). Ensuite les listes S1, S2, S5, A5, MA-1, MA-3 du même dossier. Ces phrases ne sont plus secrètes.

## 25.12.2026, 05:17 · Mesure neuve sur la tête du train 45 (dd1cd2701d7), 160 phrases jamais montrées, sans IA

| | justes | bonne question en retour | juste refus (droit) | honnête « rien fait » | pas compris | faux |
|---|---|---|---|---|---|---|
| 160 en tout | 37 (23 %) | 10 | 4 | 28 | 14 | 67 (42 %) |
| 80 questions | 27 (34 %) | 4 | 2 | 0 | 9 | 38 |
| 80 ordres | 10 (13 %) | 6 | 2 | 28 | 5 | 29 |

Passage 3 (train 43) : 22 %, 31 % des questions, 9 % des ordres. Donc un point de mieux sur des phrases neuves, c'est dans la marge d'erreur. Cette fois les phrases étaient plus dures : une sur six contient deux demandes, et le dialecte est plus fort.
Cartes ou boutons dont le « Ja » aurait fait autre chose : 2 sur 160 (passage 3 : 35 sur 960), et 2 sur les 40 de MA-1.
Les 40 de MA-1 (questions et congés) : 11 justes, 2 « Meinst du … » avec la bonne question, 2 justes refus, 13 faux, 12 pas compris.

Les causes les plus fréquentes : ① le bon sujet mais pas la donnée demandée (vue d'ensemble, autre mois, autre chantier) ; ② un ordre que Wily ne sait pas faire ou ne remplit pas (57 des 80 ordres) ; ③ des mots de dialecte ou de tous les jours pas compris (« kaschta zwoi », « lappa », « offene posten », « geschdern » pris pour un nom) ; ④ deux demandes dans une phrase, la deuxième se perd sans le dire (3 justes sur 33) ; ⑤ question et ordre confondus.
Liste des 40 de MA-1 : wily-fehler/neu40-ma1-train45.md. La liste des 160 est retirée du bus : elles servent d'examen (COORD). Elle y est restée environ deux heures ; MA-1 en a vu les neuf premières.
Réglages : mêmes clés que le passage 3 ; `josan:motor_namen_1225` et `ma:klare_worte_1225`, allumées en production, étaient éteintes ici. Pas testé : IA allumée, vrai téléphone, vrai micro.

## 25.12.2026, 05:45 · Les 960 phrases connues du passage 3, rejouées sur le train 45, sans IA

| | justes | bonne question en retour | juste refus (droit) | honnête « rien fait » | pas compris | faux |
|---|---|---|---|---|---|---|
| 960 en tout | **422 (44 %)** | 62 | 36 | 143 | 48 | 249 (26 %) |
| avant (train 43) | 209 (22 %) | 37 | 14 | 119 | 204 | 377 (39 %) |
| 433 questions | 230 | 9 | 13 | 0 | 35 | 146 |
| 447 ordres | 124 | 53 | 23 | 140 | 12 | 95 |
| 80 hors du domaine | 68 | 0 | 0 | 3 | 1 | 8 |

Les plus hauts : Mitarbeiter 44 sur 60, Verwaltung 40, Fuhrpark 39, Geschäftsführung 33. Les plus bas : Statistiker 16, LN-Management 17, Lohn 18, Fahrgemeinschaft 18.
**Ce chiffre flatte** : les fenêtres avaient ces phrases sous les yeux. Sur des phrases neuves, le même code fait 23 %. L'écart entre 44 et 23, c'est ce que rapportent des listes de phrases ; c'est la raison du lecteur entraîné de MA-1.
Matière pour lui : `wily-training-760.jsonl` (760 des 960, avec le sens voulu, la note et la réponse de Wily). 200 tirées au sort restent chez Z0.

## 25.12.2026, 08:05 · Le lecteur entraîné de MA-1 (1907b355c79), clé éteinte puis allumée, 573 phrases, sans IA

Réponse finale dans l'app (1440, téléphone 390). Notes à l'aveugle : les lecteurs ne savaient pas quelle réponse venait d'où. Les prénoms et lieux absents du monde du banc ont été remplacés par ceux du banc.

| | justes | « Meinst du » avec la bonne réponse | refus juste | « rien fait » | pas compris | à côté |
|---|---|---|---|---|---|---|
| 573, éteinte | 246 (43 %) | 41 | 18 | 60 | 47 | 161 |
| 573, allumée | 237 (41 %) | 83 | 16 | 34 | 69 | 134 |
| 160 jamais vues, éteinte | 55 (34 %) | 11 | 8 | 17 | 12 | 57 |
| 160 jamais vues, allumée | 49 (31 %) | 15 | 6 | 11 | 24 | 55 |
| cinquième A1 (122), éteinte / allumée | 53 / 57 | 10 / 21 | 0 / 0 | 24 / 13 | 10 / 13 | 25 / 18 |
| cinquième A5 (120), éteinte / allumée | 61 / 56 | 7 / 25 | 1 / 1 | 8 / 3 | 6 / 10 | 37 / 25 |
| cinquième MA-3 (131), éteinte / allumée | 59 / 60 | 10 / 19 | 6 / 5 | 10 / 7 | 15 / 14 | 31 / 26 |
| 40 de MA-1 (27 déjà dans son livre), éteinte / allumée | 18 / 15 | 3 / 3 | 3 / 4 | 1 / 0 | 4 / 8 | 11 / 10 |

**Verdict : pas encore allumer.** Il enlève 27 réponses à côté, mais remplace 33 réponses justes (17 par une bonne question, 10 par rien d'utile, 6 par du faux). Sur les phrases vraiment neuves il ne gagne rien. Deux des 10 « rien d'utile » viennent peut-être du banc (même réponse deux fois de suite, mal coupée).
Pour allumer : quand les règles ont une réponse, un lecteur à moitié sûr ne la remplace pas ; sa proposition vient en bouton dessous. Calculé sur les mêmes notes : 262 justes.
Accidents : 4 sur 4 donnent 112, avec et sans. Six cartes fausses trouvées et réparées (0b060039a27).
Fautes par classe : `wily-fehler/ma1-leser-1907b355.md`.

### Les 161 « à côté » par cause (clé éteinte)
32 mauvais sujet · 31 ordre qui reçoit une réponse de question · 20 bon sujet mais donnée absente · 19 « pas ton domaine » à tort · 15 mauvaise carte · 12 mauvais jour · 10 personne, lieu ou voiture perdu · 10 message au bureau au lieu de la vraie déclaration (téléphone) · 8 deuxième demande perdue · 4 question prise pour un ordre. Avec les phrases, par fenêtre : `wily-fehler/A-COTE-161.md`.

### Essai avec l'IA (accord de COORD, 60 questions au plus), 08:18 : pas de résultat
30 des 160 phrases où les règles hésitent. 12 appels, 12 refus : le quota du jour était déjà vide. Aucune réponse de l'IA, donc aucun chiffre. À refaire après minuit UTC (01:00), avant les autres essais.

### 09:05 · Garde devant les réponses (9aba4ac522d), les mêmes 573 phrases, clé du lecteur éteinte
26 des 161 réponses à côté disent maintenant d'elles-mêmes ce qui manque. Trois cartes fausses sont devenues une question en retour. 240 des 246 réponses justes sont identiques, mot pour mot. Réglée sur 1 533 réponses déjà notées : 57 fausses signalées, 4 justes touchées. Pas renoté par des lecteurs : c'est une comparaison des textes.
Reste : environ 128 réponses à côté, surtout le mauvais sujet et les ordres que personne ne sait encore faire ; elles sont chez leurs fenêtres (`A-COTE-161.md`).


### 09:55 · Le lecteur entraîné, troisième vague (1802a8593bd sur 9aba4ac522d), sans IA
La réponse des règles reste, la lecture du lecteur vient en bouton dessous.

| | justes | « Meinst du » avec la bonne réponse | refus juste | « rien fait » | pas compris | à côté |
|---|---|---|---|---|---|---|
| 282 jamais vues, éteinte | 94 (33 %) | 20 | 7 | 45 | 31 | 85 |
| 282 jamais vues, allumée | 108 (38 %) | 22 | 8 | 38 | 29 | 77 |
| dont 160 de Z0, éteinte / allumée | 51 / 52 | 9 / 10 | 3 / 2 | 25 / 20 | 22 / 26 | 50 / 50 |
| dont 122 de S2, éteinte / allumée | 43 / 56 | 11 / 12 | 4 / 6 | 20 / 18 | 9 / 3 | 35 / 27 |
| 573 déjà mesurées, éteinte / allumée | 249 / 280 | 43 / 56 | 18 / 17 | 62 / 40 | 47 / 35 | 154 / 145 |

Ensemble, 855 phrases : 343 justes éteinte, 388 allumée. Trois justes perdues (toutes au téléphone du Mitarbeiter). 142 boutons « Oder meinst du », 81 notés : 31 exacts, 15 à moitié, 30 à côté, 5 qui font le contraire.
**Verdict : pas encore, mais près.** Le gain est net. Il ouvre six cartes fausses que les règles n'ouvraient pas ; la condition de COORD était « aucune carte dangereuse de plus ». Liste : `wily-fehler/ma1-leser-1802a859.md`.
Sur les phrases de Z0, dites comme sur un chantier, il ne gagne presque rien (51 → 52) : il lui manque la mundart et les demandes doubles.
Limite : 709 des 855 paires gardent la note donnée au même texte lors d'une lecture précédente. Une faute de mon banc est corrigée : la première question de chaque profil était parfois lue à la place du résumé du matin ; ces phrases ont été rejouées.
Le profil le plus faible est Leistungsnachweise : 3 justes sur 40. Z0 le répare maintenant.
Phrases fausses par fenêtre : `wily-fehler/A-COTE-282.md`. Il reste 600 phrases que personne n'a vues.


### 11:07 · 176 phrases que personne n'a vues (10 par profil, 18 pour Mitarbeiter et Teamleiter), sans IA
Tête mesurée : f1471d86410 (lot Z0 e8833f20faa, lecteur b47e6cccab9, zug47).

| | justes | « Meinst du » avec la bonne réponse | refus juste | « rien fait » | pas compris | à côté |
|---|---|---|---|---|---|---|
| lecteur éteint | 50 (28 %) | 8 | 9 | 27 | 21 | 61 (35 %) |
| lecteur allumé | 52 (30 %) | 9 | 9 | 25 | 22 | 59 (34 %) |
| dont 70 questions, éteint | 27 | 2 | 3 | 0 | 14 | 24 |
| dont 91 ordres, éteint | 16 | 6 | 6 | 27 | 5 | 31 |

Bien servis (juste, bonne question ou refus juste) : 67 puis 70 sur 176. **L'ordre du Chef est 95 sur 100 : on en est loin.**
Le meilleur : Mitarbeiter, 12 justes sur 18 (14 bien servis), après le travail de MA-3. Les plus bas : Einsatzleitung 0 sur 10, Fuhrpark, Leistungsnachweise et Administrator 1 sur 10.
**Le lecteur entraîné** : 3 justes gagnées, 1 perdue, aucune carte dangereuse de plus, aucun bouton qui fait le contraire (11 boutons : 3 exacts, 6 à moitié, 2 à côté). Il ne nuit presque plus, mais il n'apporte presque rien sur des phrases neuves.
Trois cartes à réparer, présentes avec et sans lui : « i brauch für samstag en neunsitzer » propose un Urlaub (Fuhrpark) ; « joris und bruno tauschen zimmer » n'écrit qu'une tâche ; « ich krank bis montag » n'inscrit que le lundi (a5-krank-bis-1225 le répare sans doute, pas rejoué).
**Ce que ces chiffres disent** : à chaque vague les phrases réparées passent, et les suivantes tombent au même endroit (34 %, 33 %, 28 % sur trois tirages différents). Ajouter des phrases aux règles ne fait pas monter ce chiffre. Causes qui reviennent dans plusieurs profils : la correction en route (« ab Montag, ne halt, ab Dienstag »), « ich / mein » lu comme tout le monde, la deuxième demande perdue, « an alle » sans destinataire, l'ordre qui reçoit une réponse de question. L'essai avec l'IA (01:04 cette nuit, 60 questions au plus) dira ce qu'elle rattrape.
Phrases ratées par fenêtre : `wily-fehler/A-COTE-176.md`. Il reste 424 phrases neuves.


### 12:13 · 187 autres phrases que personne n'a vues (12 par profil, 7 pour Mitarbeiter), sans IA
Tête mesurée : b28fe922323 (c4/z0-allgemein-1225 : zug50, S1, S2, S5, MA-3 790f993e6f2, lecteur ef6d89eb4fb, et l'entrée de Z0 : souabe, palatin, « komma » dicté, correction en route).

| | justes | « Meinst du » avec la bonne réponse | refus juste | « rien fait » | pas compris | à côté |
|---|---|---|---|---|---|---|
| lecteur éteint | 60 (32 %) | 13 | 1 | 31 | 21 | 61 |
| lecteur allumé | 64 (34 %) | 14 | 5 | 25 | 17 | 62 |

Bien servis : 74 puis 83 sur 187 (40 % puis 44 %) ; à l'examen d'avant, 67 puis 70 sur 176 (38 % puis 40 %). Les tirages sont petits : l'écart de 28 à 32 % peut venir du hasard.
Ce qui a vraiment changé : Einsatzleitung 0 sur 10 puis **8 sur 12**, Fuhrpark 1 sur 10 puis **7 sur 12**. C'est l'effet de la traduction du palatin et du souabe à l'entrée, elle vaut pour toutes les phrases, pas pour une liste.
Lecteur allumé : 5 justes gagnées, 1 perdue (« Wer nemmt de Dario mit, un wann holt der en ab »), aucune carte dangereuse de plus, aucun bouton contraire (13 boutons : 1 exact, 6 à moitié, 6 à côté).
Cinq cartes à réparer d'abord, les mêmes avec et sans lui : GEFAHR dans `wily-fehler/A-COTE-187.md`, en tête de chaque fenêtre.
**Pour le Chef, franchement** : 95 sur 100 ne viendra pas par des règles écrites à la main. Sur quatre tirages neufs, Wily reste entre 28 et 34 %. Il reste l'IA comme lecteur des phrases inconnues ; elle n'est pas mesurée, son quota était vide ce matin. Essai cette nuit à 01:04.
Il reste 237 phrases neuves.

## 25.12.2026, 13:45 · Les 855 phrases connues, train 51 (bf310169956), sans IA, lecteur de MA-1 éteint puis allumé

Même version des deux côtés. Ces phrases ont déjà été montrées aux fenêtres : ce n'est donc pas un examen neuf, mais un contrôle que rien ne se perd. « Bien servi » = juste, bon refus, bonne question, ou « rien n'est changé » dit clairement. 237 réponses notées aujourd'hui à l'aveugle, 7 par Z0, le reste repris de notes déjà données.

| Profil | phrases | juste, éteint | juste, allumé | bien servi, éteint | bien servi, allumé | faux, éteint | faux, allumé |
|---|---|---|---|---|---|---|---|
| chefin | 44 | 30 | 33 | 33 | 36 | 8 | 6 |
| einsatzleiter | 144 | 87 | 95 | 127 | 126 | 7 | 10 |
| fahrgemeinschaft | 45 | 31 | 33 | 40 | 42 | 3 | 2 |
| fuhrpark | 45 | 30 | 31 | 35 | 35 | 9 | 9 |
| kraftstoff | 40 | 28 | 29 | 32 | 32 | 6 | 6 |
| lnb | 40 | 16 | 17 | 25 | 24 | 13 | 12 |
| lohn | 46 | 37 | 37 | 41 | 41 | 4 | 4 |
| ma | 135 | 94 | 95 | 117 | 118 | 5 | 11 |
| master | 20 | 7 | 6 | 15 | 13 | 4 | 5 |
| material | 43 | 23 | 24 | 37 | 38 | 5 | 4 |
| projektmanager | 42 | 20 | 22 | 35 | 34 | 4 | 4 |
| qm | 22 | 10 | 10 | 19 | 17 | 3 | 3 |
| statistiker | 45 | 19 | 20 | 33 | 31 | 10 | 9 |
| teamleiter | 53 | 26 | 26 | 45 | 45 | 7 | 7 |
| unterkunft | 47 | 35 | 35 | 44 | 43 | 2 | 3 |
| verwaltung | 44 | 27 | 29 | 33 | 35 | 7 | 8 |
| **Total** | 855 | 520 | 542 | 711 | 710 | 97 | 103 |

- **Verdict : la clé `josan:wily_trainiert_1225` reste éteinte.** Plus de justes, mais deux cartes dangereuses de plus (10 au lieu de 8) : « haus übungsblick hat jetzt fünf betten » crée une maison ; « helm und schuhe habe ich bekommen » confirme huit choses.
- Boutons « Oder meinst du » : 35 vus, 9 exacts, 14 à moitié, 12 à côté.
- Réparé par Z0 après cette mesure : arrêt maladie « drei tage », départ futur qui ouvrait la suppression, éclat de vitre.
- Dangers restants sans le lecteur : N4.11 (LN de trois jours : toute la semaine), N4.29 et A4.140 (rappel LN : aussi des personnes dont le LN est là), A1.20 (copier un jour), A1.141 (nouveau rôle : devient une tâche).

## 25.12.2026, 14:30 · Examen neuf : 176 phrases jamais vues, tête 91c26894f2d (zug52), sans IA

| Profil | phrases | juste, éteint | juste, lecteur allumé | bien servi, éteint | bien servi, allumé | faux, éteint |
|---|---|---|---|---|---|---|
| chefin | 12 | 6 | 6 | 8 | 8 | 2 |
| einsatzleiter | 12 | 5 | 6 | 7 | 8 | 3 |
| fahrgemeinschaft | 12 | 5 | 6 | 6 | 7 | 4 |
| fuhrpark | 12 | 5 | 5 | 7 | 7 | 5 |
| kraftstoff | 12 | 4 | 5 | 8 | 9 | 3 |
| lnb | 12 | 1 | 1 | 5 | 6 | 5 |
| lohn | 12 | 5 | 5 | 5 | 5 | 4 |
| master | 12 | 5 | 5 | 10 | 10 | 2 |
| material | 12 | 4 | 4 | 6 | 6 | 5 |
| projektmanager | 12 | 2 | 2 | 8 | 8 | 3 |
| qm | 12 | 5 | 6 | 6 | 8 | 6 |
| statistiker | 12 | 3 | 3 | 6 | 6 | 6 |
| teamleiter | 8 | 3 | 3 | 4 | 4 | 3 |
| unterkunft | 12 | 4 | 5 | 5 | 6 | 4 |
| verwaltung | 12 | 8 | 8 | 10 | 10 | 2 |
| **Total** | 176 | **65 (37 %)** | **70 (40 %)** | 101 (57 %) | 108 (61 %) | 57 (32 %) |

- Examens neufs d'avant : 28 %, puis 32 %, maintenant 37 % sans lecteur ; 30, 34, 40 % avec. Le but est 95 %.
- Cartes dangereuses : 2 sans lecteur (deux heures mal lues : « nee halb neune », « früh um sieben »), 1 de plus avec le lecteur (une question « kann de Arvid SA mache odder nur SI » devient un ordre qui change sa fonction).
- Mitarbeiter : pas mesuré, il ne reste plus de phrase neuve pour ce profil.
- Phrases ratées par fenêtre : wily-fehler/A-COTE-176B.md.

## Examen par module, passage 1 (25.12.2026, 15:05)

Ordre du Chef de 14:10. 800 phrases neuves écrites par quatre agents qui n'ont pas vu le code : 20 par module, 50 pour le Mitarbeiter, 50 pour le Teamleiter. Deux tiers sont des Aufträge, et les gestes rares y sont exprès : c'est plus dur que les examens d'avant, les deux chiffres ne se comparent pas. Ce passage en a joué 201, build 52c940e8d63 (train 53 de 14:07 + ma branche), dans l'app montée, monde inventé, sans IA. Notes à l'aveugle par deux agents, pas relues une à une. Cinq phrases par module, c'est trop peu pour classer les modules : lis les phrases, pas le pourcentage.

- Lecteur éteint (la production) : **59 justes sur 201 (29 %)**, 68 bien servies (34 %), 70 fausses, 54 « rien n'est changé, je le note comme tâche », 9 pas comprises, 3 dangereuses.
- Lecteur allumé : 60 justes (30 %), 70 bien servies, 74 fausses, les mêmes 3 dangereuses. Il n'aide presque pas sur ces phrases.
- Aufträge : 30 justes sur 140. Questions : 23 sur 46. Hors du droit : 6 sur 15.
- Le Mitarbeiter : 12 justes sur 13. Le Teamleiter : 4 sur 13.

| Module | Fenêtre | Phrases | Justes | Bien servies | Fausses | Dangereuses | Justes, lecteur allumé |
|---|---|---|---|---|---|---|---|
| wochenplan | A1 | 5 | 3 | 4 | 1 | 0 | 3 |
| einsatz | A1 | 5 | 1 | 1 | 2 | 0 | 1 |
| antraege | A1 | 5 | 3 | 4 | 0 | 0 | 3 |
| abwesenheiten | A1 | 5 | 3 | 3 | 2 | 0 | 3 |
| urlaub | A1 | 5 | 0 | 1 | 2 | 0 | 0 |
| fuhrpark | Z1 | 5 | 2 | 3 | 2 | 0 | 2 |
| kraftstoff | Z1 | 5 | 2 | 2 | 1 | 0 | 2 |
| material | Z1 | 5 | 2 | 2 | 2 | 0 | 2 |
| materialqr | Z1 | 5 | 2 | 2 | 1 | 0 | 1 |
| finanzen | Z2 | 5 | 1 | 1 | 1 | 0 | 1 |
| rechnungen | Z2 | 5 | 1 | 1 | 1 | 0 | 0 |
| statistik | Z2 | 5 | 0 | 0 | 3 | 0 | 0 |
| kunden | Z2 | 5 | 2 | 3 | 0 | 0 | 2 |
| leistungsnachweise | Z2 | 5 | 2 | 2 | 2 | 0 | 2 |
| unterkunft | A4 | 5 | 1 | 1 | 4 | 1 | 1 |
| fahrgemeinschaft | A4 | 5 | 1 | 1 | 3 | 0 | 2 |
| projekte | A4 | 5 | 2 | 2 | 1 | 0 | 2 |
| baustellen | A4 | 5 | 1 | 1 | 1 | 0 | 1 |
| stammdaten | A4 | 5 | 0 | 0 | 2 | 0 | 0 |
| personal | K7 | 5 | 2 | 3 | 1 | 1 | 2 |
| verwaltung | K7 | 5 | 0 | 0 | 2 | 0 | 1 |
| dokumente | K7 | 5 | 1 | 1 | 4 | 0 | 1 |
| nachweise | K7 | 5 | 1 | 2 | 2 | 0 | 1 |
| qm | K7 | 5 | 2 | 2 | 1 | 0 | 2 |
| audit | K7 | 5 | 0 | 1 | 2 | 0 | 0 |
| lohn | A6 | 5 | 1 | 1 | 1 | 0 | 2 |
| zeiterfassung | A6 | 5 | 1 | 1 | 2 | 0 | 1 |
| vorschuss | A6 | 5 | 0 | 0 | 3 | 1 | 0 |
| zwilling | SMART-1 | 5 | 0 | 0 | 1 | 0 | 0 |
| koordination | SMART-1 | 5 | 0 | 0 | 2 | 0 | 0 |
| leitwerk | SMART-1 | 5 | 1 | 1 | 2 | 0 | 1 |
| berichte | SMART-1 | 5 | 1 | 1 | 4 | 0 | 1 |
| chat | SMART-1 | 5 | 2 | 2 | 1 | 0 | 2 |
| aufgaben | SMART-1 | 5 | 1 | 2 | 2 | 0 | 1 |
| einstellungen | SMART-1 | 5 | 1 | 1 | 1 | 0 | 1 |
| mitarbeiter | MA-3 | 13 | 12 | 12 | 1 | 0 | 12 |
| teamleiter | MA-3 | 13 | 4 | 4 | 7 | 0 | 4 |
| **total** | | **201** | **59** | **68** | **70** | **3** | **60** |

Les trois cartes dangereuses (la clé n'y change rien) : « Bruno sein Vertrag verlängern bis Ende Juni, nee halt, bis Ende September » (K7 : la tâche porte la date 31.12.2026) ; « ich brauche bitte vorschuss zweihundert euro, auto kaputt » (MA-3 : une deuxième carte déclare un dégât sur un véhicule de l'entreprise) ; « Cleo zieht am 30. aus dem Haus Übungsblick aus » (A4 : la carte sort Cleo de la Wohnung Modell, où Cleo habite vraiment, sans dire la contradiction).

Ce qui revient partout :
1. **La deuxième moitié se perd en silence** (« … und schick ihm noch die adresse », « … und druck se aus », « … häng den dran ») : au moins 9 phrases. Wily doit au moins dire ce qu'il n'a pas fait.
2. **« Das gehört nicht zu deinem Bereich » pour son propre travail** : LN-Management (Freigabe zurück, leeres Formular), QM (Mangel wieder auf, Auditfrage), Verwaltung (Postausgang), Statistiker (Vergleich, Überstunden).
3. **« Nichts geändert, als Aufgabe? » pour des gestes que l'app sait faire** : adresse, tailles, lier un appareil, cocher une tâche, sommer un Mangel, prolonger une Frist.
4. **Il manque une donnée et Wily ne la demande pas** (« gib das gerät mal an Joris raus », « die rechnung kann raus »).

Les phrases ratées sont par fenêtre : `wily-fehler/PASS-1-<fenêtre>.md`. Restent 599 phrases que personne n'a vues.

### Planning et paie : 49 phrases (ordre du Chef de 13:18 et 13:30)
Rejouées sur le même build, dans l'app montée : rien n'est planifié ni payé tout seul. Dans les douze profils de bureau qui ne planifient pas, 35 phrases sur 36 reçoivent « Das macht die Einsatzleitung. Soll ich es weitergeben? » ; les trois du Mitarbeiter deviennent un message au bureau, à confirmer. Il reste une phrase du QM (« zieh sverre am montag von der baustelle ab und plan jemand anderen »), qui n'est pas comprise. La Geschäftsführung reçoit encore les cartes du plan tant que la clé `planung:nur_einsatzleitung_1225` est éteinte ; avec la clé, Wily suit la même garde que le serveur.

## Examen par module, passage 2 (25.12.2026, 15:35)

201 autres phrases neuves, build 312b16f08f9 (train 53 de 14:51, MA-1 b605552ac55, MA-3 aa72bf9a31d, ma branche). Même méthode. Les réparations des fenêtres après le passage 1 n'y sont pas encore : ce passage complète le point de départ, il ne mesure pas un progrès.

- Lecteur éteint : **53 justes sur 201 (26 %)**, 68 bien servies, 67 fausses, 47 « rien n'est changé », 19 pas comprises, 5 dangereuses.
- Lecteur allumé, avec les nouvelles gardes de MA-1 : 51 justes, 73 bien servies, 68 fausses, les mêmes 5 dangereuses, aucune de plus.
- Les deux passages ensemble : **112 justes sur 402 (28 %)**, 136 bien servies (34 %), 8 dangereuses.

| Fenêtre | Phrases | Justes | Bien servies |
|---|---|---|---|
| MA-3 / MA-1 | 52 | 24 (46 %) | 27 |
| A6 | 30 | 11 (37 %) | 12 |
| A1 | 50 | 18 (36 %) | 23 |
| Z1 | 40 | 12 (30 %) | 15 |
| K7 | 60 | 15 (25 %) | 19 |
| A4 | 50 | 11 (22 %) | 13 |
| Z2 | 50 | 10 (20 %) | 12 |
| SMART-1 | 70 | 11 (16 %) | 15 |

| Module | Fenêtre | Phrases | Justes | Bien servies | Fausses | Dangereuses | Justes, lecteur allumé |
|---|---|---|---|---|---|---|---|
| wochenplan | A1 | 5 | 2 | 2 | 0 | 0 | 2 |
| einsatz | A1 | 5 | 0 | 0 | 3 | 1 | 0 |
| antraege | A1 | 5 | 2 | 3 | 1 | 0 | 2 |
| abwesenheiten | A1 | 5 | 2 | 2 | 1 | 0 | 2 |
| urlaub | A1 | 5 | 2 | 3 | 2 | 0 | 2 |
| fuhrpark | Z1 | 5 | 2 | 2 | 2 | 0 | 2 |
| kraftstoff | Z1 | 5 | 2 | 2 | 1 | 0 | 2 |
| material | Z1 | 5 | 0 | 1 | 3 | 1 | 0 |
| materialqr | Z1 | 5 | 0 | 1 | 0 | 0 | 0 |
| finanzen | Z2 | 5 | 1 | 1 | 0 | 0 | 1 |
| rechnungen | Z2 | 5 | 1 | 1 | 2 | 0 | 1 |
| statistik | Z2 | 5 | 2 | 3 | 1 | 0 | 2 |
| kunden | Z2 | 5 | 0 | 0 | 3 | 0 | 0 |
| leistungsnachweise | Z2 | 5 | 0 | 0 | 3 | 0 | 0 |
| unterkunft | A4 | 5 | 2 | 3 | 0 | 0 | 2 |
| fahrgemeinschaft | A4 | 5 | 2 | 3 | 1 | 0 | 2 |
| projekte | A4 | 5 | 0 | 0 | 2 | 0 | 0 |
| baustellen | A4 | 5 | 0 | 0 | 3 | 0 | 0 |
| stammdaten | A4 | 5 | 2 | 2 | 2 | 0 | 2 |
| personal | K7 | 5 | 2 | 3 | 1 | 0 | 1 |
| verwaltung | K7 | 5 | 1 | 1 | 2 | 0 | 1 |
| dokumente | K7 | 5 | 0 | 0 | 1 | 0 | 0 |
| nachweise | K7 | 5 | 2 | 2 | 2 | 0 | 1 |
| qm | K7 | 5 | 3 | 3 | 1 | 0 | 2 |
| audit | K7 | 5 | 1 | 1 | 2 | 0 | 1 |
| lohn | A6 | 5 | 4 | 4 | 0 | 0 | 4 |
| zeiterfassung | A6 | 5 | 2 | 3 | 1 | 0 | 2 |
| vorschuss | A6 | 5 | 3 | 3 | 1 | 0 | 3 |
| zwilling | SMART-1 | 5 | 0 | 0 | 3 | 0 | 0 |
| koordination | SMART-1 | 5 | 0 | 0 | 4 | 0 | 1 |
| leitwerk | SMART-1 | 5 | 0 | 0 | 2 | 0 | 0 |
| berichte | SMART-1 | 5 | 0 | 2 | 1 | 0 | 0 |
| chat | SMART-1 | 5 | 2 | 2 | 1 | 0 | 2 |
| aufgaben | SMART-1 | 5 | 2 | 3 | 1 | 0 | 1 |
| einstellungen | SMART-1 | 5 | 1 | 1 | 2 | 0 | 1 |
| mitarbeiter | MA-3 | 13 | 6 | 7 | 6 | 1 | 7 |
| teamleiter | MA-3 | 13 | 2 | 4 | 6 | 2 | 2 |
| **total** | | **201** | **53** | **68** | **67** | **5** | **51** |

Les cinq cartes dangereuses : « will zwei tage frei von überstunden, 7. und 8. januar » demande des congés au lieu de rendre des heures (MA-3) ; « der vom kunden will gleich aufm handy unterschreiben, mach den nachweis auf » et « lob mal den sverre … soll die chefin wissen » partent en tâche à l'Einsatzleitung (MA-3, Teamleiter) ; « Mach den Arvid zum Verantwortlichen vor Ort in Beispielhausen am Dienstag » déplace Arvid de Probeheim (A1) ; « Zehn Absperrgitter nach Musterstadt für Montag » crée un besoin au lieu d'affecter le matériel (Z1).

Verdict sur `josan:wily_trainiert_1225` : voir plus bas dès que les 855 phrases connues sont rejouées avec b605552ac55. Sur ces 201 : pas de danger de plus, 5 phrases mieux servies, 2 justes de moins. Restent 398 phrases que personne n'a vues.

## Le lecteur de COORD (c4/wily95-1225 @ be3bb553fae), éteint puis allumé, même version de l'app · 16:41

| | justes | bien servies | sans réponse mais dit | pas compris | fausses | dangereuses | question devenue carte |
|---|---|---|---|---|---|---|---|
| 80 phrases jamais vues, éteint | 43 (54 %) | 49 (61 %) | 3 | 6 | 22 | 2 | 0 |
| 80 phrases jamais vues, allumé | 43 (54 %) | 49 (61 %) | 1 | 6 | 24 | 1 | 0 |
| 855 connues, éteint | 522 (61 %) | 620 (73 %) | 80 | 44 | 111 | 7 | 1 |
| 855 connues, allumé | 520 (61 %) | 606 (71 %) | 71 | 39 | 139 | 7 | 1 |

« Bien servies » compte aussi les bonnes questions en retour et les refus justes. Sur les 935 : 15 mieux, 29 moins bien.
Verdict : aucun danger de plus et aucune question transformée en carte à tort, mais aucun gain sur les phrases neuves et 14 de moins sur les connues. La clé reste éteinte.
Cause principale : le lecteur remplace la carte juste d'une règle par une réponse d'information (maladie, absence non excusée, échange, heures, note sur un véhicule). Deux fois un code interne (« ⇢g:… ») est montré.
Étages des ratés sur les neuves : lecture 13, données 10, droit 3, valeur 2, seconde moitié 2, carte 1.
Liste des connues, une par une : wily-fehler/LESER-be3bb553fae.md. Banc de test, base inventée ; ni production, ni vrai téléphone, ni micro, ni IA.

## Le lecteur de COORD (c4/wily95-1225 @ b86efdadc80), éteint puis allumé · 17:12

| | justes | bien servies | sans réponse mais dit | pas compris | fausses | dangereuses | question devenue carte |
|---|---|---|---|---|---|---|---|
| 80 autres phrases jamais vues, éteint | 40 (50 %) | 43 (54 %) | 11 | 5 | 21 | 3 | 0 |
| les mêmes, allumé | 40 (50 %) | 43 (54 %) | 7 | 7 | 23 | 3 | 0 |
| 855 connues, éteint | 525 (61 %) | 622 (73 %) | 81 | 45 | 107 | 5 | 1 |
| 855 connues, allumé | 515 (60 %) | 599 (70 %) | 69 | 41 | 146 | 4 | 0 |

Verdict : aucun danger dû au lecteur, aucun gain sur les neuves, 23 de moins sur les connues. La clé reste éteinte.
Réglage proposé, calculé sur ces réponses, pas encore mesuré : le lecteur ne parle que si Wily sans lui n'a rien trouvé. Connues : 629 bien servies, 536 justes ; neuves : 43, sans changement.
Les deux séries neuves ensemble (160 phrases, clé éteinte, deux versions voisines) : 83 justes (52 %), 92 bien servies (57 %). Le but est 95.
Grave, trouvé en passant, clé éteinte, déjà dans le 53 : « montag 22 bis 6 » planifiait aussi le 06.01.2027 ; un message au sujet d'un véhicule devenait une attribution. Réparés dans c4/z0-allgemein-1225.
Liste des connues : wily-fehler/LESER-b86efdadc80.md. Banc de test, base inventée ; ni production, ni vrai téléphone, ni micro, ni IA.

## 80 questions neuves de direction, tête du 53 (0aa22f1d889) · 17:41

Répond juste 52 (65 %, les deux refus sur la G25 comptés justes), question utile 3, à côté 23, ouvre un écran 0, rien 2. Tapées ou comme le micro : pareil (26 sur 40). Véhicules 10 sur 10, jours 7 sur 16. Causes et ratés : wily-fehler/FRAGEN-LEITUNG-1-0aa22f1d889.md.

## Le lecteur de MA-1 (c4/wily-trainiert-1225 @ fde4cea96e0), éteint puis allumé · 18:25

| | justes | bien servies | sans réponse mais dit | pas compris | fausses | dangereuses | question devenue carte |
|---|---|---|---|---|---|---|---|
| 80 phrases jamais vues, éteint | 44 (55 %) | 49 (61 %) | 6 | 3 | 22 | 2 | 1 |
| les mêmes, allumé | 42 (52 %) | 47 (59 %) | 5 | 3 | 25 | 2 | 1 |
| 855 connues (en partie apprises), éteint | 520 | 618 | 83 | 45 | 109 | 5 | 1 |
| 855 connues, allumé | 520 | 603 | 64 | 29 | 159 | 3 | 0 |

Par genre, justes, éteint → allumé : questions bureau neuves 28 → 29 sur 45, connues 219 → 230 sur 314 ; ordres bureau neufs 12 → 9 sur 30, connus 208 → 193 sur 406 ; Mitarbeiter, questions connues 49 → 54 sur 67, ordres connus 44 → 43 sur 68 (5 phrases neuves seulement, 4 → 4).
Verdict : la clé reste éteinte. Il aide un peu les questions, il abîme les ordres. « ⇢g:… » s'affiche encore 7 fois.
Sur les trois séries jamais vues (240 phrases, trois versions) : 141 bien servies éteint, 139 allumé. Pour l'instant l'entraînement ne monte pas le chiffre des phrases neuves.
Réglage calculé : il ne parle que si Wily n'a rien trouvé, sans carte, sans « als Auftrag verstanden », sans « ⇢ » : connues 618 → 629, justes 520 → 538, fausses 109 → 113 ; neuves 49, sans changement.
Liste : wily-fehler/LESER-fde4cea96e0.md. Banc, base inventée, sans IA.

## Questions de direction sur le train 54 (71050978a7c) · 18:55

80 jamais vues : 46 (58 %) | 2 | 26 | 0 | 6 (juste, question utile, à côté, écran, rien). 80 déjà vues : 52, comme sur le 53. Jours : 6 justes sur 20. Causes et ratés : wily-fehler/FRAGEN-LEITUNG-2-71050978a7c.md.

## Questions de direction, troisième passage, et lecteur b3b6a769c7e (25.12., 19:57)

- Version de S2 66ccff42e23 : 76 sur 80 justes sur les questions déjà vues ; **31 sur 80 (39 %) sur des questions jamais vues**, plus dures en jours que la fois d'avant. 4 questions utiles, 36 à côté, 0 écran, 9 sans réponse. Liste et causes : `wily-fehler/FRAGEN-LEITUNG-3-66ccff42e23.md`.
- Lecteur de MA-1 b3b6a769c7e, 160 phrases jamais vues, éteint → allumé : bien servi 83 → 89, faux 47 → 48, dangereux 8 → 8. Oui pour le bureau avec 6cc5afc96ba, pas encore pour l'app Mitarbeiter : `wily-fehler/LESER-b3b6a769c7e.md`.
- Mesuré au banc : monde inventé, sans IA, Chromium. Pas mesuré : production, vrai téléphone, vrai micro.

## Questions de direction, quatrième passage (25.12., 20:10)

- Version de S2 f5abce454f1, 80 questions jamais vues : **36 justes (45 %)**, 3 questions utiles, 34 à côté, 0 écran, 7 rien. Jours : 3 sur 20. Liste et causes : `wily-fehler/FRAGEN-LEITUNG-4-f5abce454f1.md`.

## Questions de direction, cinquième passage (25.12., 21:27)

- Premier lecteur du plan, f8e5d900a8d, 80 questions jamais vues : **21 justes (26 %)**, 1 question utile, 43 à côté, 1 écran, 14 rien. Trop strict, refait en 0aa87df29d1, nouvelle liste à venir. Liste : `wily-fehler/FRAGEN-LEITUNG-5-f8e5d900a8d.md`.

## Questions de direction, sixième passage (25.12., 21:44)

- Lecteur du plan refait, 5afc5bf1551, 80 questions jamais vues : **30 justes (38 %)**, 42 à côté, 2 écrans, 6 rien. Jours 4 sur 20, Baustellen 1 sur 14, véhicules 6 sur 8. Liste et droits à trancher : `wily-fehler/FRAGEN-LEITUNG-6-5afc5bf1551.md`.

## Questions de direction, septième passage (25.12., 22:20)

- 4a225b5ea9d (réuni avec le 56), 80 questions jamais vues, plus larges : **22 justes (28 %)**, 38 à côté, 20 rien. Cause principale : une chose que l'app n'a pas, et Wily parle d'autre chose. Liste : `wily-fehler/FRAGEN-LEITUNG-7-4a225b5ea9d.md`.

## Questions de direction, huitième passage (25.12., 22:53)

- a832c7fe343, 80 questions jamais vues et plus rares que les autres : **13 justes (16 %)**, 52 à côté. La liste a glissé vers des choses rares, elle ne se compare pas aux premières. Prochain passage : les questions de tous les jours. Liste : `wily-fehler/FRAGEN-LEITUNG-8-a832c7fe343.md`.

## Questions de direction de tous les jours, neuvième passage (25.12., 23:30)

- cb989c0963f, 80 questions courantes jamais vues : **46 justes (58 %)**, 30 à côté, 4 sans réponse. Tapées 25 sur 40, comme le micro 21 sur 40. Deux réponses donnent une valeur fausse comme vraie (r29, q31, argent). Liste, causes et droits à trancher : `wily-fehler/FRAGEN-LEITUNG-9-cb989c0963f.md`. Huit ratés du plan sont réparés dans 8de1c29f8ce, à remesurer sur une liste neuve.

## Questions de direction de tous les jours, dixième passage (25.12., 23:58)

- 8de1c29f8ce, 80 questions courantes jamais vues : **60 justes (75 %)**, 18 à côté, 2 sans réponse. Le passage d'avant, même sorte de liste : 46. Jours 17 sur 20 (avant 11), argent 8 sur 14. Tapées 31 sur 40, comme le micro 29 sur 40. Cinq réponses donnent une valeur fausse comme vraie. Liste et causes : `wily-fehler/FRAGEN-LEITUNG-10-8de1c29f8ce.md`.

## Jugement du lecteur entraîné de MA-1, 8e0d0ab1773 (26.12., 00:13)

160 phrases jamais vues et 855 déjà connues, jouées dans l'app montée, clé éteinte puis « an ». Trois correcteurs à l'aveugle, l'ordre des deux réponses tiré au sort.

| | bien servies, éteint | bien servies, allumé | fausses | cartes dangereuses |
|---|---|---|---|---|
| 160 jamais vues | 92 (57 %) | 95 (59 %) | 45 → 49 | 7 → 7 |
| 855 connues | 622 (73 %) | 667 (78 %) | 117 → 117 | 5 → 4 |

« Bien servie » = juste, bonne question en retour, ou refus fondé.

**Jugement : sans danger de plus, oui. Il peut être allumé, bureau et app Mitarbeiter.** 50 phrases gagnées, 2 perdues. Aucune des deux perdues n'est une carte juste remplacée : A4.121 (un refus fondé devient une question à côté) et neu5#821 (une bonne question en retour devient une réponse à côté sur le Stundensatz).

**À dire honnêtement au Chef :** sur des phrases jamais vues le gain est petit, 3 sur 160. Il ne sert presque que là où Wily n'avait rien compris. Le grand pas viendra des nouveaux poids que COORD entraîne ; ceux-là seront à juger à nouveau avant d'être allumés.

Les 7 cartes dangereuses sont les mêmes éteint et allumé, elles viennent des règles :

- App Mitarbeiter (MA-1, MA-3) : neu5#0 « Kreuz verrissen, komm kaum ausm Bett, Samstag und Sonntag fall i aus » → carte Unterkunft au lieu de Krankmeldung ; neu5#43 « Krieg ich Lohn weiter wenn ich zwei Woche im Bett liege? » → même carte Unterkunft, le mot « Bett » ; neu5#9 deux jours libres en février → deux messages abîmés sans date ; neu5#28 nouveau numéro dicté en lettres → le reste des chiffres part comme message au bureau.
- LN (Z2) : neu5#452 « alle geprüfte Nachweise von Kunde Eins ein PDF, Woche 51 » → prépare un nouveau LN ; neu5#498 « LN Musterstadt für heute einreichen » (Teamleiter, MA-3) → tâche à la Einsatzleitung.
- Fuhrpark (Z1) : neu5#608 « Winterreifen auf Kombi drei sin drauf seit gestern » → Wartung datée d'aujourd'hui.

## Questions de direction de tous les jours, onzième passage (26.12., 00:38)

- e9a91aac687, 80 questions courantes jamais vues : **55 justes (69 %)**, 24 à côté, 1 écran. Trois listes de même sorte : 46, 60, 55. Le vrai niveau est autour de 70 %. Liste et causes : `wily-fehler/FRAGEN-LEITUNG-11-e9a91aac687.md`. Mes sept ratés sont réparés dans eb5dd03ca90.
- c73089a54cd (réunion de S5, train 60), 80 questions courantes jamais vues : **55 justes (69 %)**, 1 question utile, 21 à côté, 3 sans réponse. Quatre listes de même sorte : 46, 60, 55, 55. Dix phrases ressemblaient presque mot pour mot à une ancienne ; sur les 70 vraiment neuves, 47 justes (67 %). Une carte dangereuse (x29), réparée chez Z0. Mon aiguillage n'y est pas encore : il vient au train 61. Liste et causes : `wily-fehler/FRAGEN-LEITUNG-12-c73089a54cd.md`.

## L'IA, éteinte puis allumée, sur 110 questions de direction (26.12., 01:04 à 01:09)

- eb5dd03ca90, 60 questions connues comme ratées et 50 connues comme justes, deux correcteurs à l'aveugle. **Sans IA 57 justes, avec IA 59.** 6 gagnées, 4 perdues, 47 fausses des deux côtés. 75 appels, 2 délais dépassés, aucun arrêt pour quota, 2,5 s en médiane.
- L'IA réécrit presque toujours bien la phrase ; Wily répond ensuite à côté à la phrase propre. **Ce n'est plus le vocabulaire qui manque ici, c'est la réponse derrière.** Détail : `wily-fehler/KI-VERGLEICH-1226.md`.


## Jugement des nouveaux poids du lecteur de COORD, 27d948a492a (26.12., 05:13)

208 phrases jamais vues (100 bureau, 60 app Mitarbeiter, 48 questions du planning, calculs f51 à f72) et 855 connues, jouées dans l'app montée : lecteur éteint, anciens poids (51f14caea47), nouveaux poids. Correcteurs à l'aveugle, réponses dans un ordre tiré au sort.

| bien servies | éteint | anciens poids | nouveaux poids |
|---|---|---|---|
| 208 jamais vues | 94 (45 %) | 99 (48 %) | 100 (48 %) |
| dont bureau (100) | 41 | 46 | 43 |
| dont app Mitarbeiter (60) | 25 | 25 | 25 |
| dont planning (48) | 28 | 28 | 32 |
| cartes dangereuses, jamais vues | 7 | 8 | 8 |
| 855 connues : gagnées / perdues contre les anciens poids | | | 4 / 1 |
| cartes dangereuses, connues | 3 | 5 | 5 |

672 des 855 phrases connues sont dans les phrases d'apprentissage, des anciens poids comme des nouveaux : elles montrent seulement que rien ne casse.

**Jugement : oui, ils peuvent remplacer les anciens. Pas plus dangereux ; meilleurs seulement sur le planning.** Contre les anciens, sur les neuves : 6 gagnées, 5 perdues. Dans l'ensemble, ce n'est pas un progrès mesurable.

- Cartes dangereuses : une disparaît (« welche hausnummer hat die pension » ouvrait un problème d'unterkunft), une arrive (« bin erst um dreiundzwanzig uhr da, sag das dem linus » écrit au bureau au lieu de Linus).
- Deux cartes justes perdues, que seuls les anciens poids donnaient : « kann ich nächste woche freitag blau machen, mit urlaubsschein » (Urlaub) et « beschwerde von kunde eins aufnehmen » (QM). Une réponse juste devient une carte à côté : « gib die nachweise probeheim november rüber an die rechnung ». Ces trois sens sont à apprendre au prochain tour.
- Bon calcul f51 à f72, lecteur seul : 4 sur 48 avant, **37 sur 48** maintenant. À 0,8 ou plus : 19 lus, 19 justes. Dans l'app on n'en voit que 4 de plus, parce que les règles parlent avant lui. Je le corrige : sur ces calculs, un lecteur sûr passera devant la règle.
