<!-- Audit du Chef, texte entier ; seuls les montants réels sont masqués. -->
JOSAN                                                                              REVUE 05        /   RAPPORT CONSOLIDÉ




Planspiel V2
Audit du jumeau numérique
23 DÉCEMBRE 2026         /        VERSION DE 08 H 32        /     DABC8B7C




   ESSAI PRINCIPAL            /        OBJECTIF DE RÉCUPÉRATION DE 1 H



   0€                                       16 h                                 Inconnu
   plafond saisi                            proposées                            coût du changement


   L’écran annonce un budget respecté alors qu’un prix manque.




AVIS POUR LA DIRECTION


Garder la validation humaine
Le Planspiel permet de comparer des solutions et indique les heures déjà sécurisées. Pour décider
d’un départ ou d’un engagement de dépense, il manque encore une réponse fiable sur le coût
complet et l’heure d’arrivée du renfort.




À corriger en priorité            Réserver « budget respecté » aux scénarios entièrement chiffrés.



À corriger en crise               Distinguer une ressource manquante d’une simple incertitude.



À conserver                       Le plan commun résout un conflit entre chantiers dans le test.




Pages 2 à 5 / Compte Administrateur, session du 23 décembre. Pages 6 à 10 / Essais isolés du moteur publié et cas
fictifs après la coupure du navigateur. Page 11 / Décisions et contrôles restants.




JOSAN   /     USAGE INTERNE                            23 DÉCEMBRE 2026                                      01   /   11
JOSAN                                                                                         PLANSPIEL V2       /    AUDIT CONSOLIDÉ




01       /       COMPTE CONNECTÉ        /      SIMULATION INVERSÉE ET COÛTS


Le plafond de 0 € révèle un problème
Dans « Simulation › Vom Ziel her », le même objectif de 1 h a été testé sans plafond, avec 20 €, puis avec
0 €. La base de calcul est le planning du 23 décembre à 09 h 18. Le mode « Probe » était actif.



Résultats affichés sur le compte

  Plafond                Potentiel                  Ressource mobilisée                   Coût affiché et conclusion


  Aucun                  5,2 h                      1 renfort, aucun changement           [montant] € estimés pour un trajet.
                                                    de véhicule                           Aucune heure sécurisée.



  20 €                   16 h                       Aucun renfort, 1                      Coût manquant. L’écran annonce
                                                    changement de véhicule                que le plafond tient.



  0€                     16 h                       Aucun renfort, 1                      Même conclusion avec 0 € de
                                                    changement de véhicule                montants connus.



  Plafond effacé         5,2 h                      Retour à la première                  Le trajet à [montant] € réapparaît. Le
                                                    proposition                           retour est reproductible dans cet
                                                                                          essai.




Le risque tient à la conclusion affichée
« Die Grenze hält » précède un avertissement qui précise que seuls les montants connus sont pris en compte.
Le prix d’un changement de véhicule reste absent. Le calcul du sous-total connu peut être exact. Il ne suffit
pas à garantir que l’opération respecte le plafond demandé.




     Correction prioritaire pour arbitrer les dépenses
     Si le minimum connu dépasse la limite, afficher « dépassée ». Si un poste reste à chiffrer, afficher « à
     confirmer ». Réserver « respectée » aux coûts complets sous plafond. Classer séparément les solutions
     incomplètes pour ne pas les favoriser comme si elles étaient gratuites.




Contrôle à rejouer / Plafond de 20 €, puis coût de véhicule inconnu, 19 €, 20 € et 21 €. Attendre successivement « à confirmer », «
respecté », « respecté » et « dépassé ». Les autres frais sont fixés à zéro pour isoler le test.




JOSAN        /   USAGE INTERNE                            23 DÉCEMBRE 2026                                                02    /     11
JOSAN                                                                                            PLANSPIEL V2       /    AUDIT CONSOLIDÉ




02      /       COMPTE CONNECTÉ          /      HORAIRES ET FAISABILITÉ


Le trajet tient-il dans les 5 h 12 ?
Pour une cible de 1 h sans plafond, la simulation choisit une vacation indivisible de 5,2 h et prévient que
le gain dépasse la cible de 4,2 h. Cette explication est utile. Reste à prouver le temps de présence
possible.

Vacation de 06 h 00 à 14 h 30, scénario lancé sur la base de 09 h 18


     06 h 00                                      09 h 18                                                                    14 h 30



                    3 h 18 écoulées                                        5 h 12 de présence au maximum




L’interface estime 184,6 km et [montant] € pour un trajet. Elle indique aussi « Nicht gelesen: Fahrzeiten ». La carte
laisse ouverts la qualification, le trajet, le véhicule, les places et le matériel. L’origine du renfort et la durée du
trajet aller restent à établir.



Quelle différence si le renfort doit encore se déplacer ?

  Hypothèse illustrative                  Arrivée sur place                     Présence maximale avant 14 h 30


  Déjà sur place                          09 h 18                               5 h 12


  30 min avant arrivée                    09 h 48                               4 h 42


  90 min avant arrivée                    10 h 48                               3 h 42


  Arrivée après la fin                    14 h 30 ou plus tard                  0h




     Décision proposée
     Afficher côte à côte le temps disponible, l’heure d’arrivée et le temps réalisable. Si le trajet est inconnu,
     laisser le réalisable en attente. Conserver « 0 h sécurisée » jusqu’à la levée des conditions.



La frise reprend les heures lues dans le Planspiel. Les durées de 30 et 90 minutes illustrent le calcul attendu. Elles ne constituent ni une
estimation de route ni un résultat renvoyé par JOSAN.



JOSAN       /   USAGE INTERNE                              23 DÉCEMBRE 2026                                                   03    /     11
JOSAN                                                                                       PLANSPIEL V2      /    AUDIT CONSOLIDÉ




03      /       COMPTE CONNECTÉ        /      SEMAINE ET SCÉNARIO INVERSÉ


Que peut-on vraiment récupérer ?
La simulation de la semaine distingue la demande, le potentiel calculé et les heures sécurisées. Cette
distinction doit rester visible jusqu’au choix du plan, surtout si les coûts et les trajets sont incomplets.




     221,5 h                                    218,7 h                                      0h
     ouvertes sur la semaine                    possibles selon le plan                      déjà sécurisée




Ce que recouvre le résultat de 218,7 h
Les quatre sites cumulent 112 + 77,5 + 16 + 16 = 221,5 h. Le curseur atteint 218 h en nombres entiers. La
solution de 21 étapes mobilise deux renforts et deux changements de véhicule. Il reste environ 2 h 48 à
expliquer entre le besoin et le potentiel affiché.



  Indicateur                               Lecture                                 Limite pour la décision


  Périmètre                                83 vacations rattachées à               Le détail permettrait de retrouver les
                                           l’objectif hebdomadaire                 créneaux expliquant les 2,8 h restantes.



  Trajets                                  7 sur 7 estimés, soit 995,8 km          La durée d’accès à chaque site reste à
                                                                                   confirmer.


  Surcoût                                  Au moins [montant] €                       Deux changements de véhicule sans
                                                                                   montant dans 14 vacations.



  Recette affichée                         [montant] € pour 218,7 h                 Le calcul ne suffit pas pour conclure sur la
                                                                                   marge ou la facturation.




     Point positif à préserver
     « Neue Daten sind da » apparaît pendant l’essai. La simulation reste rattachée au relevé de 09 h 18. Avant
     de remplacer ce relevé, présenter les ressources devenues indisponibles et les écarts de coût.


Source / JOSAN, « Simulation › Vom Ziel her › Ganze Woche ». Les 32 h du tableau Administrateur relèvent d’un autre indicateur.
Aucun rapprochement automatique avec les 221,5 h de la semaine n’est justifié par les écrans consultés.



JOSAN       /   USAGE INTERNE                           23 DÉCEMBRE 2026                                               04    /    11
JOSAN                                                                                            PLANSPIEL V2    /    AUDIT CONSOLIDÉ




04      /          COMPTE CONNECTÉ         /     DIRECT, VILLE ET NAVIGATION


Le voyant vert ne dit pas tout
Deux versions se sont succédé pendant le contrôle. Une mise à jour automatique a ramené le navigateur
au tableau de bord. Le Planspiel a été rouvert par le menu. Les heures ci-dessous sont celles des relevés.



  Version affichée                 Relevé et mode                      Ce que l’écran a montré


  06 h 43                          06:59:29                            120 ouverts dont 12 rouges, 327 h système, 11 cas de
  e5c7ba1c                         Letzte Lesung                       droits et 7 cas dans la visite.


  06 h 43                          09:12:52                            119 ouverts dont 11 rouges, 32 h système, 11 cas de
  e5c7ba1c                         Direkt                              droits et 8 cas dans la visite.


  08 h 32                          09:15:38                            La ville et son voyant vert sont visibles. 54 rubriques
  dabc8b7c                         Direkt, lecture partielle           restent en attente, dont les coûts, les ressources et le
                                                                       calcul hebdomadaire.


  08 h 32                          09:17:41                            119 ouverts dont 11 rouges, 32 h système, 11 cas de
  dabc8b7c                         Direkt, cas affichés                droits. La première fiche indique le responsable et
                                                                       l’absence d’échéance.




Trois changements concrets pour la ville

  01            Séparer la connexion et la disponibilité des données
                Indiquer « lecture partielle » au même niveau que « Direkt ». L’écart de 295 h entre deux relevés de la
                première version mérite un détail par source. Il ne prouve aucune perte ni récupération de travail.




  02            Ouvrir les onze cas demandés
                En cliquant sur « Träger ohne Recht », on arrive dans le bâtiment Administrateur. La première salle
                affiche 1 546 éléments. Préfiltrer les 11 cas et proposer ensuite « Voir tout ». Le bâtiment indique 207
                blocages et 1 358 attentes sur un périmètre plus large.



  03            Relier les mouvements au cas sélectionné
                La carte situe le rôle et la chaîne bloquée. Les noms secondaires se fondent dans les bâtiments.
                Renforcer le contraste du trajet et distinguer l’étape actuelle de la suite projetée, y compris au moment
                de la pause.

Les 54 rubriques étaient en attente lors du contrôle. Les heures des relevés ne mesurent pas la durée de la lecture côté serveur.




JOSAN       /      USAGE INTERNE                               23 DÉCEMBRE 2026                                            05       /   11
JOSAN                                                                                      PLANSPIEL V2     /    AUDIT CONSOLIDÉ




05      /       ESSAI ISOLÉ      /      FAISABILITÉ GLOBALE


Trois chantiers veulent le même renfort
L’export anonymisé du 22 décembre fournit 121 vacations. La semaine demande 1 172 h 30. Le moteur
classe 1 069 h comme couvertes. Il reste 103 h 30 ouvertes. Ce relevé diffère du compte consulté le
lendemain.

Ce que change un nouveau calcul entre les choix

Choix locaux sans recalcul                                                                                                47 h 57



Choix locaux avec recalcul                                                                                                87 h 51



Plan commun                                                                                                               87 h 51

Potentiel récupérable sur 103 h 30 ouvertes. Chaque barre représente une méthode de calcul appliquée à la même semaine.



Les choix indépendants sollicitent une même personne sur plusieurs sites. Trois affectations entrent en conflit
si chaque site conserve son premier choix. Un recalcul séquentiel ou global retrouve 39 h 54 de potentiel. Le
contrôle final du plan commun ne relève plus de conflit de personne ou de véhicule entre sites.




  Résultat du plan commun             Volume                    Lecture correcte


  Potentiel récupérable               87 h 51                   Le moteur propose une réorganisation.


  Reste à couvrir                     15 h 39                   La solution laisse une partie de la semaine ouverte.



  Gain déjà sécurisé                  0h                        Aucune proposition n’est confirmée dans cet essai.




     Avis sur « Geht es auf? »
     Ce cas confirme l’intérêt du calcul global. Il ne prouve aucune couverture additionnelle acquise. Afficher
     dans le même tableau les minutes du conflit initial, les réaffectations proposées et le gain confirmé.



Méthode / Moteur publié de 08 h 32, calculs de semaine et par chantier sur la copie anonymisée du 22 décembre à 14 h 03. Les 39 h
54 sont un écart de simulation. Le recalcul séquentiel atteint ici le même total que le plan global.




JOSAN       /   USAGE INTERNE                          23 DÉCEMBRE 2026                                              06    /    11
JOSAN                                                                                        PLANSPIEL V2      /    AUDIT CONSOLIDÉ




06      /       ESSAI ISOLÉ       /      RÉSISTANCE AUX CRISES


Trois absences et une panne
Le moteur a examiné 33 indisponibilités individuelles. Il identifie 25 cas où le maintien des heures dépend
encore d’une confirmation. J’ai ensuite combiné des absences et une panne sur la même base de calcul.



Résultats du meilleur plan global à chaque étape

  Hypothèse                                 Heures ouvertes         Récupérables             Reste ouvert          Sécurisées


  Aucun incident ajouté                     103 h 30                87 h 51                  15 h 39               0h


  Une absence                               199 h 30                183 h 51                 15 h 39               0h


  Une panne seule                           148 h 30                132 h 51                 15 h 39               0h


  Une absence et une panne                  244 h 30                228 h 51                 15 h 39               0h


  Trois absences et une panne               334 h 30                318 h 51                 15 h 39               0h


  Retour à la base                          103 h 30                87 h 51                  15 h 39               0h



Dernière colonne / Heures supplémentaires déjà sécurisées. Les scénarios réutilisent les mêmes ressources perturbées. Les 25 cas se
répartissent entre 20 personnes et 5 véhicules. Les durées de route sont absentes de ce jeu.



Pourquoi deux absences ne doublent pas toujours la perte
Les deux premières personnes sont affectées aux six mêmes vacations. La première absence fait passer le
volume ouvert de 103 h 30 à 199 h 30. La deuxième le laisse à 199 h 30. Le volume de travail en jeu reste de
96 h. Le besoin de remplacement passe de trois à quatre renforts sur le plan commun.




     Le résultat à montrer en premier pendant une crise
     Après trois absences et une panne, le plan propose cinq renforts et trois changements de véhicule. La
     réorganisation est envisageable sur le papier. Tant que les confirmations manquent, présenter aussi les 334
     h 30 exposées sans intervention.



Les gains sont exprimés en heures de travail de l’équipe. Une vacation de huit heures impliquant deux postes peut représenter seize
heures de service. Aucun salarié ni véhicule réel n’a été retiré du planning.




JOSAN       /   USAGE INTERNE                            23 DÉCEMBRE 2026                                               07      /     11
JOSAN                                                                                             PLANSPIEL V2       /    AUDIT CONSOLIDÉ




07      /       RÈGLES PUBLIÉES ET CAS FICTIFS                 /      CRISE


Un blocage peut apparaître en jaune
Le résumé de la chaîne de crise et le détail logistique ne donnent pas toujours la même réponse. J’ai isolé
les deux règles de la version de 08 h 32 et comparé leurs sorties sur cinq entrées fictives.



Quand une proposition existe encore dans le calcul

  Condition de test                           Détail logistique                 Résumé de la chaîne


  Aucun blocage                               Possible                          Vert, un plan reste possible


  Matériel à confirmer                        Sous réserve                      Jaune, sous réserve


  Matériel manquant                           Non                               Jaune, sous réserve


  Véhicule bloqué                             Non                               Jaune, sous réserve


  Nuit requise non attribuée en               Sous réserve                      Rouge, impasse
  fin de recherche




Pourquoi le libellé est trompeur
Le résumé examine d’abord si un plan existe et si un lit reste nécessaire. Si aucun lit ne bloque ce plan, les
autres problèmes logistiques donnent le même jaune, que le détail indique une incertitude ou une
impossibilité. Ce décalage concerne le message de synthèse. Il ne prouve aucun départ réel autorisé.




     Règle de décision recommandée
     Rouge dès qu’une condition obligatoire est impossible. Jaune si une information reste à confirmer. Vert
     quand toutes les conditions sont remplies. Donner dans chaque cas la première cause bloquante et la
     personne chargée de la lever.



La recherche sans hébergement est limitée à trois tours. Si cette limite est atteinte, préférer « aucune solution
trouvée en trois essais » à une conclusion d’impossibilité générale.

Essai de règles isolées avec une proposition fictive. Les états du matériel, du véhicule et du lit ont été fournis au test. Ce parcours n’a
pas été provoqué dans le compte connecté.



JOSAN       /   USAGE INTERNE                               23 DÉCEMBRE 2026                                                   08    /    11
JOSAN                                                                                       PLANSPIEL V2      /     AUDIT CONSOLIDÉ




08      /       ESSAI ISOLÉ       /     PRÉVISIONS


Que mesurent les horizons annoncés ?
Sur la copie du 22 décembre, le registre contient trois prévisions à sept jours, encore en cours. Les calculs
de contrôle distinguent les données connues au moment de la décision des informations arrivées plus
tard.

Durées de calcul vérifiées à partir du lundi 21 décembre 2026

  Libellé                 Fenêtre calculée                 Échéance du calcul                Prévisions archivées


  7 jours                 1 semaine, 7 jours               28 décembre 2026                  3 enregistrées, 0 échue



  30 jours                4 semaines, 28 jours             18 janvier 2027                   0 dans cet export



  90 jours                13 semaines, 91 jours            22 mars 2027                      0 dans cet export




Un service qui s’appuie sur « 30 jours » pourrait oublier les deux derniers jours. À « 90 jours », le calcul inclut
une journée supplémentaire. Afficher « 4 semaines » et « 13 semaines » avec leurs dates exactes, ou calculer
les jours calendaires annoncés.



Il n’y a pas encore de mesure de précision exploitable ici
Le relevé fournit quatre semaines pour les trois premières étapes. Le registre exige au moins trois semaines
avant une prévision, puis la totalité de sa période après celle-ci. Il faut donc respectivement 4, 7 et 16
semaines pour constituer un premier historique comparable.


Au premier horizon, trois reconstitutions sont classées comme exercices, car des données antérieures ont été
ajoutées ou modifiées après la date de prévision. Elles sont exclues des comparaisons validées. Le registre
renvoie donc zéro comparaison aux trois horizons.




     À afficher dans « Vorhersage gegen Ist »
     Présenter séparément les prévisions émises, les échéances passées, les cas comparables et les exercices
     rétrospectifs. Tant que le nombre de comparaisons est nul, afficher « précision non mesurée ».



Les échéances ont été obtenues en exécutant les règles du registre sur le jeu anonymisé. Les nombres de prévisions de ce jeu ne
permettent pas de conclure sur l’historique actuel du serveur.



JOSAN       /   USAGE INTERNE                           23 DÉCEMBRE 2026                                               09    /    11
JOSAN                                                                                       PLANSPIEL V2      /    AUDIT CONSOLIDÉ




09      /       ESSAI ISOLÉ       /      AUTOPILOTE


Une reprise exige une preuve de fraîcheur
Le test emploie une horloge fictive et le seuil de 60 minutes présent dans l’export. Les autorisations sont
simulées. L’autopilote du compte réel n’a été ni suspendu ni réactivé.



Réactions de la règle de contrôle

  Situation provoquée                             Réponse calculée                     Lecture


  59 min puis 60 min                              Actif, puis suspendu                 Seuil respecté


  Même relevé à 72 min                            Reprise refusée                      Âge conservé


  Relevé récent, source encore déclarée           Reprise refusée                      Blocage maintenu
  manquante


  Relevé complet, aucune validation               Toujours suspendu                    Pas de reprise seule
  humaine


  Relevé complet, demande sans droit              Refus, puis accord                   Contrôle de droit simulé
  puis avec droit


  Arrêt pour source manquante, puis               Une validation simulée peut          À vérifier sur la liaison réelle
  réponse vide sans liste                         aboutir




Le cas à reproduire avec le serveur de test
Après un arrêt lié à une source manquante, j’ai fourni à la règle une réponse sans date valide et sans liste des
sources manquantes. À cinq minutes, la liste est devenue vide. La suspension restait active, mais la règle
acceptait une validation humaine habilitée. Si la liste initiale est retransmise, elle refuse.




     Conserver le motif tant que la source n’est pas revenue
     La réponse doit établir que la source concernée est disponible. Tester une réponse absente, une réponse
     partielle et une réponse complète. Le journal doit conserver le motif initial et la preuve qui a permis la
     reprise.


Limite / Une branche du client conserve explicitement les sources manquantes en cas d’erreur. L’essai isolé démontre une différence
de traitement des entrées. Il ne prouve ni que le serveur envoie une réponse vide ni qu’une reprise réelle a eu lieu.




JOSAN       /   USAGE INTERNE                            23 DÉCEMBRE 2026                                               10    /       11
JOSAN                                                                                         PLANSPIEL V2       /    AUDIT CONSOLIDÉ




10      /          PLAN DE VALIDATION


Décider de la prochaine mise en service
Utiliser le Planspiel pour comparer des scénarios sous supervision. Conserver une validation humaine
pour toute dépense, tout départ ou toute affectation. Les contrôles ci-dessous permettent de décider si
l’usage peut être élargi.


  01            Bloquer les conclusions trop favorables
                Rejouer les plafonds de 0 € et 20 € avec un tarif absent, puis connu. Vérifier que le résumé de crise
                affiche un refus quand le détail logistique indique une impossibilité. Conserver une trace du premier
                obstacle.


  02            Comparer trois écrans sur le même relevé
                Ouvrir « Vom Ziel her », « Geht es auf? » et « Der beste Plan ». Expliquer la différence entre les heures
                ouvertes, récupérables et sécurisées à la minute, par vacation. Relier le résultat à une heure de départ et
                à un trajet vérifié.


  03            Rejouer la crise complète dans un environnement de test
                Cumuler une absence, une panne et un lit indisponible. Retirer ensuite le premier remplacement. Exiger
                un calendrier réalisable ou un refus clair. Vérifier que le retour au point de départ restaure les mêmes
                totaux.


  04            Valider la prévision et la reprise avec le serveur
                Vérifier la date de chaque horizon et conserver les résultats échus. Tester la coupure de la liaison en
                environnement de recette, puis des réponses incomplètes. Exiger une validation autorisée et horodatée
                avant toute reprise.




Provenance et limites de l’audit
Écrans connectés du 23 décembre 2026 / www.josan-cockpit.de/mein_zwilling, profil Administrateur, onglet
Planspiel. Les pages 2 à 5 reprennent les observations de la session connectée. Le navigateur n’a pas pu être
rattaché à ce fil pour la deuxième série.


Contrôles complémentaires / Version publique V2 du 23.12.2026 à 08 h 32, dabc8b7c. Calculs sur
JOSAN-Planspiel-anonym.html du 22 décembre, complétés par des cas fictifs. Ces essais ne mesurent ni les
valeurs du compte actuel ni le comportement du serveur en production.


Repères pour reproduire les contrôles / kern-01f67e26.js, fonctions woche, einzeln, halt et punkt. Dans direkt-8fe87695.js, fonctions
schnell, logistik, reiheRechnen, zfrist, lesungAn et freigeben. Cahier du 22 décembre, chapitres 6, 9 et 10.



Aucun code JOSAN modifié. Aucun message envoyé. Aucune affectation réelle.


JOSAN       /      USAGE INTERNE                          23 DÉCEMBRE 2026                                                11    /       11
