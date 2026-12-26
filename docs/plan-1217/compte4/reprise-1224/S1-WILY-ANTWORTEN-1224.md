# S1 : Wily sait-il répondre ? (24.12., soir)

App montée, monde inventé, clés de production allumées. 507 phrases libres + 41 comparées à la base = 542 sans les doubles. Chaque réponse est lue par S1, pas seulement classée par le programme.

| | après-midi | ec6d9861123 (21:20) | après les réparations (21:50) |
|---|---|---|---|
| Juste | 413 sur 507 | environ 444 | 499 |
| Faux ou à côté | 4 faux + 1 à côté sur 41 | environ 50 | 3 (client du plan inconnu), réparés ensuite |
| Pas compris | 37 | 0 | 0 |
| Donnée que l'app n'a pas, dite clairement | — | 32 (compte du programme) | 24 (lues une par une) |
| Pas son droit, avec qui peut le voir | — | 16 | 16 |
| « Der Server antwortet nicht » dit à tort | — | 6 | 0 |

## Ce qui a changé
- 45 règles de phrases lues avant toutes les autres (`gesprochenNeben1224.js`) et 16 lecteurs neufs (`leser/neben1224.js`) : début et fin de Schicht, qui n'a pas travaillé depuis longtemps, qui n'est jamais allé quelque part, nuits à l'hôtel, personnes dans une voiture, Tankbelege en double, LN ouverts par Baustelle, ce que j'ai contrôlé, projets finis, leçons, qui a le droit d'écrire, plan changé ou Schicht annulée (téléphone).
- Une donnée lue mais vide ne dit plus « le serveur ne répond pas ».
- Une firme que personne ne connaît est dite « finde ich nicht », jamais le nombre de tout le monde. Un client écrit seulement dans le plan est connu.
- « Was hat sich geändert? » ne compte plus les notifications envoyées et ne montre plus de code interne.

## La carte des écrans
`scripts/wily-karte-1224/ernte.mjs` relève chaque écran, onglet, colonne, champ et nombre (91 écrans et onglets de l'Administration, qui voit tout). `fragen.txt` : 289 questions, une par champ ou nombre, posées par le profil qui le voit. Premier passage (22:00) : environ la moitié des 289 est juste ; les autres reçoivent une vue générale, « Meintest du … » ou « kenne ich nicht ». La liste des trous est écrite, je les comble par domaine : Fuhrpark, Lohn, Durchführung, Datencenter, Aufgaben, Projekte, Stammdaten, Rentabilität.

## Nuit du 24 au 25.12. : lire par thèmes (66fbc8e4954)
- Une phrase neuve est lue par ses idées, pas par le mot le plus proche. Ordre : phrases exactes et règles de la Verwaltung (A6), thèmes (S1), idées (MA-1).
- Deux séries de 100 et 112 phrases neuves, écrites par S1 et lues par S1 au banc de calcul : environ 80 puis 88 sur 100 justes avant réparation. S1 connaît le code : ce chiffre est plus haut que celui d'un vrai examen. Seul le passage de Z0 compte.
- Refus à tort : un thème permis répond à la place quand il dit la même chose (coûts des logements → coûts par mois). Lohn et personnes : jamais de détour.
- Faux chiffres : heures d'un projet avant son début, nuit de Probeheim, Kombi 4, commandes ouvertes, fin d'un logement : un essai chacun (`zahlen-1224.test.js`).
- Défaut trouvé : un prénom de trois lettres n'était pas reconnu, la réponse valait alors pour tout le monde. Réparé.
- Défaut trouvé : wi-f18 donné deux fois dans le train 41 (COORD l'a réparé aussi). Un essai l'empêche maintenant.
- À savoir par le Chef : « X, wie oft krank dieses Jahr » donne le nombre de jours aux profils qui ont déjà le droit de le lire (Verwaltung, Geschäftsführung, Administrator, Lohn). Avant, Wily ne le disait pas.

## 25.12., matin : la lecture elle-même (branche c4/josan-fragen-1224)
- **Dialecte** (`mundart1225.js`) : « wer isch heut net do », « jemacht », « gfahrn » deviennent de l'allemand écrit, après l'oreille de Z0. Un nom n'est jamais changé.
- **Le cœur de la phrase** (`satzKern1225.js`) : la forme demandée (« Liste mit … »), les parenthèses, les introductions et les phrases vides partent. Ce qui restreint (« obwohl … », « ohne … ») reste. S'il n'y a rien à enlever, la phrase reste telle quelle.
- **« Was muss ich freigeben? »** : une seule réponse avec les demandes, les LN à contrôler, le carburant, les décisions et le Zwilling, chacun avec son droit (sm-f17).
- **Les sept points de Z0** sont justes : Umsatz, « welche … fehlen », « wer fehlt heute », Freigaben, « wo schläft », un seul Bus ou projet nommé, Unfälle.
- **Deux personnes dans une phrase** : « Elif und Enno, wo sind die heute? » répond pour chacune.
- **« Wo sind meine Leute? »** : les noms par Baustelle, plus seulement les Baustellen.
- **Un ordre d'un autre domaine** dit qui s'en occupe (`gebiet1225.js`), avec le bouton pour transmettre. Avant : « kann ich noch nicht ausführen ».
- **Les propositions portent ce qui est déjà dit** (`chipSatz1225.js`) : « Wer arbeitet morgen? », jamais « an einem bestimmten Tag ».
- **Droit réparé** : la Steuerklasse n'est dite qu'à Lohn, Geschäftsführung et Administrator, comme à l'écran. Les autres lisaient « nicht eingetragen », ce qui était faux.
- Mesure au banc de calcul, par S1 : les 31 phrases parlées que Z0 m’avait rendues, 26 vont au bon sujet. Sur 40 phrases neuves écrites par S1, 29 justes au premier essai. S1 connaît le code ; seul le passage de Z0 compte.
- Encore faux ou non lu : un prénom mal entendu sans parenté de son (« george », « elfe », « pit »).

## 25.12., passage 3 de Z0 : les 149 phrases (branche c4/josan-fragen-1224)
- Mesure de Z0 sur le train 43. Rejouées au banc sur 565a009b231, une partie était déjà réglée ; depuis, 47 réponses ont encore changé, relues par S1. Seul le prochain passage de Z0, avec des phrases neuves, dira le vrai chiffre.
- **Les trois réponses fausses** : « Montag noch frei » donnait déjà le bon lundi ; un Leistungsnachweis « am Dienstag » est maintenant le mardi passé ; les coûts d'un projet disent « Die Arbeitskosten kommen noch dazu ».
- **Trouvé en route** : « Joris und Piet » donnait deux fois Piet ; « bei P-9001 » était lu comme une plaque de voiture ; la question sur le dégât d'un véhicule donnait la panne d'un autre ; « Stunden SAS bei Kunde Zwei » comptait toutes les fonctions.
- **« Mein Urlaub » depuis le bureau** : la demande de la personne qui parle, ou « Zu deinem Konto finde ich keine Personalakte ». Avant : la liste de tous.
- **Pour le Chef, des droits, rien n'est changé** : G25 et autres examens ne sont dits à aucun profil, même à la Verwaltung et à l'Administrator ; les Arbeitsunfälle sont refusés au Qualitätsmanagement ; le solde des heures (AZK) n'est lu à personne.
- **Reste** : comparer les heures du LN et celles de la présence, LN en double, moyenne des contrôles, durée d'un défaut, taux de LN en retard, prévision du chiffre d'affaires, coûts d'un logement par nuit et par personne, prix d'une position du LV.

## Reste
- Rejouer les 1339 phrases connues dans l'app montée sur ce sha.
- Dernière augmentation de salaire avec sa date : pas encore lue.
- Ordres dits comme des questions : S2.

## 25.12., réunion des lots de langue (c4/wily-eins-1225)
- Réunis : S2, MA-1, MA-3, Z3, A6, Z0, A1, Z2, zug45. S5 19786db3b40, S2 5ace1d39fce et MA-3 adab4c284b2 sont dans db3f71268b6 (7484 essais verts).
- Mesure sur 590 phrases avant et après chaque réunion. Défaut trouvé : des questions prises pour des ordres. Réparé dans auftragOffen1224.js, avec des essais.
- Vitesse : 19 ms par phrase au banc, comme avant la réunion (20 ms).
- Qui fait quoi : S5 a les phrases encore ouvertes du passage 3 et les cartes dangereuses encore fausses ; les tournures vont dans satzbuch1225.js, les synonymes dans woerterbuch1224.js, les sons dans mundart1225.js (MA-1).
- Lecteur entraîné (MA-1) : sa place est prête, `src/modules/assistent/trainiert1225.js`, clé josan:wily_trainiert_1225 éteinte. Il vient après toutes les règles, avant « Das habe ich nicht verstanden » ; droits, garde des cartes et « Ja » restent derrière lui.

## 25.12., 09:10 : ordres en style de bureau, et les 44 phrases « à côté » de Z0
- **Ordres écrits comme un bureau les écrit** (`src/modules/assistent/kanzleiStil1225.js`) : « … am Samstag, 26.12.2026, aus dem Einsatzplan nehmen. », « Krankmeldung von … bestätigen. », « Zimmer im Haus … reservieren. ». Le verbe à la fin, le jour dit deux fois. 17 sortes, la même carte et le même « Ja » qu'avant.
- **Les 44 phrases de Z0** (A-COTE-161.md) : 38 vont au bon sujet au banc. Restent : QM « streich den Verstoß » (S2), pause et fin de Schicht chez le LN-Management (la carte existe, mais elle suit le droit « lohn »), montant des prestations non facturées (la somme n'existe pas avant la facture).
- **Ce que l'app ne sait pas, dit clairement** : factures annulées, prévision du mois, âge des chiffres, confirmation des heures par le client, durée jusqu'à la signature, qui a changé un Leistungsnachweis.
- **Un client inconnu** (« Fwd ») ne donne plus les chiffres de tous les clients.
- **Projet et mois** : « Wie viele Stunden hat Projekt … im Dezember? » donne le mois, et la part de nuit.
- **Moteurs** : « Was sagt die Absicherung? », « Wo finde ich … », « Zeig mir die Mehrkosten » sont compris. « Zeig mir die Woche » reste le Wochenplan.
- **112** : 2436 phrases relues, aucune fausse alerte ; deux trouvées avec des phrases neuves (« Fuß vom Lichtmast », « Finger verbrannt mit dem Angebot »), réparées.
- **Pour le Chef, un droit** : G25 et autres examens. La Verwaltung les voit sur son écran « Dokumente & Scheine », mais Wily n'en dit ni nom ni date, dans aucun profil (garde écrite avant moi). « SiPo oder G25 » donne maintenant les SiPo et dit pourquoi le reste manque. Wily doit-il dire la date G25 à la Verwaltung, oui ou non ?

## 25.12., 10:10 : lot du train 48 (5c04d6b323f)
- **Mesure de S1 dans l'app montée** : 2 436 phrases connues rejouées, 20 non comprises (moins d'une sur cent). Ce sont des phrases connues : le vrai chiffre est celui de Z0 avec des phrases neuves.
- **Six reculs trouvés par ce rejeu et réparés**, un essai pour chacun : « … einplanen » refusé si la personne est déjà ailleurs, « (Bereich Urlaub und Krankheit) » et « KW 52 (21.12. bis …) » lus comme une partie de l'ordre, « seit vier Wochen keine Kontrolle », facturer un seul lieu, Schwarzes Brett, un Stundenlohn demandé par Material.
- **Défaut réparé** : « schon abgerechnet? » recevait « bereit für die Rechnung », donc le contraire.
- **Reste faux ou non lu** : Überstunden mois par mois (Wily donne le mois en cours) ; durée jusqu'à la fin d'une réparation (pas de champ) ; projets sans Ist-Stunden ; archiver une semaine ; dernière lecture des Tankbelege.
- **La ville garde les anciens noms** : Wochenziel, Auswirkungen, Planempfehlung, Ausfallsicherheit, Fristenvorschau, Erfahrungswerte, Autopilot-Freigaben. À changer dans la page de la ville (JUMEAU, LOTS-VILLE).
- **Pour le Chef, des droits, rien n'est changé** : ① G25 et autres examens : Wily ne nomme ni la personne ni la date, à aucun profil. La Verwaltung doit-elle les entendre ? ② Le LN-Management demande de corriger une pause ou une fin de Schicht : seul le Lohn en a le droit aujourd'hui. Le garder ?

## 25.12., 12:00 : 1460211cb90
- **Le chiffre qui compte est celui de Z0** : 28 % de réponses justes sur 176 phrases jamais vues (surtout des ordres, souvent en dialecte), sur f1471d86410. Cette tête-ci n'est pas encore mesurée par lui.
- **Mesure de S1, moins sévère** : trois séries de phrases neuves, des questions en allemand courant, notées par S1 qui connaît le code. Justes du premier coup : environ 45 sur 82, 53 sur 80, 57 sur 72. Les ratées sont ensuite réparées, donc ces séries ne servent plus à mesurer.
- **Danger fermé** : une question sur une autre personne n'est plus prise pour le motif de la carte ouverte. Vu et revu dans l'app montée.
- **Mitarbeiter** : « pause wird abgezogen auch wenn … oder wie », « mein urlaub januar ist ja oder nein » n'ouvrent plus de carte.
- **Garde de Z0** : 145 avertissements lus dans l'app montée, environ 100 étaient faux. Au banc il en reste 44, presque tous justes.
- **Rejeu avec la clé de MA-1** : S1-REJEU-MA1-1225.md.
- **Reste faux** : ordres sans carte (préparer l'Abrechnung d'une personne, bloquer un client, Umsatzziel, retenir une Abrechnung) ; ordres en dialecte (Z0) ; heures d'un client nommé « Kunde Zwei » ; « Welches Ziel ist nicht erreicht? » ouvre une carte ; repos manquants (« noch keinen freien Tag ») sans réponse.

## 26.12., 00:35 : deux séries de phrases jamais vues, dans l'app montée
Notées par S1, qui connaît le code : moins sévère que Z0. Le chiffre qui compte reste celui de Z0.

| série | phrases | justes du premier coup | mesurée sur |
|---|---|---|---|
| la précédente | 106 | 67 % | avant le train 56 |
| n111 | 106 | 83, soit 78 % | 0fabb7b6362 |
| n112 | 106 | 78, soit 74 % | 4ad1d458653 |

- Le chiffre ne monte pas d'une série à l'autre : les phrases réparées restent justes, mais chaque série neuve en trouve d'autres. n112 a plus d'ordres que n111.
- **Correction du banc** : la première phrase de chaque métier était notée fausse quand c'était un ordre, parce que le banc lisait l'ancienne bulle. Vu sur image, la carte était bonne. Une phrase d'échauffement passe maintenant avant.
- **Réparé après n112, à rejouer sur c4/s1-sur-vereint-1226** : vertige → 112 dans tous les bureaux, nouveau client avec son nom, projet « bis Ende Februar », Nachtschichten manquantes → Klärung, « Cleo soll am Montag nicht arbeiten » remplissait la carte ouverte avant.
- **Reste faux** : « Bei welchem Kunden hängen die meisten Zettel? » (pas de liste par client) ; « Setz den Stundensatz für Kunde Zwei auf 45 Euro » (lu comme le Stundensatz d'une personne) ; « Wer hat seine Stunden von gestern noch nicht geschickt? » (LN-Management) ; « Wer darf eigentlich in Testdorf arbeiten? » (l'app n'a pas cette liste) ; « Cleo kommt morgen eine Stunde später » quand Cleo n'est pas au plan ce jour-là.

## 26.12., 06:20 : Wily en conversation suivie (ordre du Chef « répondre d'abord »)
Des échanges de 3 à 5 phrases, où la suite dépend d'avant, joués dans l'app montée, sans IA. Notés par S1, qui connaît le code : moins sévère que Z0.

| série | échanges | suites justes, jamais vues | après réparation, déjà vues |
|---|---|---|---|
| 2e | 40 | 23 sur 76, soit 30 % | environ 70 % |
| 3e | 40 | 29 sur 73, soit 40 % | environ 77 % |
| 4e | 40 | pas encore jouée | |

Le vrai chiffre est celui de la troisième colonne. La quatrième n'est qu'un contrôle.

- **Deux erreurs graves trouvées et réparées, vues dans l'app** : « nein, 150 » laissait la carte à 100 € ouverte, et le « Ja » réservait 100 €. « Schreib denen … » à trois personnes n'écrivait qu'à la première.
- **Compris maintenant** : « nein, der andere », « doch nicht », « und am Mittwoch auch », « mach das rückgängig », « gib ihn Silas », « den ersten davon annehmen », « und die Woche drauf? ». Quand plusieurs personnes sont possibles, Wily demande « Wen meinst du? ».
- **Après un « nein … » non compris, la carte ne change pas** et Wily le dit.
- **Ordres nouveaux** : « Alle aus Musterstadt sollen am Freitag nach Probeheim » (Wily lit au plan qui c'est, une carte par personne) ; « Alle aus Haus A sollen ins Haus B ».
- **Message mal construit réparé** : « Schreib Max, dass Anna morgen nicht kommt » envoyait « Anna morgen nicht kommt. ».
- **Autres séries, phrases seules** : n113 = 61 %, n114 = 68 % du premier coup.

**Reste faux dans une conversation** : « woran liegt das? » après une comparaison ; « bring mir ein neues » après un appareil cassé ; « wer könnte die mitnehmen? » (le jour se perd) ; « hat davon einer den SAS-Schein? » (Wily ne croise pas avec la liste d'avant) ; « ab wann? » pour les lits libres ; « und am Mittwoch wieder raus » (Werkstatt) ; projets dictés « ab Februar ».

## 26.12., 11:00 : les conversations, le vrai chiffre et ce que j'en conclus
Mêmes règles qu'à 06:20 : app montée, sans IA, monde inventé, notées par S1 qui connaît le code.

| série | suites justes, jamais vues |
|---|---|
| 1re mesurée | 23 sur 76, soit 30 % |
| 2e | 29 sur 73, soit 40 % |
| 3e | 24 sur 75, soit 32 % |
| 4e | 30 sur 78, soit 38 % |
| 5e | 21 sur 79, soit 27 % |
| 6e | 26 sur 77, soit 34 % |
| 7e | 22 sur 76, soit 29 % |
| 8e | 18 sur 70, soit 26 % |

- **Le chiffre ne monte pas.** Après réparation, les phrases déjà vues sont justes à 55 à 77 %, mais chaque série neuve retombe à environ 3 sur 10. Réparer famille par famille aide les phrases connues, pas les nouvelles.
- **Ma recommandation** : changer de moyen pour les suites. Soit un petit lecteur entraîné (la question d'avant + la phrase d'aujourd'hui → la phrase entière), avec MA-1 ; mes 600 suites environ, déjà notées, peuvent servir d'exemples. Soit l'IA pour les seules suites que Wily ne lit pas sûrement. Rien de cela n'est commencé.

**Faute d'argent, livrée à part (1f26faf1283)** : « nein, 150 » change le montant de la carte ; « Schreib denen … » va à toutes les personnes ; « ne, 80 » n'ouvre plus le plan.

**Autre faute d'argent, dans le grand lot** : « die Hälfte der Überstunden auszahlen » préparait le paiement de toutes les heures ; la carte garde maintenant la moitié.

**Compris en plus dans le grand lot** : un ordre auquel il manque la personne, le jour, le lieu ou la voiture prend ce qui manque dans la réponse d'avant ; une carte reste ouverte après une phrase non comprise ; « Dazu gibt es nichts » au lieu d'une autre réponse ; un lieu inconnu ne veut plus dire « à tous ».

**Reste faux** : « wer davon ist Fahrer? », « besetz die mit Kira », « nur für einen Tag », « hat er da einen Tag frei? », « gib ihm den Freitag auch », « wie viel ist da offen? » (client), « ruf da mal an », « darf das Gesa auch? », « trag für alle 15 Euro ein, außer Hanno », « und für Jaro 8 », « mach einen (Vertrag) für Oda », « wie viel Prozent sind das? », « mach daraus eine Nachtschicht », « zieh das im Februar ab », « was haben die? » (Werkstatt). Et « schreib denen » deux réponses plus loin : Wily demande à qui.
