# JOSAN Cockpit · Le jumeau numérique de l’entreprise

**Concept V2 · Des heures commandées aux engagements que Josan peut tenir**

Document de conception métier, fonctionnelle et technique · **Concept V2, révision documentaire 2.1** · 15 décembre 2026 · Europe/Berlin

**Destinataires** — Direction, Disposition, responsables des services, conception produit, développement et recette.

**Statut** — Proposition à instruire. Le document inventorie des fonctions existantes et décrit des évolutions. Il ne valide aucun déploiement, droit, paramétrage, engagement client ou budget. Aucun code applicatif n’est livré avec ce document.

> **La question de direction**  
> Si nous acceptons ce chantier et qu’un imprévu survient demain, quels engagements pouvons-nous encore tenir, à quelles conditions, à quel coût et jusqu’à quelle heure pouvons-nous changer d’avis ?

### Synthèse pour la direction

**Décision recommandée aujourd’hui.** Utiliser le jumeau pour repérer les difficultés, comparer les options et préparer les actions. Avant d’accepter un chantier, faire encore valider par la Disposition que l’équipe entière peut être réunie, que les moyens sont disponibles aux bonnes dates et que les engagements existants restent tenables. Faire confirmer les dépenses par le responsable habilité.

**Pourquoi cette priorité ?** Sur un cas fictif, deux chantiers simultanés passent les contrôles avec un seul agent qualifié à la fois SI et SA. La prévision par fonction peut elle aussi ne relever aucun manque. Pour décider, il faut pouvoir ouvrir une solution commune où chaque personne, chaque lit et chaque équipement mobilisé est identifiable au moment où il sert.

**Ce qui change depuis la version du 14 décembre.** La fusion étudiée regroupe désormais de nombreux travaux sur l’Autopilot, les parcours métier et le cockpit. La V2 les réutilise. Elle ajoute une vérification commune aux scénarios, une mesure des heures réellement distinctes et un suivi qui va de la proposition jusqu’à son résultat. [État des développements](#chap-04) · [Périmètre vérifié](#chap-20)

| Limite reproduite | Réponse attendue avant de conclure | Responsable proposé | Recette |
|---|---|---|---|
| 1 · Un agent disponible deux fois | [Une affectation commune](#agents) par personne et créneau, toutes fonctions réunies | Disposition | R01, R37–R39 |
| 2 · Deux jours libres sur des dates différentes | [Les dates possibles pour l’équipe entière](#chantier) et le premier manque par date | Projets et Disposition | R40–R41 |
| 3 · Une nuit réservée valide un séjour | [Les personnes et nuits effectivement couvertes](#ressources) avec une solution pour chaque manque | Hébergement | R42–R43 |
| 4 · Huit heures deviennent seize dans les alertes | [Les heures distinctes et le gain de chaque option](#heures-distinctes) | Pilotage et métiers concernés | R44–R45 |
| 5 · Des semaines manquantes inversent un résultat | [Les semaines communes et la taille de l’échantillon](#alignement) avant toute leçon | Statistiques | R46–R47 |
| 6 · Deux lignes consomment le même stock | [Le solde par article, lieu et intervalle](#ressources), commun à tous les chantiers | Matériel | R48–R49 |

**Livraison à lancer en premier.** Sur une copie de la semaine, ouvrir le conflit depuis *Lage*, comparer deux solutions et obtenir la liste des postes encore impossibles à couvrir. La Disposition contrôle le résultat sans publier le plan. Les [lots](#chap-17) et la [grille de recette](#chap-18) précisent quand élargir l’usage.

**Décision type.** Dans l’[exercice chiffré](#chap-09), protéger les engagements existants coûte 320 € de renfort. Avec le nouveau chantier, le total passe à 465 €. Les 145 € supplémentaires, la dépendance à la location d’un véhicule et les coûts encore inconnus sont les trois éléments à examiner avant de répondre au client.

**Accès directs** · [Les six essais reproduits](#six-essais) · [Le coût en cas de repli](#cout-repli) · [Les libellés proposés](#libelles) · [Les 661 actions](#autonomie) · [Le pilote](#pilote) · [Les 24 nouveaux cas de recette](#nouveaux-tests)

### Lecture rapide

| Pour… | Commencer par… |
|---|---|
| Comprendre le changement proposé | [La promesse](#chap-01), [les constats](#chap-02) et [l’exercice chiffré](#chap-09) |
| Situer les développements actuels | [Le socle](#chap-03), [les développements intégrés](#chap-04) et [les références](#chap-20) |
| Concevoir les écrans | [L’expérience utilisateur](#chap-10) et [les responsabilités](#chap-11) |
| Programmer sans reconstruire l’existant | [Les objets](#chap-05), [les calculs](#chap-06), [les contraintes](#chap-07) et [la transition](#chap-16) |
| Organiser les livraisons | [Les lots](#chap-17), [les preuves attendues](#chap-18) et [les arbitrages](#chap-19) |

<a id="sommaire"></a>

### Sommaire

- [01 · La promesse du jumeau V2](#chap-01)
- [02 · Ce que montrent les écrans](#chap-02)
- [03 · Le socle existant et ses limites](#chap-03)
- [04 · Ce qui a été intégré et ce qui reste à vérifier](#chap-04)
- [05 · Les objets et leurs dépendances](#chap-05)
- [06 · La vérité des chiffres](#chap-06)
- [07 · Le moteur de faisabilité globale](#chap-07)
- [08 · Le jumeau inversé et la résilience](#chap-08)
- [09 · Une crise complète, du devis au résultat](#chap-09)
- [10 · Les écrans et les gestes](#chap-10)
- [11 · Le travail des équipes et des quinze profils](#chap-11)
- [12 · La propagation entre les modules](#chap-12)
- [13 · Le temps, la prévision et la qualité des données](#chap-13)
- [14 · La décision, son exécution et l’Autopilot](#chap-14)
- [15 · L’apprentissage et Josan-Assistent](#chap-15)
- [16 · L’architecture de transition](#chap-16)
- [17 · Les lots de réalisation](#chap-17)
- [18 · La recette et les indicateurs de réussite](#chap-18)
- [19 · Les arbitrages et le glossaire](#chap-19)
- [20 · Les références vérifiables](#chap-20)

### Convention de lecture

| Marque | Signification et limite de la preuve |
|---|---|
| **Vu** | Interface connectée le 15 décembre 2026 vers 1 h 40 à Berlin, sauf mention d’un relevé antérieur. Les chiffres dépendent du profil, de la date et du chargement. |
| **Code** | Comportement identifiable dans les sources examinées. Sa présence dans une branche ne prouve ni son activation ni son usage par chaque écran. |
| **Essai** | Résultat reproduit en mémoire avec des données fictives. Les limites de la reproduction sont précisées. |
| **Intégré** ou **en cours** | Un fichier intégré est présent dans la fusion examinée. Une évolution sur une autre branche est signalée à part. L’activation et le bon fonctionnement de bout en bout se vérifient séparément. |
| **Cible V2** | Recommandation du présent document. Toute maquette, tout seuil proposé et tout cas chiffré hors des observations sont des exemples de conception. |

Le [registre des références](#chap-20) fixe les versions étudiées. Les identifiants entre crochets renvoient à des extraits de code ou à des documents du dépôt privé. Les chiffres de session sont agrégés. Aucun nom de salarié ni élément d’authentification n’est reproduit.

<a id="chap-01"></a>

## 01 · La promesse du jumeau V2

### 1.1 Ce que Josan doit pouvoir décider

Le concept du 13 décembre 2026 donne à Josan une unité commune, **l’heure de sécurisation**, et un principe de pilotage. La direction fixe un objectif (*Soll*), les métiers mesurent le réel (*Ist*), le système recherche l’écart, propose un levier puis mesure à nouveau. Les profils contribuent à la même chaîne. Cette structure doit rester reconnaissable dans toute la V2. [S01][S01]

La V2 y ajoute une unité de décision, **l’engagement de service**. Un engagement décrit le résultat attendu sur un chantier, dans une plage horaire, avec les fonctions indispensables et les conditions permettant d’assurer la prestation. Une équipe de quatre personnes peut avoir trois postes pourvus et rester incapable d’assurer le service. Présenter « 75 % de postes pourvus » sans décrire cette dépendance conduit à une mauvaise décision.

Le premier écran doit aider à répondre à cinq questions, dans cet ordre.

1. **Que devons-nous assurer ?** Distinguer une commande ferme, une enveloppe contractuelle, un besoin demandé et une hypothèse commerciale.
2. **Que pouvons-nous tenir ensemble ?** Tester les mêmes personnes et ressources face à l’ensemble des engagements concurrents.
3. **Qu’est-ce qui peut encore faire échouer le plan ?** Montrer le premier obstacle, les alternatives et l’heure limite utile.
4. **Que change chaque option ?** Calculer les effets sur les autres chantiers, la réserve, les coûts connus et les pièces de fin de prestation.
5. **Que s’est-il réellement passé ?** Rapprocher les changements exécutés des résultats sur les vacations concernées, en gardant l’incertitude visible.

### 1.2 Les quatre décisions qui structurent la V2

| Décision | Entrée | Sortie attendue |
|---|---|---|
| Accepter un marché | Besoins, période, sites, délais, contraintes du client | Capacité additionnelle faisable, ressources manquantes, date de réponse et conditions de l’offre |
| Tenir le service | Plan, confirmations, contrôles et ressources datées | Équipes prêtes, fragiles, empêchées ou à vérifier, avec chemin de résolution |
| Rétablir la situation | Incident, ressources alternatives et engagements à préserver | Options applicables, conséquence d’une attente, date d’expiration de chaque option |
| Améliorer l’entreprise | Prévisions historiques, résultats, coûts, problèmes récurrents | Choix argumenté entre réorganisation, formation, capacité de réserve ou investissement |

### 1.3 Ce qui change dans l’usage quotidien

Le matin, la direction voit les engagements qui exigent un arbitrage. La Disposition ouvre le même dossier avec les vacations et les options de remplacement. Le responsable du parc voit les véhicules à confirmer. Le collaborateur reçoit seulement les changements qui le concernent. Un responsable peut constater qu’une équipe attend encore une confirmation sans accéder au motif privé d’une indisponibilité.

Le soir, la direction peut retrouver la situation telle qu’elle était connue au moment du choix, la décision prise, les opérations réellement acceptées par les modules et les résultats encore inconnus. Le mois suivant, elle peut savoir si les interventions répétées ont amélioré le service ou seulement déplacé les problèmes.

### 1.4 Critère directeur

**Pour toute recommandation qui prétend libérer des heures, Josan doit pouvoir montrer exactement quelles vacations changent d’état, à quel moment, sous quelles conditions et avec quelle preuve.** Si l’information manque, la recommandation est présentée comme une piste à vérifier.

Je recommande d’inaugurer la V2 sur le parcours « nouveau chantier + deux indisponibilités + panne + lit manquant ». Il oblige les modules à travailler ensemble et offre une démonstration vérifiable de bout en bout. Le [chapitre 09](#chap-09) fournit les données et le corrigé.

[↑ Sommaire](#sommaire)

<a id="chap-02"></a>

## 02 · Ce que montrent les écrans

**Vu · Mardi 15 décembre 2026, vers 1 h 40 à Berlin.** Les chiffres décrivent la consultation après chargement. La journée du mardi venait de commencer. Chaque vue a ses propres dates de référence. Les liens ouvrent les données courantes de l’application.

### 2.1 Le même jour, plusieurs questions

| Vue consultée | Ce qui était visible | Lecture utile et geste à proposer |
|---|---|---|
| [Lage](https://www.josan-cockpit.de/lage) | Semaine 51, jours clos jusqu’au lundi 14 inclus. *Beauftragt* et *Geplant* à 280,5 h, *Bestätigt* à 211,5 h. Fin de chaîne à 0 %. | Examiner les 69 h encore à expliquer et la qualité des mesures après la confirmation. |
| [Digitaler Zwilling](https://www.josan-cockpit.de/tagesberichte_team) | Décembre jusqu’au 15 inclus. 43 journées renseignées sur 176 attendues, 24 % affichés. 133 ouvertes. | Montrer combien sont déjà échues. Les journées sans rapport ne renseignent pas sur le travail accompli. |
| *Entscheidungen & Abläufe* | 29 étapes en retard sur 30 ouvertes dans le suivi consulté. | Ouvrir les étapes, les regrouper par dossier et compter séparément processus, étapes et décisions. |
| [Mein digitaler Zwilling](https://www.josan-cockpit.de/mein_zwilling) | « Alles erledigt » pour les étapes et missions du jour des fonctions personnelles. 356 points dans la liste commune. | Distinguer « mes obligations échues », « blocages partagés qui demandent mon aide » et « autres cas visibles ». [S11][S11] [S49][S49] [N14][N14] |
| [Zwilling-Steuerung](https://www.josan-cockpit.de/zwilling_regler) · *Ziele* | Du 7 au 15 décembre, 970 h, 80,8 % sans perte jusqu’à l’exécution. 186,2 h présentées comme perdues à la confirmation et 157,1 h d’écart à l’objectif. | Afficher séparément le passage entre maillons, l’écart à la cible et la perte définitivement constatée. Proposer « Aligner avec Lage ». |
| Autonomie | Niveau 4 sélectionné, 661 actions annoncées comme automatiques et 104 conservées par l’utilisateur. | Distinguer la configuration du catalogue, les gestes réellement déclenchés et les dossiers dont le résultat est vérifié. [Chapitre 14](#chap-14) |
| Carburant | 0,00 € affiché avec sept entrées sans montant. | « Sept montants à renseigner ». Montrer un sous-total documenté s’il existe et suspendre toute conclusion sur le coût complet. |

### 2.2 Les 69 h du lundi

**211,5 ÷ 280,5 = 75,4 %** après arrondi. Le reliquat de 69 h porte sur la confirmation. Au relevé précédent, sur ce lundi, la vue indiquait 205 h confirmées et 75,5 h d’écart. La différence de 6,5 h entre les relevés mérite une explication par vacation et par version du plan. Elle ne démontre à elle seule ni une prestation supplémentaire ni l’effet d’une relance.

La source affichée pour la commande était le planning hebdomadaire, annulations comprises. La même valeur aux deux premiers maillons ne démontre donc pas une couverture intégrale d’une commande indépendante. Le détail indiquait 0 h exécutée à titre d’estimation, *Nachgewiesen* et *Freigegeben* sans mesure, puis un bilan à zéro. Le rapprochement des quantités LV et l’encaissement ont chacun leur preuve. [S05][S05] [S06][S06]

> **Lundi 14 décembre · 211,5 h confirmées sur 280,5 h planifiées. Il reste 69 h à examiner.**  
> Exécution estimée. Justification et validation sans mesure sur ce périmètre. Résultat final encore indéterminé.  
> **Voir les vacations** · **Filtrer les échéances dépassées** · **Retrouver les annulations**

En ouvrant les 69 h, montrer chaque vacation selon son dernier état connu. Une vacation annulée sort du besoin net à sa date d’effet et reste visible dans la réconciliation avec le plan initial. Une vacation travaillée sans confirmation préalable doit pouvoir poursuivre la chaîne des preuves avec une anomalie explicite.

### 2.3 Pourquoi « −53 » et « 6 offen · machbar » peuvent coexister

| Indicateur observé en semaine 51 | Ce que le calcul examine | Ce qui manque pour engager Josan |
|---|---|---|
| *Deckung* −53, avec SI et SA en tête | Déficits de journées-personnes cumulés par fonction face à la capacité connue. Les candidatures incertaines sont suivies à part. [N01][N01] [N02][N02] | Les créneaux exacts, l’identité commune des agents polyvalents, les dates de disponibilité et les contraintes entre affectations. |
| *Machbarkeit* 6 postes ouverts jugés faisables | Contrôles par bloc chantier/jour. Un bloc peut comporter plusieurs postes. [S21][S21] [N03][N03] [N04][N04] [N05][N05] | Une solution simultanée, avec ses moyens, son niveau de confirmation et les obligations déjà prises. |
| *Bedingungen* 107 h et cinq points ouverts, exceptions 176,5 h réparties en six catégories | Heures associées à des conditions et regroupements d’exceptions dont les fenêtres et les règles de cumul peuvent différer. [S08][S08] [S09][S09] [S10][S10] | Le détail des vacations communes, des causes qui restent et du gain après recalcul. |

**Décision de direction.** Le nombre de recrutements à lancer reste indéterminé. Les 53 journées peuvent être concentrées sur quelques dates ou dispersées. L’écran doit proposer d’aligner la période, de voir la capacité incertaine, puis d’ouvrir les besoins simultanés. Seule la répartition des manques persistants par date, lieu et qualification permet de comparer renfort, transfert, recrutement ou négociation d’un créneau.

### 2.4 Trois usages de la simulation à préserver

- **Bureau · *Szenarien*.** L’essai temporaire du 14 décembre avec absence de l’*Einsatzleitung* donnait 95 lignes du catalogue sans destinataire avant et après. Il s’agit d’un résultat historique sur la répartition du catalogue. Compléter par les obligations ouvertes, les titulaires absents, le relais autorisé et sa disponibilité avant échéance. [S17][S17]
- **Opérations · *Vergleich*.** Conserver la comparaison A/B, les variations d’effectif, le chantier perdu ou nouveau, les hypothèses de bureau et de réglage, les événements et les scénarios mixtes associant notamment absence, chantier, logement et échéance. Chaque résultat précisera les objets réellement recalculés, ceux laissés inchangés et les sources non lues. [S18][S18] [S19][S19] [S50][S50]
- **Retour d’expérience · *Prognose gegen Ist*.** Comparer séparément à un planning relu plus tard et à l’exécution documentée. Indiquer lequel est disponible. La session ne présentait pas encore de comparaison sauvegardée pour une semaine terminée. [S32][S32]

### 2.5 Les limites de la photographie

Le comparateur signalait après chargement que le plan de la semaine suivante n’avait pas été lu. Les conclusions dépendantes restent en attente jusqu’à une lecture réussie. Le [chapitre 13](#chap-13) décrit la reprise.

Le concept V1 recensait 1 535 actions et décisions. La vue du 14 décembre affichait 3 116 lignes de catalogue pour 15 profils et 26 comptes, avec 15 profils sans suppléance renseignée dans ce relevé. L’inventaire d’autonomie étudié le 15 couvre 765 entrées. Les unités, filtres et dates diffèrent. Comparer les identifiants avant d’en tirer un taux de couverture. [S01][S01] [N15][N15]

[↑ Sommaire](#sommaire)

<a id="chap-03"></a>

## 03 · Le socle existant et ses limites

**Code · Fusion du 15 décembre à 1 h 06.** La V1 fournit déjà les douze capacités ci-dessous à des degrés différents. La V2 change la portée des contrôles et les preuves demandées avant une décision.

### 3.1 La continuité des douze capacités

| Capacité de la V1 | Point d’appui déjà programmé | Passage à la V2 |
|---|---|---|
| Voir | File des faits, écrans d’état et signal de rafraîchissement entre postes [S03][S03] [S04][S04] | Conserver l’origine, la date d’effet et les sources inconnues à l’échelle de chaque engagement. |
| Comprendre | Cause, heures en jeu et chronologie de l’objet [S34][S34] | Distinguer une cause avérée, une dépendance et une simple coïncidence temporelle. |
| Contrôler | Rapprochement entre calendrier, présence, fonction et horaires [S41][S41] | Identifier la prochaine étape attendue et expliquer pourquoi elle est bloquée, même entre deux services. |
| Prévoir | Couverture, prévisions de carburant et comparaisons historiques [S30][S30] [S32][S32] | Rendre visibles la plage d’incertitude, les hypothèses et le degré de couverture des données. |
| Repérer les anomalies | Règles des assistants et remontée de faits [S46][S46] | Grouper les symptômes d’un même événement et distinguer l’inédit de l’habituel encore non résolu. |
| Recommander | Catalogue, priorités et poids des effets [S12][S12] [S15][S15] | Comparer les gains réellement réalisables de plusieurs gestes associés. |
| Simuler | Comparateur, absence, chantier, événement et scénario mixte [S17][S17] [S18][S18] [S50][S50] | Appliquer les hypothèses à un même état daté, en préservant les ressources déjà engagées. |
| Optimiser | Classement du planning, trajet, logement et contexte local [S27][S27] [S28][S28] | Rechercher des compromis entre chantiers qui partagent les mêmes ressources. |
| Agir | Relecture du plan, gestes métier et niveaux d’autonomie [S35][S35] [S36][S36] | Piloter une séquence de gestes vérifiés et rendre visible toute exécution partielle. |
| Rejouer | Semaine historique, fil de l’objet et trace des actions [S31][S31] [S55][S55] | Reconstituer la décision avec les informations réellement disponibles à l’instant du choix. |
| Apprendre | Comparaison des prévisions, décisions économiques, seuils et corrélations [S32][S32] [S33][S33] [S43][S43] | Relier la leçon à un type de situation, à un effectif comparable et à ses contre-exemples. |
| Répondre et s’exercer | Josan-Assistent, scénarios, exercices et accès depuis les modules [S02][S02] [S57][S57] | Donner une réponse vérifiable, proposer une expérience sur copie, montrer les limites puis préparer un dossier. |

La matrice produite par le dépôt recense des capacités par écran. Une case existante constitue un point de départ pour la recette. Une fonctionnalité visible sous une clé, une fonctionnalité exécutée en bout de chaîne et une décision dont l’effet a été prouvé demandent trois validations différentes.

### 3.2 Cinq raisons de revoir le passage du diagnostic à la décision

**A · Les mêmes ressources peuvent soutenir plusieurs réponses locales.** Le contrôle hebdomadaire parcourt les groupes de postes et appelle le moteur pour chaque couple chantier/jour. Un candidat proposé dans un groupe peut être proposé de nouveau dans le suivant. Le contrôle écarte explicitement matériel, logement et prix de cette passe. À l’intérieur d’une demande, le moteur sait déjà éviter certains doublons. [S21][S21] [S22][S22]

**B · Un stock de journées libres ne garantit pas une équipe simultanée.** Le scénario *Neue Baustelle* prend le minimum entre le nombre de postes demandés et les journées libres des personnes présentes au plan de la semaine. C’est une première estimation. Quatre journées libres du même agent ne couvrent pas quatre agents requis au même instant. Le pré-plan de quatre semaines signale aussi ses limites de qualification, formation, absence et repos. [S19][S19] [S20][S20]

**C · L’hébergement possède plusieurs niveaux de preuve.** La ligne de faisabilité peut retenir une réservation du chantier dont les dates chevauchent la demande. Le module de logement sait déjà examiner des occupations par nuit. La V2 doit rapprocher ces deux lectures avec le besoin réel, le nombre de lits et les occupants autorisés. [S23][S23] [S25][S25]

**D · Le score d’une action n’est pas un gain mesuré.** La pondération des actions tient compte des écarts des maillons aidés, double le poids du goulot et retire une pénalité pour les charges. Elle sert à choisir des pistes. Pour annoncer « 8 h récupérables », la V2 doit recalculer la situation avant/après sur les mêmes engagements, avec les autres causes actives. [S15][S15]

**E · Le début d’une action et son résultat demandent deux preuves.** Dans la boucle étudiée, *Hebel starten* mémorise le démarrage sur le poste et ouvre l’écran d’action. Une diminution de l’écart peut conduire à *wirkt*. En parallèle, la statistique dispose déjà d’un registre persistant qui suit une décision économique jusqu’à sa mesure. La V2 doit relier ces deux parcours avec les accusés d’exécution des métiers. [S13][S13] [S14][S14] [S43][S43] [S51][S51]

<a id="six-essais"></a>

### 3.3 Les six essais à conserver dans la recette

**Essais · Données fictives en mémoire.** Les résultats décrivent des calculs isolés, sans enregistrement de scénario dans Josan. Les fonctions centrales de faisabilité du 15 décembre ont été exercées avec certaines dépendances secondaires de novembre. Pour le nouveau chantier, les lignes de planning ont été fournies directement au calcul. Il faut rejouer les parcours complets sur la version candidate, avec les clés pertinentes actives puis inactives. Ces observations ne démontrent aucun incident d’exploitation.

| N° | Entrée et résultat témoin | Mécanisme à corriger | Verdict à exiger de la V2 |
|---|---|---|---|
| 1 | Deux SI de 22 h à 6 h sur A et B, un seul agent. Deux postes ouverts jugés faisables, puis une lacune si les postes sont réunis sur un site. La prévision trouve un manque de 1 dans les deux cas. | Chaque groupe repart avec ses candidats. En remplaçant un besoin SI par SA avec un seul agent doublement qualifié, même la prévision par fonction peut donner zéro manque. [S21][S21] [S22][S22] [N03][N03] | Au plus 1 poste couvert sur 2 dans chaque cas. Pour 3 postes dans un bloc et 1 candidat, annoncer 2 postes manquants dans 1 bloc en défaut. |
| 2 | Deux SI ensemble pendant 8 h. L’un libre lundi, l’autre mardi, puis les deux lundi. Les deux simulations donnent 2 postes théoriquement couvrables, 16 h demandées, reste nul. | La capacité libre des personnes figurant au plan est cumulée du lundi au vendredi. Les heures planifiées et confirmées restent inchangées. [S19][S19] [N13][N13] | Premier cas, aucun jour commun. Témoin, lundi possible sous réserve du reste des contrôles. Les 16 h simulées restent isolées du plan réel. |
| 3 | Cinq nuits demandées. Une réservation couvrant une seule nuit suffit pour « Unterkunft gebucht ». | Le choix d’une réservation qui chevauche le séjour laisse les autres nuits sans vérification individuelle. [S23][S23] [S25][S25] | 1 sur 5 pour un occupant et 4 à traiter. Pour 4 occupants et une seule nuitée-personne prouvée, 19 restent à traiter sur 20. |
| 4 | Même vacation de 8 h, logement et matériel absents. La carte remonte 16 h. Deux remontées du seul logement donnent 8 h. | Les doublons sont traités à l’intérieur de chaque cause. Les totaux par cause peuvent se recouvrir. [S05][S05] [S09][S09] | 8 h distinctes, 2 blocages, 8 h pour chacun des métiers. Un blocage levé laisse les 8 h exposées. |
| 5 | Sur six semaines fictives, une mesure manque au début d’une série et à la fin de l’autre. Le calcul Q6 donne +1. | Les valeurs absentes sont écartées indépendamment. Les positions des éléments ne garantissent plus une date commune. [N08][N08] [N09][N09] [N10][N10] | −1 sur les 4 paires des semaines 2 à 5. Retirer la suggestion positive. Détail et limites de l’échantillon au [chapitre 15](#chap-15). |
| 6 | Stock de 2 radios opérationnelles. La saisie `Funkgerät: 2, Funkgerät: 2` fournit deux lignes, chacune jugée couverte pour la même nuit. | Chaque ligne peut consulter le même stock. La lecture de la demande et le calcul ont été exercés ensemble. [N06][N06] [N07][N07] | Demande cumulée de 4, disponible 2, manque 2. Signaler le doublon possible et demander de confirmer l’intention. |

### 3.4 Deux essais historiques à rejouer

Le banc fictif du 27 novembre avec [_musterstadt-welt.js][S24] signalait aussi un contrôle de repos différent à la frontière dimanche–lundi et une estimation limitée à 62 nuits pour 90 demandées. À 50 € la nuit, les 28 nuits représentent 1 400 € pour une personne. La fusion récente a modifié la faisabilité. **Ces deux résultats historiques restent à revalider** avant d’en parler comme de défauts actuels. Conserver R04 et R07 et enregistrer les versions exactes des dépendances.

[↑ Sommaire](#sommaire)

<a id="chap-04"></a>

## 04 · Ce qui a été intégré et ce qui reste à vérifier

### 4.1 Évolution entre les deux revues

La référence de conception passe de `9aa6f2ba71`, le 14 décembre à 17 h 22, à `e81c9f001b`, le 15 à 1 h 06, sur `z1/zwilling-fusion-1213`. La [comparaison des deux révisions](https://github.com/Wilyjames/josan-app/compare/9aa6f2ba71ef29b18595263a9db39b00d93f7e64...e81c9f001b1339f1b544ffa31f87532f0f8b66fb) compte 119 commits supplémentaires. Ce nombre inclut les intégrations et ne mesure aucune couverture fonctionnelle.

Les seize fichiers T01 à T16 cités hier sur des branches parallèles sont présents dans la fusion examinée. Les liens du [registre](#chap-20) visent désormais leur contenu intégré. Parmi les sources S02 à S60 déjà citées, les contenus modifiés entre les deux références concernent la boucle personnelle S10 et la faisabilité S22–S23, ces deux dernières références visant le même fichier. D’autres fichiers et raccordements ont été ajoutés autour de ces fonctions.

| Domaine | Point d’appui dans la fusion | Travail V2 qui reste utile |
|---|---|---|
| Coordination et *Netz* | Clé principale, traitements automatiques du réseau, niveaux par domaine et raccord avec la vue personnelle. [T01][T01] | Reprendre le lecteur commun. Toute nouvelle opération transversale doit interroger le droit effectif du geste. |
| Planning | Le suivi sait relancer. Le passage automatique de l’échange reste désactivé dans le chemin examiné, même si l’accord est acquis. [T02][T02] [S58][S58] [N19][N19] | Distinguer accord, inscription effective au plan, confirmation au salarié et résultat. |
| Ressources | Calcul de gestes automatiques, clé de requête déterministe et raccordement d’équipements au réseau. [T03][T03] [S59][S59] | Réutiliser la protection contre les appels répétés. Réserver les unités et intervalles dans le scénario global. |
| Argent hors paie | La correction dédiée impose une validation humaine pour transmettre les justificatifs carburant à Lexoffice. [T04][T04] [N20][N20] | Retirer toute promesse d’envoi de ces pièces après 72 h. Le coût simulé n’autorise aucun transfert. |
| Administration et conformité | Alertes à la direction et contrôles administratifs sous clés. [T05][T05] | Relier la conséquence opérationnelle à la vacation et au propriétaire du dossier. Les données privées restent dans leur métier. |
| LN et leviers | Accès à la vue métier depuis le levier du profil et tri par impact pour la Disposition. [T06][T06] [T13][T13] | Transporter l’objet, sa version, le cas, l’échéance et le retour attendu. La validation LN conserve son parcours propre. |
| Terrain | Les migrations intégrées couvrent notamment les demandes en retard et la reprise de signalements terrain restés non lus. [T15][T15] [T16][T16] | Rattacher les rappels au même incident, vérifier le destinataire et contrôler l’issue après transfert. |
| Communication | Transfert de responsabilité, suppléance, rappels et coordination sous clé. [T07][T07] | Une relance attend un résultat précis. La réponse métier doit pouvoir annuler les rappels devenus inutiles. |

### 4.2 Parcours à conserver et à prolonger

| Évolution documentée | Réutilisation proposée |
|---|---|
| Compléments masqués par la bande premium [T08][T08] | Partir des contrôles déjà intégrés dans la bande et vérifier leur visibilité sur chaque largeur. |
| Avertissement de logement au geste *Plan senden*, avec envoi encore possible dans le parcours documenté [T09][T09] | Conserver l’avertissement. Afficher les lits prouvés et les nuits manquantes. Réserver le statut « prêt » aux besoins obligatoires vérifiés. |
| Règle *Zeitbefund offen* dans la boucle LN, avant envoi [T10][T10] | Ouvrir la vacation et le constat en attente, puis revenir à la pièce concernée une fois la validation reçue. |
| Chaîne et éléments de détail dans le *Leitstand* [T11][T11] | Conserver l’origine du diagnostic quand l’utilisateur ouvre puis referme un maillon. |
| Surveillance des positions LV et des obligations [T12][T12] | Rapprocher les alertes d’une même cause et en mesurer la portée sur les engagements. |
| Effets du planning avant sauvegarde, en complément du bandeau après écriture [T14][T14] | Calculer sur toute la sélection et relire les données à l’application. Conserver le chemin de sauvegarde existant. |
| Accès du salarié à *Mein digitaler Zwilling*, objectifs du profil et suppléances [N24][N24] [N14][N14] [N29][N29] | Séparer absence de tâche, objectif non mesuré, mission personnelle et cas commun. Un détail reste limité aux droits du lecteur. |
| Décisions et processus réunis, cinq réglages du réseau dans le cockpit, tendance et détails du *Leitstand* [N25][N25] [N26][N26] [N27][N27] | Adopter un dossier commun par décision, conserver les accès directs et éviter une nouvelle page de réglages. |
| Dépôts de documents reliés à l’état partagé sous clés dépendantes [N28][N28] [S03][S03] | Rattacher la pièce au bon engagement. Distinguer pièce reçue, association confirmée, contrôle et acceptation. |

### 4.3 Ce que le correctif de couverture résout déjà

**Clé `hotfix:abdeckung_1214`.** Le correctif documenté reconnaît, pour la fonction concernée, une preuve valable et vérifiée au dossier. Lorsque la lecture ou la vérification reste ouverte, le candidat peut être classé incertain. Une pièce expirée sans preuve valable de remplacement demeure un motif d’exclusion. Le même principe concerne la prévision et la faisabilité. [N23][N23]

La V2 conserve ces trois états. Elle explique combien de postes seraient pourvus si les incertitudes se levaient. Elle vérifie ensuite l’unicité des affectations entre fonctions. Un dossier reconnu par le correctif peut rendre un agent admissible sur deux postes concurrents. Sa disponibilité physique reste unique. Rejouer les deux valeurs de la clé avec des dossiers complets, incomplets et expirés.

### 4.4 Évolution parallèle et registre de livraison

La révision distincte `ce5534b662` de `dok/hf-tuiles-1215`, à 1 h 40, travaille notamment l’ouverture des tuiles du cockpit, du réseau et de la vue personnelle. [N31][N31] Vérifier la révision retenue et ses options avant de spécifier une nouvelle navigation. La présence d’une tuile cliquable ne garantit pas la transmission du dossier, de la période et du retour à la liste. Ces trois points restent à tester.

Pour chaque fonction, tenir une ligne comprenant la révision source, le module et l’écran, la clé principale, les clés dépendantes, le profil autorisé, la migration éventuelle, le cas de recette, la preuve en environnement de test, la preuve d’activation et le retour possible.

Employer les états **documenté → codé → intégré → testé → activé → observé en usage**. Une fonction peut être activée uniquement pour certains profils. En cas d’écart, conserver le dernier état démontré. Un silence du service n’autorise pas à compléter l’état par supposition.

Avant chaque lot V2, le responsable vérifie les changements fusionnés depuis cette photographie. Il conserve les nouveaux comportements métier validés, retire les tâches devenues redondantes et rejoue les contre-exemples sur la version réellement destinée à être livrée.

[↑ Sommaire](#sommaire)

<a id="chap-05"></a>

## 05 · Les objets et leurs dépendances

**Cible V2 · Modèle fonctionnel commun.** Les modules restent responsables de leurs propres données. Le jumeau compose une représentation datée de leurs relations. Une base de données spécialisée en graphes n’est pas nécessaire pour commencer.

### 5.1 Les niveaux du modèle

| Objet | Identité et faits à conserver | Relations qui font varier la décision |
|---|---|---|
| Entreprise | Périmètre, objectifs, calendrier, règles d’arbitrage | Agrège les engagements et les ressources partagées. |
| Projet, lot et position LV | Identifiants métier, quantité, unité, validité, version, avenants | Détermine le rattachement et la quantité autorisée. Un lot ambigu reste à rapprocher. |
| Chantier | Identifiant stable, lieu connu, horaires d’accès, dépendances | Fixe les besoins locaux et la possibilité physique des trajets. |
| Engagement | Source de la demande, priorité, période, quantité ferme, état commercial | Distingue l’existant à protéger du travail supplémentaire à étudier. |
| Vacation et poste | Identifiant de vacation, début, fin, rôle, multiplicité, pause et version du besoin | Définit la simultanéité, les fonctions indispensables et la prestation indivisible ou fractionnable. |
| Personne | Identifiant interne, aptitudes valables à la date, plages disponibles et confirmations | Contraint l’affectation. Le motif d’absence reste dans le module autorisé. |
| Fonction de bureau | Profil, titulaires valides, délégation datée, droits, capacité et file du jour | Détermine qui peut réellement traiter une exception avant son échéance. |
| Véhicule et trajet | Véhicule, disponibilité, places utiles, conducteur admissible, départ et arrivée | Un véhicule ne peut assurer deux trajets incompatibles. Les passagers partagent sa dépendance. |
| Hébergement | Établissement, unité de capacité, calendrier d’occupation, réservation et statut | Chaque nuit requise doit disposer d’une preuve d’occupation possible. |
| Matériel | Article, quantité ou numéro de série, site, état, réservation, retour attendu | Un équipement retourné peut nécessiter un contrôle ou un transport avant réemploi. |
| Document ou obligation | Type, objet, émetteur habilité, période de validité, contrôle et preuve | L’expiration peut rendre une vacation future conditionnelle avant même le jour de l’expiration. |
| Exécution et LN | Identités métier, mesures, version du document, signatures, acceptations et rejets | Permet de suivre le passage d’une prestation prévue à sa preuve et à sa validation. |
| Pièce économique | Référence, période, montant autorisé, état, imputation et éventuelle annulation | Distingue la quantité réalisée, la facture et le règlement effectivement reçu. |
| Événement, scénario et décision | Origine, horodatage, objets concernés, variantes, autorisations, opérations et résultats | Explique pourquoi l’entreprise est passée d’un état au suivant. |

### 5.2 Le schéma à afficher quand un utilisateur demande « Pourquoi ? »

```text
Contrat et lot ── besoin daté ── engagement sur un chantier
                                      │
                  ┌───────────────────┴────────────────────┐
            Vacation du soir                       Vacation suivante
                  │                                         │
         Équipe indispensable                       Réserve partagée
         ├─ Fonctions et confirmations                      │
         ├─ Accès et obligations                            │
         ├─ Conducteur, véhicule et places ──────────────────┘
         ├─ Matériel disponible à temps
         └─ Lit requis après la mission
                  │
        Exécution constatée ── LN ── validation ── quantité au bilan
                                 └── facture reliée ── encaissement
```

Un clic sur le véhicule affiche tous les trajets qui en dépendent. Un clic sur la vacation donne la liste des conditions vérifiées, ouvertes et inconnues. L’utilisateur peut remonter jusqu’à la source de chaque conclusion. Le point de départ du parcours demeure sélectionné au retour.

### 5.3 Relations et durée de validité

Chaque relation porte un début, une fin éventuelle, la source qui fait foi, sa version, le moment de sa lecture, son état de vérification et le niveau de visibilité. Une relation peut être obligatoire, alternative, facultative ou provisoire.

- **Toutes les conditions nécessaires.** Une équipe exige une personne habilitée pour chaque rôle obligatoire et une solution d’arrivée sur site.
- **Au moins une alternative.** Un logement confirmé ou un trajet admissible peut répondre au besoin, si les règles métier le permettent.
- **Quantité minimale.** Trois places passagers et un conducteur exigent quatre places utilisables au total.
- **Condition temporelle.** Un véhicule libre à 21 h 30 n’est utile pour 22 h que si préparation et trajet tiennent dans l’intervalle.
- **Dépendance secondaire.** Le renfort débloque la première mission mais peut priver la suivante d’une personne reposée.

Une cause peut toucher cent objets. Un objet peut subir cinq causes. La propagation marque les objets déjà visités pour empêcher les boucles et conserve chaque chemin utile à l’explication.

### 5.4 Identité et continuité

L’app dispose déjà de clés de projet, de vacation et de rattachements par semaine, bloc et jour. Le projet peut proposer plusieurs lots candidats. Les documents et les encaissements ont leur propre granularité. [S38][S38] [S39][S39] [S42][S42]

La V2 conserve les identifiants natifs et leur correspondance dans le temps. Un déplacement de bloc, une duplication ou une correction ne doivent pas faire disparaître l’historique. Une copie reçoit une identité distincte et une référence à son origine. Un homonyme ou une adresse proche ne suffisent jamais à fusionner deux objets.

Si le rapprochement est ambigu, la fiche indique les candidats autorisés, la pièce manquante et la fonction chargée de lever le doute. Les quantités concernées demeurent dans une catégorie « non attribué » jusqu’à résolution.

### 5.5 Trois états de travail

| État | Qui peut le voir | Ce qui peut changer |
|---|---|---|
| Réel constaté | Lecteurs autorisés du métier | Faits reçus par les voies habituelles, avec origine et date. |
| Hypothèse sur copie | Auteur et personnes autorisées à examiner l’exercice | Variables temporaires et résultat. Aucun envoi, réservation réelle, démarrage de processus ou écriture de planning. |
| Décision à appliquer | Responsables habilités pour chaque opération | Plan d’action validé, encore soumis à relecture, aux droits et à la disponibilité réelle. |

Un brouillon enregistré conserve ses hypothèses. Une publication différée doit porter un libellé spécifique. Le simple fait de retenir des notifications ne garantit pas l’isolation du plan. Toute vue affiche en permanence son état de travail.

[↑ Sommaire](#sommaire)

<a id="chap-06"></a>

## 06 · La vérité des chiffres

### 6.1 Les sept maillons conservés

| Maillon | Question opérationnelle | Source à rapprocher | Règle de lecture proposée |
|---|---|---|---|
| 1 · *Beauftragt* | Qu’a demandé le client pour cette période ? | Commande, projet, *Projektierung*, appels LV et besoins datés | Distinguer quantité ferme, estimation répartie et volume déduit du planning. |
| 2 · *Geplant* | Le besoin est-il affecté ? | *Wochenplan*, rôles et postes | Afficher séparément postes ouverts, postes affectés et équipes complètes. |
| 3 · *Bestätigt* | Qui a effectivement confirmé ? | Réponse valide sur la version du planning concernée | Une réponse antérieure à un changement substantiel doit être réévaluée selon la règle métier. |
| 4 · *Durchgeführt* | Quelle prestation a eu lieu ? | Constat d’exécution, présence, heures déclarées et pièces concordantes | Distinguer fait établi, non-exécution, attente de constat et contradiction. |
| 5 · *Nachgewiesen* | Quelle prestation possède une preuve recevable ? | LN, référence de vacation et état documentaire | Un brouillon ou un document refusé n’a pas la qualité d’une preuve acceptée. |
| 6 · *Freigegeben* | Quel volume autorisé a été validé ? | Statut de validation disponible au profil, sans détail de paie | Le jumeau ne calcule aucun salaire et ne valide aucune paie. |
| 7 · *Bilanz* | Quelle quantité est reconnue dans le suivi du projet ? | Quantités appelées et rattachées aux positions LV [S48][S48] | Conserver en parallèle facturation, encaissement et analyse de rentabilité. |

Pour des unités contractuelles différentes, conserver les unités d’origine. Un forfait, une pièce et une heure ne s’additionnent pas. Une conversion doit être documentée, datée et signalée. La valeur d’un contrat total, sa consommation et la commande d’une semaine ont des sens différents.

### 6.2 Deux axes de qualification

| Nature de la valeur | Exemple | Présentation |
|---|---|---|
| Mesurée | 211,5 h affichées à partir des réponses de confirmation sur le périmètre lu | Valeur, source, date et périmètre |
| Estimée | Exécution probable pendant le retard de remontée des constats | Signe ≈, méthode, intervalle si disponible |
| Prévue | Couverture de la semaine prochaine d’après le plan connu | Horizon, date de calcul et hypothèses |
| Simulée | Couverture si le renfort proposé accepte | Scénario et dépendances à obtenir |
| Inconnue | Aucune source exploitable pour les confirmations | Tiret, motif, responsable et prochaine vérification |

Le second axe décrit la qualité de lecture. Une donnée peut être fraîche, vieillissante, périmée, contradictoire ou inaccessible avec les droits du lecteur. Une mesure ancienne reste un fait historique. Elle ne justifie pas automatiquement une décision actuelle.

### 6.3 Trois calculs qui changent les priorités

**Exposition unique.** Décomposer une vacation en unités comparables, par poste et intervalle, selon l’unité de prestation. Regrouper les unités touchées par au moins un obstacle et additionner chacune une seule fois. Une mesure d’équipe peut étendre l’exposition à toute l’équipe si le service est indivisible. Le libellé précise le niveau retenu.

**Gain marginal.** Recalculer les heures réalisables sur le même ensemble d’engagements, une fois avec l’action et une fois sans. La différence donne le gain net simulé. Inclure les pertes déplacées vers les autres sites, les réserves consommées et les effets sur le lendemain.

**Gain combiné.** Rejouer ensemble les actions qui se complètent. Une équipe de 16 h exige un lit et du matériel. Quand les deux manquent, obtenir le seul lit débloque 0 h, obtenir le seul matériel débloque 0 h, obtenir les deux débloque 16 h. L’interface recommande la combinaison et indique la dernière condition à lever.

| Action sur le même périmètre fictif | Heures prêtes avant | Heures prêtes après | Gain net |
|---|---:|---:|---:|
| Obtenir un lit seul | 0 | 0 | 0 h |
| Acheminer le matériel seul | 0 | 0 | 0 h |
| Obtenir les deux | 0 | 16 | +16 h |
| Déplacer le matériel du site voisin et y bloquer 12 h | 12 | 16 | +4 h sur les deux sites |

La dernière ligne élargit le périmètre aux deux sites. Le lit est déjà disponible sur le premier site. Le transfert débloque 16 h sur ce site et en empêche 12 sur le second. Si les 12 h protégées sont fermes, la variante est écartée même si son solde arithmétique est positif.

### 6.4 Tableau de bord et dénominateurs

| Indicateur | Définition V2 | Limite à montrer |
|---|---|---|
| Couverture du besoin | Heures affectées admissibles ÷ heures fermes demandées | Sans source indépendante de la demande, afficher « base planning » et la couverture manquante. |
| Confirmation du plan | Heures confirmées ÷ heures planifiées du même ensemble | Publier aussi la confirmation des seules vacations dont l’échéance est passée. |
| Préparation opérationnelle | Heures des services dont toutes les conditions obligatoires sont vérifiées ÷ heures exigibles | Ventiler les équipes partielles et les sources inconnues. |
| Preuve dans le délai | Heures réalisées avec preuve acceptée à temps ÷ heures réalisées dont la preuve est exigible | Ne pas inclure les pièces qui ne sont pas encore dues. |
| Perte établie | Unités de prestation dont l’impossibilité ou le défaut définitif est constaté | Une absence de saisie ou un retard ne suffit pas. Conserver les corrections. |
| Réserve mobilisable | Ressources admissibles restantes pour une fonction, une zone et une plage | Une personne polyvalente peut apparaître dans plusieurs recherches, mais une seule fois dans un scénario simultané. |
| Couverture documentaire | Unités dont le statut est déterminable ÷ unités du périmètre | Présenter cette part avec les autres pourcentages. |
| Coût supplémentaire | Différence des postes de coûts pertinents entre deux variantes sur le même périmètre | Indiquer les montants manquants, estimés, engagés et constatés. Un total partiel est explicitement partiel. |

Lorsque le dénominateur est nul, afficher « sans objet » si l’absence de besoin a été établie. Si la source ne répond pas, afficher « inconnu ». Une nouvelle commande modifie la base de calcul. Conserver les deux populations pour ne pas présenter une simple baisse de volume comme une amélioration.

### 6.5 L’échéance change le sens de la couleur

Une preuve attendue demain est « en attente ». Une preuve due hier et toujours absente est « en retard ». Une preuve refusée demande une correction. Une étape inobservable est « à vérifier ». Le rouge signale une obligation menacée ou une échéance réellement dépassée, avec une date et un responsable.

Le goulot hebdomadaire actuel mesure le plus grand écart à l’objectif parmi les étapes mesurées. Cette lecture reste utile. Une urgence qui deviendra irréversible dans dix minutes peut cependant passer avant un écart hebdomadaire plus grand. L’écran doit expliquer la règle qui a déterminé cet ordre.

### 6.6 Rapprocher deux indicateurs en trois gestes

1. **Afficher la base.** La fenêtre de la chaîne, celle des conditions et celle des prévisions sont explicites, dates incluses. Les composants peuvent partir du jour courant ou du lendemain selon la vue et le calcul. Montrer les dates résolues dans le fuseau de Josan. [S08][S08] [N12][N12]
2. **Choisir « Même périmètre ».** Recalculer sur les dates communes, le même ensemble de sites, les mêmes états d’annulation, la même version du plan et le dernier maillon mesurable commun. Si la comparaison change la question, garder les deux chiffres de départ et donner un intitulé précis au troisième. Si une source est absente, indiquer ce qui manque.
3. **Expliquer le reliquat.** Ouvrir les vacations propres à une vue, communes aux deux et non rapprochables. Distinguer corrections tardives, fenêtres différentes, états exclus, arrondis et cas sans identité. Ne jamais forcer la somme par ajustement arbitraire.

**Exemple fictif.** Sur 100 h de plan, 80 h ont une mesure d’exécution exploitable et 72 h sont attestées. Afficher « 72 h attestées sur 80 h mesurables, soit 90 %. Mesure disponible pour 80 % du plan. 20 h restent sans mesure. » La part prouvée du plan entier vaut 72 %. Pour les 8 h mesurables restantes, préciser l’état du rapprochement avant de parler de perte.

<a id="heures-distinctes"></a>

### 6.7 Calculer les heures distinctes sans effacer le travail de chaque service

**Unité.** Rattacher chaque signal à un poste daté de l’engagement et à l’intervalle réellement menacé. Utiliser une identité stable à travers les remplacements. Si l’équipe est indivisible, propager d’abord le blocage aux postes obligatoires de l’équipe pour leur période d’indisponibilité. Conserver à part l’impact direct et l’impact étendu. Les heures de deux personnes distinctes restent deux contributions, même si leurs horaires coïncident.

**Calcul.** Par poste, découper aux débuts et fins des blocages. Sur chaque segment, attacher la liste des causes actives et additionner sa durée une fois dans l’exposition commune. Pour chaque service, refaire l’union des segments liés à ses causes. Les alertes sans poste certain restent en attente de rapprochement avec leur nombre et leur estimation séparée. Un plafond global n’identifie aucune intersection.

| Cas fictif sur un poste de 8 h fractionnable | Logement | Matériel | Heures distinctes | Gain en levant seulement le logement |
|---|---:|---:|---:|---:|
| Deux signalements de logement sur les mêmes 8 h | 8 h | 0 h | 8 h | 8 h si tout le reste est prêt |
| Deux causes couvrent chacune la totalité du poste | 8 h | 8 h | 8 h | 0 h |
| Logement de 22 h à 2 h, matériel de 0 h à 6 h | 4 h | 6 h | 8 h | 2 h |

L’exemple partiel a une intersection de 2 h. Le besoin commun vaut 4 + 6 − 2 = 8 h. Si le service exige la totalité de la vacation, la levée du seul logement rapporte 0 h de **service prêt**. Le calcul du gain doit donc rejouer les contraintes, y compris les ressources retirées à un autre site.

**Affichage proposé.** « 8 h menacées · 2 causes · 0 h rétablie par une seule intervention · 8 h si les deux sont levées ». Au clic, les deux responsables voient les mêmes identifiants de vacation. Les 107 h et les 176,5 h vues en ligne restent des agrégats distincts tant que ce détail n’est pas rapproché.

[↑ Sommaire](#sommaire)

<a id="chap-07"></a>

## 07 · Le moteur de faisabilité globale

### 7.1 Le calcul attendu

Une demande au moteur comporte des engagements protégés, des besoins nouveaux, une période, un état de référence, un jeu de contraintes et un objectif. Elle produit un ou plusieurs plans réalisables, un constat d’incompatibilité expliqué ou une réponse incomplète. Chaque résultat mentionne son domaine de validité.

Le contrôle par chantier garde sa place comme vérification rapide. Une indication « mobilisable localement » reste distincte d’une affectation compatible avec l’ensemble de la semaine.

### 7.2 Construction d’une solution

1. **Figer l’état de départ.** Capturer les versions du plan, des absences admissibles, des qualifications, des besoins, des véhicules, du matériel, des réservations et des règles applicables.
2. **Étendre la fenêtre.** Lire les vacations voisines avant et après la période pour vérifier les enchaînements, les trajets et les restitutions. Une nuit qui traverse un lundi reste une seule mission.
3. **Développer les besoins.** Transformer chaque besoin daté en postes, capacités et dépendances. Identifier les rôles obligatoires, les alternatives et les possibilités de fractionnement explicitement admises.
4. **Protéger l’existant.** Bloquer les affectations fermes non modifiables. En cas d’indisponibilité avérée, préserver l’obligation de service et rouvrir uniquement la ressource concernée.
5. **Écarter les candidats incompatibles.** Appeler les règles des métiers avec date, lieu, fonction et dossier. Conserver une catégorie distincte « à confirmer » pour les informations manquantes.
6. **Traiter les ressources les plus rares.** Commencer par les postes qui ont le moins d’alternatives. Tester les ressources partagées sur toutes les demandes. Autoriser le moteur à revenir sur un choix temporaire qui empêche une meilleure solution globale.
7. **Calculer les effets associés.** Recomposer les trajets, vérifier les places, les nuits, les équipements, les quantités LV et la disponibilité des responsables.
8. **Comparer les solutions.** Éliminer les violations fermes. Pour chaque plan conservé, calculer couverture, coûts connus, réserve, temps restant, changements et dépendances en attente.
9. **Produire une explication.** Présenter les ressources disputées, le plus petit changement connu permettant de résoudre le conflit et les conditions dont une autre vérification reste nécessaire.

### 7.3 Contraintes et préférences

| Domaine | Contrôles bloquants selon la règle métier applicable | Préférences à optimiser si plusieurs choix restent |
|---|---|---|
| Personnel | Identité, aptitude valide, indisponibilité, chevauchement, obligations et enchaînement admissible | Continuité de l’équipe, stabilité, équilibre de charge et réserve de compétences rares |
| Trajet | Temps de transfert suffisant, conducteur et places, départ possible | Moins de kilomètres, moins de détours et de changements |
| Véhicule | Disponibilité sur l’intervalle complet, état autorisé, capacité | Retour pratique, faible immobilisation et véhicule de secours libre |
| Logement | Lits réellement disponibles à chaque nuit requise, réservation valable et compatible | Moins de nuits vides, bonne proximité et coût pertinent |
| Matériel | Stock disponible, état, localisation, préparation, livraison et restitution | Moins de transferts et préservation de la réserve |
| Projet | Affectation au bon lot, quantité autorisée, validité et conditions confirmées | Utilisation régulière des quantités, limitation des corrections |
| Bureau | Titulaire ou suppléant autorisé, droit en vigueur et disponibilité avant le délai | Répartir la file, éviter les transferts inutiles |

Aucune préférence ne lève une contrainte obligatoire. Les limites de temps et de repos proviennent des règles métier en vigueur et de leur configuration. Ce document ne fixe aucun seuil juridique. Une donnée obligatoire absente empêche le verdict « prêt » même si le scénario exploratoire demeure calculable.

### 7.4 Comment éviter les faux résultats favorables

- Représenter les intervalles par un début inclus et une fin exclue. Deux intervalles contigus exigent encore les vérifications de préparation, de trajet et de repos.
- Identifier séparément la disponibilité d’un conducteur et celle du véhicule. Si un conducteur manque, recalculer tous les passagers.
- Distinguer une unité physique et un stock fongible. Pour une quantité, suivre les entrées, sorties et indisponibilités par site au cours du temps.
- Vérifier le nombre de **nuitées-personnes** par nuit civile locale. La règle de besoin vient du métier. Un séjour pouvant couvrir une seule nuit ne valide pas toute la période.
- Ne pas considérer une personne sans réponse comme disponible avec certitude. Afficher l’effet de son acceptation et celui de son refus.
- Recalculer les engagements déjà servis après l’ajout d’un chantier. Un déplacement favorable au nouveau client peut rendre impossible une promesse antérieure.

### 7.5 Degré de certitude du moteur

| Résultat | Ce que le produit peut dire |
|---|---|
| Prêt sur le périmètre contrôlé | « Une solution commune est vérifiée. Les confirmations obligatoires sont présentes. Voici les versions lues et la prochaine échéance de vérification. » |
| Solution conditionnelle | « Possible si le renfort et le véhicule sont confirmés avant les dates indiquées. » Les hypothèses ne consomment aucune ressource réelle. |
| Incompatibilité démontrée | « Deux postes simultanés exigent deux ressources distinctes. Une seule est admissible. » |
| Recherche interrompue | « Meilleure variante trouvée dans le temps imparti. D’autres options peuvent exister. » |
| Sources insuffisantes | « Il manque le planning voisin ou la disponibilité des véhicules. Aucun verdict complet. » |

Le qualificatif « optimal » exige une preuve d’optimalité selon un objectif explicite. Pour un premier lot, un calcul déterministe et vérifiable sur un petit groupe de chantiers suffit. Le choix éventuel d’un solveur spécialisé dépendra des temps de calcul, de la taille des cas et des résultats de recette.

<a id="agents"></a>

### 7.6 Comment prouver qu’une équipe existe vraiment

**Entrée par poste.** Chaque besoin contient une identité, la fonction, le site, la plage horaire, la taille et la composition minimale de l’équipe, les créneaux alternatifs admis et sa priorité contractuelle. Une ligne « 3 SI » donne trois postes à pourvoir. Le contrôle réunit les autres missions qui peuvent mobiliser au moins une des mêmes ressources, y compris en dehors du filtre visuel. Si les droits du lecteur sont restreints, renvoyer uniquement le conflit autorisé.

**Une identité traverse les fonctions.** Pour une plage donnée, chaque poste consomme au plus un agent et chaque agent ne remplit qu’un poste incompatible avec les autres. Rechercher une affectation sur toutes les fonctions réunies. Tenir compte des intervalles de préparation et de transfert. Vérifier la validité des pièces pour toute la période où elles sont requises. Conserver les candidats incertains pour une seconde simulation explicitement conditionnelle.

| Besoin simultané | Candidats admissibles | Premier choix local possible | Solution commune |
|---|---|---|---|
| A · SI | X et Y | X | Y |
| B · SA | X uniquement | Aucun après le choix sur A | X |

Une simple première affectation peut déclarer une pénurie évitable. Accepter le retour sur un choix temporaire permet de couvrir les deux postes. Si Y disparaît, le groupe de deux postes ne dispose plus que d’une personne distincte. La preuve du manque est lisible. Pour des plages et contraintes plus complexes, conserver la meilleure solution vérifiée, une borne sur le manque si elle est établie et la raison de l’arrêt. L’échec d’une tentative ne démontre aucune impossibilité.

**Sortie de chaque contrôle.** Présenter les besoins totaux, les postes déjà tenus, les postes encore ouverts, ceux qui disposent d’une affectation commune admissible, les confirmations manquantes, les postes sans solution et les blocs touchés. Une affectation proposée reste ouverte au plan réel. Compter aussi les équipes complètes et les heures de service prêtes. Un poste manquant peut empêcher toute une équipe.

<a id="chantier"></a>

### 7.7 Nouveau chantier et comparaison A/B

- **Date imposée.** Insérer les postes fictifs à cette date, protéger les engagements en cours et recalculer le groupe de ressources concerné. Afficher les heures demandées, affectables ensemble, conditionnelles et effectivement prêtes sur la copie.
- **Date négociable.** Tester séparément chaque départ autorisé, y compris le week-end si le projet le permet. Pour plusieurs journées indissociables, vérifier le séjour entier et la continuité d’équipe requise. Chaque colonne de résultat contient une date de début possible, les équipes, les manques et le changement minimal à négocier.
- **Deux jours-personnes dispersés.** Si X est libre uniquement lundi et Y uniquement mardi, chacun des deux jours offre un poste sur deux. Pour une équipe indivisible, 0 h de service prêt sur les 16 h demandées. Si les deux sont libres lundi, 16 h deviennent possibles sous réserve des moyens et confirmations. Les heures confirmées de production restent inchangées.
- **Variante sans solution.** Proposer une modification précise et chiffrée, telle qu’obtenir un renfort pour lundi ou négocier un autre créneau. Toute division de l’équipe exige une règle du projet qui l’autorise. L’utilisateur voit quelles hypothèses ont été modifiées et les effets sur les contrats protégés.

<a id="ressources"></a>

### 7.8 Logement, matériel et mobilité sur le même calendrier

| Ressource | Calcul sur la copie | Preuve et cas limite |
|---|---|---|
| Hébergement | Générer les couples occupant/nuit requis. Pour chaque nuit locale entre arrivée incluse et départ exclu, affecter au plus un occupant par lit disponible. Déduire occupations existantes, annulations et indisponibilités. | Une arrivée le 15 et un départ le 16 couvrent la nuit du 15 uniquement. Une réservation finissant à l’arrivée ne couvre rien. Une réservation globale sans occupants peut fournir de la capacité à répartir. Elle ne confirme pas à elle seule chaque affectation. |
| Stock interchangeable | Rattacher chaque demande à la référence article, à l’unité, au dépôt et à l’intervalle d’utilisation. Cumuler la demande simultanée, soustraire les autres engagements et unités hors service, tenir compte des livraisons réellement possibles. | Deux lignes de deux radios exigent quatre unités après confirmation du besoin. Si l’utilisateur confirme une erreur de saisie, corriger la demande sur la copie et conserver la justification. Une retransmission technique de la même ligne avec le même identifiant reste unique. |
| Matériel individualisé | Réserver chaque numéro d’inventaire une seule fois depuis la préparation jusqu’au retour et au contrôle. Vérifier le lieu de départ du prochain usage. | Une radio de retour à 6 h sur A n’est utilisable sur B qu’après contrôle et transfert. Un stock global positif n’établit aucune livraison à temps. |
| Mobilité | Former l’équipage autour du conducteur admissible, du véhicule et des sièges, avec départ, trajet, prise de poste et retour. Déduire les places des passagers qui restent à bord. | Une place libre sans trajet possible demeure inutilisable. Une modification de l’équipe invalide la composition précédente et impose une nouvelle vérification. [S26][S26] |

**Éviter le double retrait.** À chaque recalcul, remplacer les consommations provisoires de la variante précédente sur sa copie. Une réservation réelle rapprochée d’une ligne simulée devient sa preuve. Elle ne consomme pas une deuxième fois le lit, la place ou l’article. En cas d’identité ambiguë, demander le rapprochement.

### 7.9 Le justificatif de faisabilité remis à la Disposition

Une ligne par engagement montre les personnes affectables, la validité du contrôle, les ressources et preuves, la réserve après affectation et la première échéance à risque. Le détail d’un conflit présente les besoins concurrents, le nombre de ressources distinctes, les motifs d’exclusion autorisés et une alternative testée. Toute modification d’un élément utilisé rend le justificatif à revoir. Une variante conservée garde son instantané initial pour comparaison. La vérification finale du [chapitre 14](#chap-14) utilise les versions courantes.

[↑ Sommaire](#sommaire)

<a id="chap-08"></a>

## 08 · Le jumeau inversé et la résilience

### 8.1 Partir du résultat recherché

Le simulateur direct répond à « que se passe-t-il si je fais cela ? ». Le jumeau inversé répond à « que faudrait-il faire pour atteindre ce résultat ? ». Les deux utilisent les mêmes règles et le même état de départ.

**Exemple de demande de direction**

> Étudier un chantier supplémentaire sur quatre semaines. Garder les engagements déjà confirmés, assurer les fonctions obligatoires et conserver une solution de repli lors de la nuit la plus tendue. Montrer le coût additionnel connu et les éléments qui empêchent encore de donner une réponse ferme.

| Champ du mandat | Valeur à préciser |
|---|---|
| Objectif | Périmètre du service, volume attendu, date et unité |
| Engagements protégés | Sites, vacations et ressources dont la modification est interdite ou soumise à accord |
| Leviers admis | Réorganisation, renfort externe, modification proposée au client, location, formation future, autre ressource mobilisable |
| Contraintes | Fonctions indispensables, plafonds approuvés, temps de déplacement, capacités, dates limites et droits |
| Robustesse recherchée | Perturbations auxquelles le plan doit résister sans compromettre l’existant |
| Destinataires | Décideur, profils chargés de confirmer les dépendances et personnes autorisées à voir les montants |

Une valeur manquante devient une hypothèse visible ou une question ciblée. La proposition la plus utile peut être la demande d’information qui départagera réellement les solutions.

### 8.2 Ordre recommandé pour l’arbitrage

1. Respecter les exigences obligatoires et les droits en vigueur.
2. Préserver les engagements fermes de l’entreprise.
3. Maximiser le volume du nouveau service réellement tenable.
4. Préserver la réserve définie par la direction et éviter la rupture à la prochaine perturbation.
5. Comparer les coûts supplémentaires connus et les coûts encore incertains.
6. Minimiser les changements tardifs, les kilomètres, les notifications et la charge induite sur les équipes.

Cet ordre est une proposition explicite. Le décideur peut choisir la priorité entre économie et réserve lorsque les obligations restent satisfaites. Le système garde la règle de classement de chaque comparaison.

Présenter une référence « conserver les engagements actuels », une variante économe et une variante résistante à un incident défini. Si deux variantes ont la même couverture, le même coût et les mêmes dépendances, ne pas les présenter comme des alternatives différentes. Lorsque la cible est impossible, afficher le maximum démontré, les contraintes qui l’empêchent et les concessions possibles à soumettre au décideur.

### 8.3 Mesurer la fragilité

| Mesure | Méthode opérationnelle | Décision associée |
|---|---|---|
| Remplaçants indépendants | Retirer le titulaire puis chercher une autre affectation complète, y compris les ressources secondaires | Confirmer une réserve ou préparer une relève |
| Point unique de rupture | Supprimer successivement chaque ressource critique et mesurer les services non tenables | Investir là où une seule ressource conditionne plusieurs engagements |
| Réserve réellement mobilisable | Chercher combien de besoins supplémentaires simultanés peuvent être couverts après réservation de l’existant | Accepter un volume supplémentaire ou en limiter la portée |
| Marge de temps | Dernier instant utile de décision moins heure courante | Lancer une solution de repli avant qu’elle ne disparaisse |
| Capacité de suppléance | Rejouer les tâches dues sans un titulaire, avec droits, délais et capacité du relais | Déléguer, répartir, décaler les activités non urgentes |
| Effet d’une acquisition | Rejouer les mêmes situations avec une unité, un véhicule ou une qualification supplémentaire | Estimer les heures de service rendues possibles et le coût restant à instruire |

Une réserve nominale de deux personnes ne résiste pas nécessairement à deux absences. Les deux personnes peuvent dépendre du même véhicule, du même logement ou d’une même qualification complémentaire. Les scénarios doivent retirer une ressource commune aussi bien que les éléments isolés.

### 8.4 Protéger les options qui vont expirer

Pour chaque condition, repartir de l’heure de début de service et déduire le temps de préparation, le trajet, les validations successives et la marge retenue. Deux activités parallèles suivent la plus longue des deux durées. Une date de fin de devis ou de réservation peut imposer une échéance plus tôt.

Dans un exemple fictif, la prise de poste est prévue à 22 h. Il faut 30 minutes de préparation puis 75 minutes de trajet. La préparation doit commencer au plus tard à 20 h 15 en l’absence d’autre marge. Si le renfort expire à 18 h, la décision sur ce renfort doit intervenir à 18 h au plus tard. La vue distingue la limite de décision du départ physique.

### 8.5 Un niveau stratégique pour la direction

À 30 ou 90 jours, le moteur peut comparer un recrutement, une formation de plusieurs collaborateurs volontaires, une location longue et une réorganisation des sites. Chaque option porte une date de disponibilité réaliste et des hypothèses modifiables. Un recrutement envisagé ne rejoint jamais les effectifs confirmés. Un scénario sur les qualifications mesure un besoin collectif, sans attribuer de note individuelle aux salariés.

[↑ Sommaire](#sommaire)

<a id="chap-09"></a>

## 09 · Une crise complète, du devis au résultat

**Exercice de référence entièrement fictif.** Les prix, durées et ressources ci-dessous sont inventés pour rendre la recette calculable. Les lettres A, B et C désignent des sites fictifs. L’exercice ne décrit aucune équipe réelle.

### 9.1 État de départ

**Exercice fictif.** Lundi 14 décembre 2026 à 16 h à Berlin, deux engagements A et B sont fermes. Un client demande une prestation supplémentaire C. Les trois équipes travaillent simultanément du lundi 14 à 22 h au mardi 15 à 6 h. Chaque poste représente huit heures comptées. Chaque équipe exige deux fonctions distinctes, R et SI, présentes ensemble. Les deux fonctions sont indivisibles pour assurer le service.

| Site | Contrat | R | SI | Véhicule | Autre condition |
|---|---|---|---|---|---|
| A | Ferme, 16 h | R-A maintenu | Titulaire indisponible | V-A disponible | Conditions locales vérifiées |
| B | Ferme, 16 h | R-B maintenu | Titulaire indisponible | V-B en panne | Conditions locales vérifiées |
| C | Proposition, 16 h | R-C disponible sous réserve d’accord | Poste nouveau | Aucun véhicule dédié | Deux lits pour la nuit du 15 au 16 décembre, un seul garanti |

**Ressources candidates**

- S1 peut intervenir sur A ou B, jamais simultanément. S2 est admissible uniquement sur C.
- E-A et E-B sont deux renforts distincts, proposés respectivement sur A pour 320 € et B pour 400 €. Les devis ne garantissent pas la présence tant que la confirmation n’est pas reçue.
- V-R est l’unique véhicule de réserve admissible sur B ou C. V-L est une location possible sur C pour 90 €. Chaque R peut conduire son équipe et chaque véhicule offre une place conducteur et une place passager.
- Le second lit de C peut être obtenu pour 55 €. L’autre lit est garanti. Le séjour du 15 au 16 correspond dans cet exercice à une nuit **après** la mission. Les heures d’arrivée et d’accès au logement doivent être compatibles avec le besoin réel. Aucune nuit supplémentaire n’est déduite automatiquement des horaires du poste.
- Les autres besoins sont supposés satisfaits et leurs coûts restent constants dans cette comparaison simplifiée. Les contrôles de temps et de qualification sont supposés favorables pour les seules affectations citées.

### 9.2 Ce que doit comprendre le moteur

Le besoin ferme vaut 2 sites × 2 postes × 8 h = **32 h**. Avec C, le besoin étudié monte à **48 h**. Sans renfort externe, trois R et deux SI permettent au plus cinq affectations individuelles, soit 40 h de postes. Du seul point de vue du personnel, seules deux équipes peuvent être complètes. S2 est limité à C. Au moins un des engagements fermes A ou B reste donc découvert.

La voiture de réserve et le lit restant constituent d’autres dépendances. Les 40 h individuelles ne représentent ni 40 h de service prêt ni une autorisation d’accepter C. Si le moteur ne montre qu’un poste manquant, il doit également indiquer l’équipe indivisible de 16 h que ce seul manque empêche.

### 9.3 Trois plans à comparer

| Élément | P0 · Maintenir A et B | P1 · Accepter C au moindre coût connu | P2 · Accepter C avec l’autre renfort |
|---|---|---|---|
| Équipe A | R-A + E-A | R-A + E-A | R-A + S1 |
| Équipe B | R-B + S1 | R-B + S1 | R-B + E-B |
| Équipe C | Hors engagement | R-C + S2 | R-C + S2 |
| Véhicules A / B / C | V-A / V-R / — | V-A / V-R / V-L | V-A / V-R / V-L |
| Logement supplémentaire | Aucun | 1 lit | 1 lit |
| Volume potentiel si les dépendances sont confirmées | 32 h | 48 h | 48 h |
| Renfort | 320 € | 320 € | 400 € |
| Location + lit | 0 € | 90 € + 55 € | 90 € + 55 € |
| Total des surcoûts modélisés | **320 €** | **465 €** | **545 €** |
| Écart contre P0 | Référence | +145 € | +225 € |
| Risque principal | E-A doit confirmer | E-A, V-L, lit et équipe C à confirmer | E-B, V-L, lit et équipe C à confirmer |

**Lecture de direction.** P1 réduit de 80 € le coût connu par rapport à P2. Le surcoût attribuable à C dans P1 vaut 145 € par rapport au maintien des engagements. Les 320 € de renfort sont déjà nécessaires pour préserver A et B dans P0. Ils ne doivent pas être imputés une deuxième fois à la décision commerciale sur C.

Aucune conclusion sur la marge de C n’est possible sans produit, coûts complets et règle d’affectation des charges. P2 n’est pas intrinsèquement plus robuste. Sa valeur dépend des délais, des preuves de confirmation et de la disponibilité du renfort alternatif.

### 9.4 Épreuve de résistance

| Perturbation injectée | Réaction attendue |
|---|---|
| E-A se retire, E-B est encore disponible | P0 et P1 deviennent périmés. Protéger A+B coûte désormais 400 € avec S1 sur A et E-B sur B. P2 à 545 € ajoute 145 € à cette nouvelle référence, contre 225 € à l’ancienne. |
| Le véhicule de location disparaît | Les plans P1 et P2 ne sont plus applicables tels quels. V-R reste réservé au service ferme B. Étudier une autre mobilité pour C. |
| Le second lit et un équipement manquent simultanément sur C | Exposition unique de 16 h. Corriger le seul lit ne rend pas l’équipe prête. |
| S1 devient indisponible | Tester les deux renforts ensemble. A+B coûtent alors 720 € de renfort. Avec C, location et lit, le scénario monte à 865 € si les deux renforts sont confirmables. |
| Le véhicule de réserve V-R devient indisponible | B perd sa solution. V-L est indiqué admissible uniquement pour C. Le moteur déclare B non couvert jusqu’à preuve d’une autre solution. |
| Le nouveau chantier est refusé | Abandonner uniquement les dépendances provisoires de C. Préserver le traitement de A et B et signaler toute dépense déjà engagée pour C. |

### 9.5 Chronologie d’une décision

| Heure illustrative | Événement | Ce que le système affiche et conserve |
|---|---|---|
| 16 h 00 | Arrivée des trois perturbations et de la demande commerciale | Un seul dossier pour l’arbitrage, avec quatre événements sources distincts. |
| 16 h 02 | Production des variantes P0, P1 et P2 | P1 est le moins cher parmi les variantes d’acceptation comparées. Aucune réservation réelle. |
| 16 h 12 | La direction retient P1 sous conditions | Le dossier indique le responsable de chaque confirmation, la limite de validité et le repli autorisé. |
| 16 h 20 | La Disposition constate l’accord du renfort E-A | L’obligation de confirmation est satisfaite sur ce poste uniquement. Les autres contrôles restent ouverts. |
| 16 h 25 | La location est obtenue. La réservation du lit échoue. | État partiel visible. Conserver la référence de location, vérifier les frais de sortie et chercher un lit. Le repli vers A+B coûte désormais 320 € plus les frais irrécupérables éventuels. |
| 16 h 40 | Un second lit est proposé à 70 € au lieu de 55 € | P1 passe à 480 €. L’écart de 15 € et le dépassement éventuel du mandat sont présentés avant toute nouvelle action. À devis inchangés, P2 coûterait 560 € si le changement de renfort restait possible sans frais. |
| 17 h 00 | Hypothèse d’accord révisé, confirmations et contrôles tous reçus | L’équipe devient prête. L’exécution de la nuit et la preuve documentaire restent à observer. |
| Mardi après la mission | Deux des trois prestations disposent d’une preuve acceptée | 32 h prouvées sur les 48 h du scénario si les deux équipes ont fourni les huit heures prévues. Les 16 h restantes sont qualifiées selon leur propre statut. |

**Exemple de mandat.** Supposons que la direction ait autorisé au plus 470 € pour P1. La nouvelle offre à 480 € dépasse le mandat de 10 €, tout en augmentant de 15 € le prix du plan initial. La V2 demande un nouvel accord et conserve les étapes déjà réussies. Les 480 € constituent une prévision révisée jusqu’au rapprochement des montants dus.

<a id="cout-repli"></a>

### 9.6 L’écran de décision attendu à 16 h 40

> **A et B restent protégés. Pour C, il faut un lit et un nouvel accord.**  
> P1 révisé · 48 h possibles sous conditions · 480 € de surcoûts modélisés · +160 € par rapport au plan initial sans C.  
> **Déjà obtenu** — renfort E-A et véhicule de location. **À traiter** — confirmer le lit à 70 € et vérifier les autres accords de C.  
> **Repli maintenant** — 320 € pour A+B, auxquels s’ajoutent les frais de sortie de la location encore inconnus.  
> **Commandes** — Vérifier les frais · Demander l’accord · Réexaminer P2 · Préparer le repli.

Si les 90 € sont intégralement dus même en cas d’annulation et qu’aucun autre frais ne change, le repli coûte 410 €. Continuer à 480 € exige alors 70 € de plus à cet instant. Si l’annulation est gratuite, la différence reste de 160 €. Afficher le coût par rapport à la décision initiale **et** le coût évitable à l’heure de la nouvelle décision. Ce second calcul dépend des conditions réelles du contrat de location.

[↑ Sommaire](#sommaire)

<a id="chap-10"></a>

## 10 · Les écrans et les gestes

**Cible V2 · Conserver les portes connues, simplifier la première lecture.** Les intitulés allemands proposés ci-dessous sont des exemples de rédaction pour l’interface. Les explications françaises servent à l’équipe de conception.

### 10.1 Une architecture de navigation

| Entrée actuelle | Rôle premier dans la V2 | Contenu accessible au deuxième niveau |
|---|---|---|
| *Cockpit → Lage* | Comprendre ce qui mérite une décision à l’instant présent | Chaîne des heures, périodes, trajectoire, contrôles et diagnostic |
| *Digitaler Zwilling* | Explorer l’entreprise et préparer une décision | Carte, engagements, dépendances, scénarios, équipes, rapports et processus |
| *Mein digitaler Zwilling* | Comprendre ce qui dépend de moi aujourd’hui | Objectifs, actions, délégations, impacts et suivi des réponses |
| *Zwilling-Steuerung* | Fixer les règles et contrôler l’autonomie | Objectifs, échéances, suppléance, paramètres experts, historique et exercices |

Conserver les adresses existantes, les raccourcis et les accès directs des utilisateurs. Un lien depuis le planning doit rouvrir le dossier avec la date, le chantier et la vacation sélectionnés. Le retour restitue la vue, les filtres et la position de lecture si le dossier reste accessible. Une intention limitée au seul onglet, comme dans le passage commun étudié, ne suffit pas pour garantir cette continuité. [S57][S57]

### 10.2 Maquette du poste de direction

```text
JOSAN   /   Lage                           15.12.2026    État des sources
Périmètre  Entreprise ▾   S51 · lundi 14 clos    Constaté | Prévu | Simulation

CONFIRMATIONS À EXAMINER                                  69 h
211,5 h sur 280,5 h planifiées                            75,4 %
Exécution estimée     Preuves non mesurées    Validation non mesurée
[Voir les vacations]     [Vérifier la cause]      [Comparer les options]

ENGAGEMENTS                     DÉCISION SÉLECTIONNÉE
Liste ou carte                  Site et plage horaire
Prêts / fragiles / bloqués      Rôle en défaut et conditions associées
Sources à vérifier              Temps restant avant la perte d’une option
                                Titulaire et relais
                                [Ouvrir les variantes]

Commande → Plan → Confirmation → Exécution → LN → Validation → Bilan
Historique ────── Aujourd’hui ────── 24 h ────── 7 j ────── 30 j ────── 90 j
```

Le haut de page donne une phrase compréhensible, une valeur, un périmètre et une action. Les détails de diagnostic, de performance ou d’architecture sont repliés sous le chiffre concerné. Sur grand écran, la sélection dans la liste met à jour le volet de décision sans faire perdre la liste initiale. Un compteur par catégorie permet d’ouvrir les autres cas.

<a id="libelles"></a>

#### Libellés proposés pour l’interface allemande

| Où | Message proposé à partir du relevé | Action et résultat au clic |
|---|---|---|
| *Lage* | **69 Std. noch zu klären** · 211,5 von 280,5 Std. bestätigt · 14.12. | *Schichten prüfen* ouvre la liste des écarts et distingue les annulations et les retards de réponse. |
| *Deckung* | **53 Personentage fehlen rechnerisch** · KW 51 · nach Funktion | *Nach Tag aufteilen* montre les pics par fonction et la capacité encore incertaine. |
| *Machbarkeit* | **6 offene Stellen einzeln geprüft** · gemeinsame Besetzung noch offen | *Gemeinsam prüfen* calcule sur copie, ouvre les ressources disputées et montre les équipes complètes. |
| *Bedingungen* | **107 Std. nach Ursache** · Überschneidungen noch offen | *Betroffene Schichten* ouvre la réconciliation. Remplacer la mention des chevauchements par le total distinct dès qu’il est établi. |
| *Mein digitaler Zwilling* | **Heute keine eigenen Schritte oder Aufträge offen** · 356 Punkte in der gemeinsamen Liste | *Wo werde ich gebraucht?* ouvre uniquement les points qui exigent une intervention du profil. Quand la lecture est incomplète, remplacer le premier message par *Eigene Aufgaben noch nicht vollständig geprüft*. |
| *Digitaler Zwilling* | **43 von 176 Berichtstagen erfasst** · 24 % · 133 offen | *Fällige Berichte* filtre les échéances déjà atteintes et indique combien de rapports sont attendus plus tard. |
| *Kraftstoff* | **Gesamtkosten offen** · 7 Beträge fehlen | *Belege prüfen* retourne aux pièces à compléter, selon les droits. |
| *Selbstständigkeit* | **661 Aktionen laut Einstellung automatisch** · 104 bleiben bei dir | *Ausführung ansehen* distingue réglage, accord, geste, réponse et résultat. |

**Parcours de bout en bout.** Un clic sur le manque ouvre la date et les qualifications concernées. La Disposition lance le contrôle commun, déplace un candidat sur la copie et consulte les conséquences sur les autres équipes. La direction retrouve le même dossier avec le surcoût et le dernier délai utile. Après décision, le responsable du geste ouvre la vue métier préfiltrée. Son retour actualise le statut du dossier et ramène la sélection au même endroit.

Si une ressource appartient à un site masqué, l’utilisateur voit uniquement sa disponibilité autorisée. Un lien périmé propose d’ouvrir la version courante avec le résumé des changements. Un refus de droit n’expose aucun libellé privé.

### 10.3 *Digitaler Zwilling* et ses quatre modes

**Entreprise.** Vue par projet et par engagement. Montrer les services à tenir dans les prochaines heures, les points uniques de rupture, les options expirant bientôt et les événements qui ont changé depuis la dernière lecture.

**Carte et dépendances.** La carte utilise les lieux de travail, les points de départ et les trajets planifiés disponibles. Elle ne suppose aucun suivi GPS. Pour un lieu manquant, proposer la liste et indiquer les trajets non calculables. Le graphe s’ouvre sur un objet, ses dépendances proches et la prochaine conséquence. L’utilisateur développe les chemins utiles, filtre par période ou service et peut basculer en liste accessible.

**Scénarios.** Une seule entrée réunit les exercices de bureau, les comparaisons de planning, le nouveau chantier, les perturbations combinées et la recherche par objectif. Le premier choix est la question métier. Les contrôles techniques du simulateur apparaissent ensuite. Le mode « exercice » garde un bandeau permanent *Simulation · keine Änderungen am Einsatzplan*.

**Organisation.** Rapports, calendrier, ordres, rôles, objectifs d’équipe, échéances et apprentissage demeurent accessibles. Les responsables qui ouvrent cet espace tous les jours peuvent conserver leur point d’entrée actuel.

### 10.4 *Mein digitaler Zwilling* pour le bureau

Le premier écran contient le rôle exercé aujourd’hui, les délégations reçues, l’objectif du jour et jusqu’à trois actions prioritaires, comme le prévoit déjà la V1. La liste complète reste consultable. Une alerte obligatoire urgente conserve sa priorité indépendamment de cette limite d’affichage. [S10][S10] [S60][S60]

| Bloc | Exemple de libellé proposé | Comportement |
|---|---|---|
| Responsabilité directe | *Meine Aufgaben heute* | Étapes et ordres attribués, avec échéance et résultat attendu |
| Relais | *Heute in Vertretung* | Mission déléguée, durée, périmètre et voie de restitution |
| Surveillance | *Im Blick behalten* | Sujets visibles sans action personnelle requise |
| Zéro réel | *Keine eigene Aufgabe offen* | Préciser le périmètre et conserver les alertes partagées séparées |
| Lecture incomplète | *Noch nicht vollständig geprüft* | Source indisponible et moyen de réessayer |
| Gain incertain | *16 Std. betroffen, weitere Bedingung offen* | Afficher les heures concernées avant d’annoncer un gain récupérable |

Le bouton principal utilise un verbe métier précis. *Bestätigung nachfassen* ouvre la réponse à relancer. *Bett prüfen* ouvre la nuitée concernée. *Material bereitstellen* ouvre les unités requises. Une navigation vers le module doit conserver le cas d’origine.

### 10.5 Terrain et téléphone

Le collaborateur voit sa prochaine vacation, l’heure et le lieu de départ, le moyen de transport, les éléments qu’il doit apporter, le point de contact et les changements depuis sa dernière confirmation. Les options pertinentes sont confirmer, signaler un empêchement, demander une clarification et consulter le changement.

Une action hors connexion porte l’état « en attente d’envoi ». Après synchronisation, le serveur confirme la validité de la version. Si la vacation a changé, montrer le changement et demander la réponse sur la nouvelle version. Une réponse restée localement sur le téléphone ne colore pas le cockpit de la direction en vert.

Les vues de terrain ne présentent ni les coûts internes ni le détail des absences des collègues. Elles doivent rester utilisables avec une seule main et une connexion lente. Les informations critiques sont exprimées en texte avec icône et ne reposent pas exclusivement sur une couleur.

### 10.6 *Zwilling-Steuerung*

La première page présente quatre choix compréhensibles. **Objectifs**, **responsables et relais**, **règles d’action**, **contrôle des résultats**. Les réglages existants restent atteignables par une vue avancée et la recherche. Une modification préparée affiche la règle actuelle, la modification, les données utilisées pour le rejeu, les conséquences attendues et les limites de l’exercice.

Pour le même objectif, présenter côte à côte le niveau visé, la meilleure performance historique représentative, la capacité calculée avec les ressources futures et la capacité en cas d’incident. L’atteignable historique actuel repose sur une sélection de bonnes semaines. La capacité future demande une nouvelle simulation. [S16][S16]

### 10.7 États à dessiner et à tester

- **Chargement.** Conserver la dernière valeur datée si le contexte est identique. Lors d’un changement de période, ne jamais réétiqueter la valeur précédente comme valeur de la nouvelle période.
- **État incomplet.** Montrer les étapes exploitables, désactiver uniquement les conclusions dépendantes et indiquer la source à rétablir.
- **Données concurrentes.** Présenter les différences depuis la simulation et les décisions restées valables.
- **Échec partiel.** Afficher les opérations réussies, refusées, en attente ou sans réponse, avec le responsable de reprise.
- **Mode expert.** Donner les versions, les règles appliquées, les délais de lecture et les objets ayant servi au calcul.
- **Accessibilité et langues.** Tester clavier, lecteur d’écran, zoom, allemand, français, polonais, roumain et turc, ainsi que toute autre langue activée. Vérifier les libellés longs, les tableaux sur téléphone et l’ordre de lecture en thème clair et sombre.

[↑ Sommaire](#sommaire)

<a id="chap-11"></a>

## 11 · Le travail des équipes et des quinze profils

Le catalogue d’attribution et la suppléance du jour restent les références. Le tableau propose des responsabilités fonctionnelles à rapprocher des droits réellement configurés. Il ne crée aucune permission.

| Profil du bureau | Question du jumeau | Première action ou preuve à produire | Résultat suivi |
|---|---|---|---|
| Geschäftsführung | Quel engagement exige mon arbitrage ? | Choisir le scénario et définir les limites du mandat | Service préservé, réserve et coûts suivis |
| Teamleiter | Quelle équipe ne pourra pas absorber la charge prévue ? | Répartir les tâches et vérifier le relais | Délai de traitement et tâches sans couverture |
| Administrator | Quelle absence de compte ou anomalie de données empêche l’action ? | Rapprocher compte et dossier, ou instruire l’anomalie | Accès réellement fonctionnel et volume à nouveau confirmable |
| Einsatzleitung | Qui peut assurer chaque poste en même temps ? | Produire et faire confirmer le plan admissible | Équipes prêtes et stabilité des engagements confirmés |
| Statistiker | Quel résultat économique est justifié ? | Réconcilier coûts, recettes et décisions | Part imputée et écart économique documenté |
| Kraftstoff | Quels déplacements entraînent un coût ou une pièce à traiter ? | Vérifier les hypothèses, justificatifs et pièces ouvertes | Coût connu, kilomètres et postes encore inconnus |
| Fuhrpark | Quel véhicule admissible atteint le site à temps ? | Confirmer une disponibilité et sa solution de secours | Trajets garantis et missions dépendantes |
| Verwaltung | Quel dossier ou quelle obligation arrive à échéance ? | Vérifier un titre ou organiser le renouvellement | Validité à la date utile, avec motif privé masqué |
| Lohnbuchhaltung | Quel élément autorisé attend un examen humain ? | Examiner dans le module de paie selon les droits | État de traitement autorisé uniquement |
| Materialwirtschaft | Quelle unité manque et quand peut-elle arriver ? | Affecter, expédier ou vérifier le retour | Quantités disponibles au bon moment et bon endroit |
| LN-Management | Quelles prestations ne disposent pas encore de preuve recevable ? | Demander la pièce manquante ou corriger un rejet | Heures prouvées et délai de retour |
| Projektmanager | Quel nouveau volume pouvons-nous garantir ? | Confirmer commande, rattachement, LV et besoin d’avenant | Quantité autorisée, réalisée et restant à appeler |
| Unterkunft | Chaque nuit requise est-elle assurée ? | Confirmer les réservations et traiter les nuits inutilisées | Nuitées manquantes, réservées et inutilisées |
| Fahrgemeinschaft | Qui risque de perdre son trajet ? | Recomposer le groupe, vérifier conducteur et places | Passagers couverts et confirmation du nouvel itinéraire |
| Qualitätsmanagement | Quelle dépendance ou cause revient malgré les corrections ? | Examiner la preuve, définir une mesure puis vérifier sa tenue | Récurrence des écarts et efficacité observée |

### 11.1 Une responsabilité par résultat

Un dossier partagé a un pilote, plusieurs contributeurs et une personne habilitée pour chaque décision. Le pilote voit les dépendances et les délais. Il n’acquiert pas de droit supplémentaire par cette fonction. Une tâche est terminée lorsque le métier atteste le résultat attendu. Le fait d’avoir lu une alerte est conservé séparément.

Dans le cas du chapitre 09, le responsable du parc peut confirmer V-R. La Disposition confirme la composition de l’équipe, l’hébergement confirme le lit et le chef de projet décide de l’engagement client dans son mandat. Le cockpit reçoit les statuts nécessaires, tandis que les dossiers détaillés restent chez les métiers.

### 11.2 Le jumeau des fonctions de bureau

Il faut séparer une fonction métier du rapport journalier, un profil d’autorisation, un compte et une personne. Plusieurs comptes peuvent porter un profil. Une personne peut exercer plusieurs fonctions. L’absence de l’un des titulaires n’implique pas que toute la fonction disparaisse.

Pour chaque scénario de bureau, produire quatre listes.

1. Les tâches dues pendant l’absence, avec leur délai et leur dépendance à un chantier.
2. Les tâches reprises par un titulaire restant ou un relais habilité.
3. Les tâches dont le relais est autorisé mais dont la capacité est insuffisante ou inconnue.
4. Les responsabilités sans destinataire et la première échéance à risque.

La capacité se déduit des plages de travail et durées disponibles, dans les limites autorisées. Si seules des lignes du catalogue sont connues, les afficher comme telles. Une durée de traitement ne se déduit pas d’un nombre de règles.

### 11.3 Passation et retour

Une suppléance a un début, une fin, un domaine, des droits et une liste de dossiers. La passation enregistre les cas transférables, les cas exclus et les délais. Au retour, le titulaire reçoit un résumé des décisions et des points restant ouverts. Le relais perd la vue déléguée à l’échéance, y compris depuis un ancien lien ou une conversation de l’assistant.

[↑ Sommaire](#sommaire)

<a id="chap-12"></a>

## 12 · La propagation entre les modules

### 12.1 Les événements qui doivent traverser Josan

Le concept V1 décrit déjà les principaux raccordements. Les aperçus d’impact, les assistants, les files et les modèles d’actions servent de point de départ. La V2 donne à chaque enchaînement un critère de fin et un résultat attendu. [S01][S01] [S46][S46] [S47][S47] [S52][S52]

| Événement source | Effets à contrôler ensemble | Résultat permettant de clore le dossier |
|---|---|---|
| Demande commerciale | Projet, lot, besoin, fonctions, transport, matériel, logement et enveloppe LV | Offre conditionnelle ou ferme explicitée, ou refus motivé et nouvelle possibilité datée |
| Changement de commande | Écarts entre versions, postes, engagements voisins, quantités et dates | Nouvelle version rapprochée du plan et reçue par les responsables |
| Indisponibilité confirmée | Postes à couvrir, covoiturage, équipement, lit, confirmations et documents | Remplacement confirmé ou conséquence résiduelle explicitement acceptée par le responsable |
| Vacation déplacée | Identité, participant, confirmation, conducteur, lit, équipement, LN et rattachement au lot | Versions cohérentes et obligations à nouveau satisfaites |
| Conducteur indisponible | Tous les passagers, trajets de retour, transfert et conflits de véhicule | Groupe admissible, transport confirmé ou passagers replacés |
| Panne ou indisponibilité véhicule | Missions affectées jusqu’au retour estimé, véhicules alternatifs, location | Affectations réalisables et réponses reçues pour les personnes concernées |
| Matériel absent ou retour défectueux | Stock réel, unités réservées, expédition et autres sites dépendants | Quantité conforme confirmée au bon endroit, sans engager une unité indisponible |
| Hébergement annulé | Toutes les nuits, occupants, trajet de remplacement et conditions d’annulation | Solution confirmée pour chaque nuit nécessaire et coûts résiduels identifiés |
| Échéance d’un titre ou d’une instruction | Période d’invalidité, vacations touchées, renouvellement et solution de reprise | Preuve valide à la date ou affectation autorisée de remplacement |
| Nouvelle personne | Dossier, compte, rôle, équipements, accès et instruction | Les conditions réellement exigées pour la première mission sont remplies |
| Fin de vacation | Plan, constat, signalements, pointage et preuve | Variations expliquées ou dossier d’écart attribué |
| LN rejeté ou incomplet | Vacation et version d’origine, correction, signature, projet et calendrier | Version recevable et prise en compte par le destinataire habilité |
| Quantité LV bientôt épuisée | Preuves, consommation constatée, prévision et nouvelle commande | Quantité restante établie, arbitrage ou avenant traité dans le projet |
| Facture absente ou corrigée | Références, vacations couvertes, avoir, encaissement et attribution | Rapprochement économique attesté, avec tout reliquat encore ouvert |
| Fin d’un chantier | Restitutions, lit, matériel, véhicules, pièces et quantités restantes | Liste de clôture justifiée, dépenses résiduelles et leçons enregistrées |
| Alerte grave du terrain | Circuit prioritaire prévu par Josan, destinataires habilités et suivi | Accusé et traitement dans la voie métier prévue. La diffusion reste limitée aux besoins de chaque profil. |
| Absence d’un responsable | Titulaires alternatifs, dossiers, droits, échéances et charge | Transfert réellement accepté ou dossiers sans relais soumis à la direction |

### 12.2 Un seul dossier pour un incident et ses conséquences

Un empêchement du conducteur peut générer plusieurs faits légitimes. Le collaborateur voit sa mission, le parc voit le véhicule, la coordination voit le groupe et le projet voit les heures exposées. Le système les relie à une origine commune sans effacer leurs états propres.

Le dossier conserve un identifiant d’événement source, un identifiant d’incident, la version de chaque objet atteint et les actions déjà réalisées. Deux incidents distincts touchant la même vacation gardent deux causes. Les heures concernées sont calculées sur leur union.

Lorsqu’un signal revient par le chat et par un formulaire, le moteur propose une association si les identifiants concordent. Un rapprochement fondé uniquement sur un texte similaire reste à confirmer. Le réseau des processus et les chaînes métier doivent s’accorder sur un seul propriétaire de l’exécution pour chaque geste.

### 12.3 Règles de notification

- Une notification annonce ce qui a changé, qui doit agir et avant quand. Elle renvoie au dossier autorisé.
- Plusieurs mises à jour informatives peuvent être regroupées. Un changement important de consigne, de date ou de destinataire demande une notification explicite.
- L’accusé de lecture, la prise en charge, l’action exécutée et le résultat vérifié sont quatre états distincts.
- Une fois la réponse utile reçue, annuler les rappels devenus inutiles. Si la réponse arrive sur une version dépassée, la montrer sans fermer à tort la demande actuelle.
- Les voies d’alerte prioritaires déjà définies par Josan restent distinctes du classement économique.

[↑ Sommaire](#sommaire)

<a id="chap-13"></a>

## 13 · Le temps, la prévision et la qualité des données

### 13.1 La même entreprise à plusieurs horizons

| Horizon | Informations dominantes | Support et limite |
|---|---|---|
| Passé | Ce que l’on savait à l’époque, corrections connues depuis et décisions prises | Conserver les deux lectures. Le rejeu d’une semaine existe déjà. [S31][S31] |
| Maintenant | Dernier état des engagements, réponses encore attendues et conflits de version | Lecture datée par source, aucun indicateur global de fraîcheur si une dépendance critique est périmée |
| Prochaines 24 h | Heures de départ, confirmations, ressources retenues et délais de secours | Calcul précis par intervalle, selon les temps disponibles |
| 7 jours | Planning complet, réserves, repos, hébergement, stock, effectifs et suppléances | Inclure les intervalles voisins qui conditionnent la première et la dernière mission |
| 30 jours | Capacités par fonction, échéances, charge des équipes, quantités et enveloppes | Distinguer plan publié, projet de plan et hypothèses |
| 90 jours | Formation, recrutement, grands contrats et investissements | Comparer des fourchettes et hypothèses. Une précision à la vacation serait trompeuse sans planning disponible. |

Le curseur temporel agit sur la liste, la carte, les résultats et les hypothèses visibles. Une vue historique ou prospective indique sa date de référence en permanence. Les actes réels retrouvent obligatoirement l’état présent avant toute exécution.

### 13.2 Les quatre dates d’un fait

Pour un même événement, conserver autant que possible la **date d’effet**, la **date de déclaration**, la **date de réception par Josan** et la **date de dernière vérification**. Une correction tardive peut modifier le résultat du lundi sans modifier ce que le responsable savait le lundi matin.

Pour les vacations de nuit, conserver les instants absolus et le fuseau métier. Calculer les durées sur des instants cohérents et afficher les jours locaux. La nuit d’un changement d’heure demande un test particulier. La qualification de la journée comptable et la rémunération demeurent sous l’autorité des modules concernés.

### 13.3 La fiabilité d’une source

Le dépôt prévoit une file partagée, des publications issues des mesures du navigateur et une actualisation entre postes. La fiche de la file décrit également une durée de visibilité pour les faits qui ne sont plus rapportés. La disparition d’un fait de l’écran ne constitue donc pas à elle seule une preuve de résolution. [S03][S03] [S04][S04] [S45][S45] [S53][S53]

| État de la source | Conclusion permise | Comportement attendu |
|---|---|---|
| Lue, complète et vide | Aucun élément sur le périmètre réellement interrogé | Montrer le périmètre et la date |
| Lue en partie | Les éléments reçus sont connus, les autres inconnus | Afficher la part couverte et borner les conclusions |
| Non lue ou hors ligne | Impossible de conclure sur le reste | Garder la dernière valeur datée et signaler le besoin de relecture |
| Périmée | Information utile à l’historique | Invalider les décisions dont elle est une condition ferme |
| Contradictoire | Les deux valeurs sont connues et incompatibles | Conserver les sources, attribuer le rapprochement et suspendre la conclusion concernée |
| Non autorisée | Le lecteur ne dispose pas de cette vue | Retourner uniquement le statut permis, sans dévoiler l’existence de détails protégés |

Pour les contrôles critiques, mesurer en environnement de test ce qui continue de fonctionner lorsque tous les navigateurs sont fermés. Si une alerte dépend uniquement d’un navigateur ouvert, prévoir un calcul serveur ciblé ou annoncer honnêtement la période non surveillée. Éviter un deuxième producteur de fait qui créerait une alerte concurrente.

### 13.4 Prévisions vérifiables

Conserver la prévision avec date d’émission, horizon, périmètre, données utilisées et version de règle. À l’échéance, comparer avec un réalisé défini à l’avance et afficher le nombre de cas comparables. Une semaine achevée mais toujours non documentée demande un statut « résultat incomplet ».

Commencer par des prévisions déterministes, comme les titres qui expireront avant une mission, puis examiner les tendances observables, telles que le délai habituel de retour des pièces. Toute prévision statistique doit être confrontée à une référence simple, par exemple la dernière semaine comparable. Relever l’erreur absolue moyenne, le biais et la part de cas évaluables par horizon.

Un score de probabilité chiffré exige une validation sur des cas comparables hors période de réglage. Tant que les données ne le permettent pas, afficher les faits, les hypothèses et plusieurs scénarios. Les indisponibilités individuelles hypothétiques servent aux exercices de résistance. Le jumeau n’établit aucun pronostic médical sur une personne.

### 13.5 Qu’est-ce qu’une prévision juste ?

Le point de comparaison *Ist* doit être nommé au moment de la sauvegarde. Relire le planning après la semaine permet de mesurer sa révision. Pour évaluer la prestation réellement fournie, relier la prévision à l’exécution constatée, puis aux preuves reçues si c’était la cible. Une même prévision peut avoir ces trois comparaisons, chacune avec sa date de maturité. [S32][S32] [S41][S41]

| Exemple fictif pour un site | Valeur | Écart contre la prévision de 100 h | Question résolue |
|---|---:|---:|---|
| Plan connu en fin de semaine | 96 h | −4 h | De combien le plan a-t-il changé ? |
| Exécution constatée sur périmètre complet | 90 h | −10 h | Combien d’heures ont été réalisées ? |
| LN acceptés à la date de contrôle | 82 h | −18 h | Quelle part de la prévision est déjà justifiée ? |

L’écart documentaire vaut ici 8 h entre réalisé et justifié. Ces heures restent à qualifier. Les trois écarts ne s’additionnent pas. Conserver séparément le résultat à l’échéance et les corrections reçues plus tard.

**Premier démarrage.** Tant qu’aucune semaine close comparable n’existe, afficher « Prévision enregistrée le … · première comparaison possible le … » ou « Aucune prévision enregistrée pour cette période ». Donner ensuite le nombre de cas évaluables sur le nombre émis, les exclus et leurs motifs. Une référence manquante rend l’erreur inconnue. Les taux moyens ne portent que sur la population explicite.

### 13.6 Que faire quand la semaine suivante reste illisible ?

Le comparateur garde la dernière lecture complète avec son heure et son périmètre, indique si elle est encore utilisable et propose une relecture. Distinguer chargement, erreur, accès limité, semaine non publiée et semaine lue sans ligne. Une variante dépendante reste consultable comme hypothèse. Son application attend la lecture des données indispensables.

Après reprise, rapprocher la version chargée avec la base de la simulation. Si elle a changé, conserver la variante d’origine et produire une variante recalculée faisant apparaître les postes touchés. Une réponse tardive de la semaine précédente ne remplace jamais la semaine désormais sélectionnée. L’écran des sources indique le service responsable et la dernière tentative, y compris si aucun poste de bureau n’était ouvert.

[↑ Sommaire](#sommaire)

<a id="chap-14"></a>

## 14 · La décision, son exécution et l’Autopilot

### 14.1 Le dossier de décision

**Proposition V2.** Conserver une référence unique de décision entre le scénario, le métier qui écrit, la preuve et l’analyse économique. Les enregistrements existants restent dans leurs modules.

| Partie | Contenu minimal |
|---|---|
| Mandat | Objet, responsable, objectif, engagements protégés, périmètre et durée de validité |
| État de départ | Versions des sources, lecture manquante éventuelle, unités concernées et date de référence |
| Variantes | Hypothèses, solutions rejetées et motifs, impacts locaux et transversaux, coûts et réserves |
| Choix | Variante, auteur habilité, approbation, éventuel délai d’opposition, limite de coût et changements admis |
| Exécution | Liste des opérations, module responsable, dépendances, identité de requête et réponse métier |
| Vérification | État relu, preuves manquantes, résultat attendu et observé, horizon de contrôle |
| Suite | Incidents résiduels, reprise, correction, leçon proposée et lien vers la mesure économique |

Chaque opération doit préciser si elle est préparatoire, réversible, soumise à un accord ou irréversible. L’ordre vise à obtenir les confirmations nécessaires avant de créer des engagements difficiles à annuler.

### 14.2 Cycle de vie

```text
Exercice → Variante enregistrée → Décision proposée → Autorisation obtenue
                                       │                     │
                             Refusée / expirée          Revalidation
                                                             │
                                    Changement détecté ←──────┤
                                    Nouvelle décision         │
                                                       En exécution
                                                       ├─ Partielle
                                                       ├─ À reprendre
                                                       └─ Exécutée
                                                             │
                                                     Résultat vérifié
                                                             │
                                                Clôture ou correction
```

Un exercice peut être abandonné sans laisser d’effet métier. Une variante conservée peut être recalculée sans réécrire son résultat historique. Un scénario retenu décrit exactement les effets autorisés et conserve l’identité de chaque objet.

### 14.3 Validation juste avant application

1. Relire les vrais objets touchés, les droits courants et les disponibilités concurrentes.
2. Comparer les versions et recalculer les contraintes. Un changement de prix, de date, de personne ou de solution de repli susceptible de modifier le choix invalide l’autorisation concernée.
3. Montrer les écarts et conserver les actions encore valides. Une modification sans effet opérationnel ne doit pas obliger à recommencer toute l’étude.
4. Si deux responsables demandent la même ressource, la réservation fait foi dans le métier. Le second dossier reçoit un conflit et une alternative.
5. Pour chaque étape, utiliser la porte habituelle du module, enregistrer sa réponse puis vérifier les étapes qui en dépendent. [S35][S35] [S59][S59]

Un appel sans réponse ne suffit pas à affirmer qu’il a échoué. Vérifier si l’opération existe déjà avant de la répéter. Lorsqu’un fournisseur ou un service n’accepte pas de clé de requête, l’incertitude doit être confiée à une vérification métier avant un nouvel envoi.

### 14.4 Reprise d’une opération partielle

Supposons que la voiture soit réservée, que la demande de logement échoue et que la notification soit encore en attente. Conserver la confirmation de la voiture, suspendre les actions dépendant du logement et proposer un autre lit. Si le décideur renonce au chantier, vérifier si la voiture peut être annulée, à quel coût et avec quelle autorisation.

Une annulation est une nouvelle opération documentée. Certaines actions, comme un message déjà reçu, nécessitent une correction explicite. Le bouton « annuler » indique ce qu’il peut effectivement restaurer. Le dossier garde les effets qui demeurent malgré la correction.

<a id="autonomie"></a>

### 14.5 Ce que signifie le niveau 4 observé

**Vu et code.** Le choix *Selbstständigkeit* présente cinq niveaux. L’aperçu au niveau 4 affichait 661 actions automatiques et 104 conservées par l’utilisateur. Le registre étudié décrit **765 entrées de catalogue**. Le niveau et l’aperçu décrivent la politique envisagée pour ces entrées. Pour connaître l’activité du jour, il faut interroger les traces des opérations et les dossiers. [N15][N15] [N16][N16]

| Famille du catalogue | Entrées au niveau 4 dans l’inventaire étudié | Lecture |
|---|---:|---|
| Communication | 161 | Inclut des gestes de coordination, à rapprocher des réponses attendues. |
| Processus et réseau | 121 | Une étape et le processus qui la contient ont deux identités distinctes. |
| Administration et conformité | 90 | Les droits et la preuve d’exécution restent propres au geste. |
| Ressources | 72 | Une proposition de covoiturage doit encore être confirmée. |
| Terrain | 58 | Le destinataire réel et son éventuel remplacement sont à contrôler. |
| Centrale | 49 | Les décisions humaines de la centrale ne sont pas incluses comme gestes automatiques. |
| Planning | 42 | L’acceptation d’un échange et l’écriture au plan sont deux événements. |
| Prestation et LN | 41 | Le statut du constat et la validation de la pièce restent lisibles séparément. |
| Argent hors paie | 27 | Les contraintes spécifiques au transfert de justificatifs s’appliquent toujours. |
| **Sous-total** | **661** | Périmètre du catalogue, révisable selon la configuration. |

Les **104 restantes** se répartissent dans cette référence entre 52 entrées Projets, 38 avec réglage propre et 14 de paie. Projets commence au niveau 2 et exige un accord explicite pour changer de niveau. La paie demeure humaine au niveau 1. Selon les clés et profils, la vue personnelle peut présenter uniquement le titre de certaines étapes de paie ou d’argent, sans geste ni détail. [N15][N15] [N29][N29]

### 14.6 Déterminer ce qui est autorisé pour chaque geste

| Niveau de la page | Intention affichée | Comportement à respecter dans un dossier V2 |
|---|---|---|
| 1 | J’informe | Donner le constat et sa source. Aucune exécution autonome nouvelle. |
| 2 | Je propose | Présenter les options et leurs conséquences. La décision appartient à l’utilisateur. |
| 3 | Je le fais après ton accord | Préparer la demande et attendre un « Ja » valable pour cette version et ce périmètre. |
| 4 | J’agis, tu peux t’y opposer | Vérifier que le geste précis peut partir seul, son délai applicable, les oppositions reçues et les preuves indispensables. |
| 5 | J’adapte aussi mes seuils | Contrôler la disponibilité du niveau, les seuils modifiables et leurs bornes. Garder la version antérieure et mesurer le résultat. Les exclusions métier restent en vigueur. |

Le contrat commun des domaines regroupe les niveaux 1–2 en mode proposition, 3 en attente d’accord et 4–5 en action sous conditions. Le choix du cinquième niveau dispose de son propre contrôle. Le *Netz* possède aussi une échelle interne. Afficher l’origine du niveau effectif pour éviter d’interpréter un même chiffre selon la mauvaise échelle. [S36][S36] [S37][S37] [S54][S54] [N17][N17] [N30][N30]

**Ordre de vérification proposé à l’écran et à l’exécution**

1. Identifier le geste exact et sa règle métier la plus récente. Les protections spécifiques priment sur la catégorie générale.
2. Relire le droit du responsable et de l’exécutant, le périmètre, la validité d’une éventuelle délégation et la version de la demande.
3. Vérifier `zwilling:autopilot_1214`. Le réseau dépend de cette clé principale. Les domaines utilisent en plus leur clé `autopilot:<code>_1214` avec `plan`, `terrain`, `ln`, `geld`, `res`, `verw` ou `komm`. Les rubriques `zentral` et `projekte` du catalogue ont leur propre réglage. [T01][T01]
4. Lire le niveau effectif du domaine, les exceptions au niveau de l’action, les dépendances techniques, le mandat et la disponibilité des sources. Afficher ce qui empêche de passer de la proposition à l’exécution.
5. Contrôler l’accord requis, la fin éventuelle d’un délai d’opposition et l’absence d’opposition avant de demander le geste au module. Une règle illisible suspend la nouvelle automatisation concernée. Conserver les anciens parcours selon leurs règles existantes.
6. Rapprocher la réponse du module et l’état réellement relu. Si une étape échoue, suspendre uniquement les suites qui en dépendent.

**Règle prioritaire pour Lexoffice.** La correction `20261214160200_geld_lexoffice_nie_automatisch.sql` impose une vérification humaine avant l’envoi des justificatifs carburant, à tous les niveaux. Une ancienne annonce, une attente de 72 h ou la réactivation d’une clé ne valent pas accord. La fiche du domaine et la correction spécifique priment ici sur l’ancienne mention générique de trois jours. [T04][T04] [N20][N20]

**Paie.** Le jumeau n’intervient ni sur les calculs, ni sur les montants, ni sur les décisions individuelles. Une autorisation portant sur un autre domaine ne se propage jamais à la paie.

### 14.7 Distinguer une action d’un résultat

| Cas intégré | Signal disponible aujourd’hui | Preuve supplémentaire à exiger de la V2 |
|---|---|---|
| Relance du planning [N18][N18] [N19][N19] | L’opération peut être comptée alors que le dossier reste ouvert. | Dernière relance datée, réponse reçue ou attendue, état actualisé, prochaine échéance. Une relance supplémentaire ne crée aucun dossier résolu. |
| Échange de vacation [S58][S58] | Accord obtenu, application automatique désactivée sur le chemin étudié. | Montrer « accepté · à inscrire » jusqu’à la relecture du plan. Si le plan a changé, vérifier de nouveau les deux postes. |
| Covoiturage [N21][N21] [N22][N22] | Les propositions pour le lendemain dépendent de l’ouverture de la vue et de la sélection par chantier/date déjà traité. | Distinguer « analyse non lancée », « proposition produite », « équipage confirmé » et « trajet effectué ». Invalider à tout changement d’équipe, conducteur, véhicule, horaires ou places. |
| Constat et justificatif [T10][T10] [N28][N28] | Règle de contrôle du constat et remontée d’un dépôt. | Lire l’identité du document, sa version, sa validation et les vacations réellement couvertes. Une pièce reçue peut rester à corriger. |
| Rappel d’un justificatif carburant [N20][N20] | Pièce prête pour examen humain. | Autorisation humaine du transfert, réponse du module et rapprochement de la pièce transmise. Aucun envoi depuis une simulation. |

**Exemple de tableau de suivi fictif.** Sur 12 dossiers appelant une réponse, 10 rappels ont été demandés, 9 sont attestés par le module, 6 dossiers ont reçu une réponse et 4 sont clôturés avec preuve. Présenter ces dénombrements avec leurs identifiants. Une nouvelle relance sur un même dossier augmente le nombre de tentatives et laisse le nombre de dossiers distincts inchangé.

**Surveillance.** Par domaine, donner les dernières exécutions, les gestes retenus, les délais, les erreurs, les reprises et les corrections humaines. Contrôler quels traitements continuent lorsque les navigateurs sont fermés. Une suspension bloque les nouveaux départs concernés, préserve les actes déjà transmis et maintient la possibilité de les rapprocher. Une même variante peut associer un rappel admissible, une réservation soumise à accord et un transfert interdit en autonomie.

[↑ Sommaire](#sommaire)

<a id="chap-15"></a>

## 15 · L’apprentissage et Josan-Assistent

### 15.1 Construire une mémoire de résultat

La V1 sait comparer des prévisions aux semaines passées, produire des propositions d’apprentissage et conserver des décisions économiques. La V2 doit rapprocher les éléments de preuve plutôt que créer plusieurs historiques indépendants. [S32][S32] [S43][S43] [S51][S51]

| Niveau de preuve | Ce que Josan sait | Formulation acceptable |
|---|---|---|
| Suggestion ouverte | L’utilisateur a consulté une piste | « Proposition consultée » |
| Exécution attestée | Le module a enregistré le geste | « 12 demandes de confirmation envoyées » |
| Réponse observée | Les vacations ciblées ont reçu une réponse | « 39 h confirmées après ces demandes » |
| Évolution concomitante | Des vacations non ciblées ont changé aussi | « 8 h supplémentaires confirmées hors intervention » |
| Effet estimé | Une méthode comparable et documentée donne une estimation de l’effet supplémentaire | « Gain estimé sur des situations comparables », avec méthode, période et limites |
| Résultat économique | Les valeurs de référence, coûts et produits sont renseignés selon le métier | « Écart constaté sur les éléments rapprochés », avec les inconnues résiduelles |

**Exemple fictif.** Sur 75 h à confirmer, une intervention cible un ensemble de vacations. Ensuite, 39 h ciblées et 8 h hors intervention sont confirmées. À population constante, il reste 28 h ouvertes. L’amélioration mesurée est de 47 h. Le système peut décrire la chronologie. Il ne dispose pas encore d’une preuve permettant d’attribuer les 39 h à la seule relance.

<a id="alignement"></a>

#### Réparer l’alignement des semaines avant tout apprentissage

**Essai fictif Q6.** La base est de 100 h chaque semaine. Le tiret représente une donnée absente, à distinguer d’un zéro mesuré.

| Mesure en heures | S1 | S2 | S3 | S4 | S5 | S6 |
|---|---:|---:|---:|---:|---:|---:|
| Confirmations | 75 | 90 | 75 | 90 | 75 | — |
| Justificatifs | — | 35 | 60 | 35 | 60 | 35 |
| Paire comparable | Non | Oui | Oui | Oui | Oui | Non |

Après suppression indépendante des absences, les listes de cinq valeurs donnent **+1**. S1 des confirmations est alors associée à S2 des justificatifs. Les quatre paires réellement communes sont (90, 35), (75, 60), (90, 35) et (75, 60). Leur corrélation vaut **−1**. Les deux résultats décrivent des calculs sur données fictives. Seules les paires alignées répondent à la question sur une même semaine. [N08][N08] [N09][N09] [N10][N10] [N11][N11]

**Correction de conception**

1. Conserver pour chaque observation le lundi de la semaine ISO avec son année, le périmètre, le maillon, la définition et le dénominateur. Contrôler les changements de site, de population et de méthode.
2. Joindre les séries sur la semaine et le périmètre comparables. Écarter ensuite les paires incomplètes, conserver les zéros mesurés et expliquer les exclusions. Traiter explicitement les révisions d’une même semaine.
3. Le calcul actuel recherche notamment un lien positif à partir de quatre observations avec un seuil de 0,50 sur un historique allant jusqu’à douze semaines. Appliquer le minimum aux **paires alignées**. Une série constante ou un effectif insuffisant donne « relation non mesurable ». [S33][S33]
4. Sur cet exemple, retirer le signal positif. Le détail peut montrer « 4 semaines communes sur 6 · association négative · échantillon limité ». Quatre paires ne justifient aucun changement autonome de seuil.
5. Si un délai d’une semaine entre exécution et justificatif est attendu, le tester comme hypothèse distincte, annoncée avant calcul. Relier les pièces à la semaine de prestation lorsque cette identité existe. Garder la date de réception pour mesurer les délais.
6. Recalculer les associations historiques concernées avec une version de méthode. Identifier les suggestions à réexaminer, conserver l’ancienne trace et prévenir le responsable si une décision ouverte les utilise. Une association seule ne justifie aucune attribution causale.

### 15.2 La fiche d’une leçon

Chaque leçon contient une question, le type d’incident, les conditions comparables, l’action, les cas exclus, le nombre de cas évaluables, les résultats défavorables, l’effet observé, la date de révision et le responsable métier. Une durée estimée doit indiquer sa dispersion si elle est disponible. Les cas non clôturés ou sans donnée ne deviennent pas des succès.

On peut par exemple étudier la question suivante. Pour des départs de nuit comparables, une confirmation de transport plus tôt réduit-elle les réorganisations de dernière minute ? Comparer par plages, types de site et contraintes de transport. Contrôler que les gains apparents ne viennent pas d’une période moins chargée. Ne jamais retarder une intervention nécessaire pour créer artificiellement un groupe de comparaison.

Un ajustement de seuil est d’abord rejoué sur l’historique puis observé sur de nouvelles situations. Son adoption respecte les niveaux de la maison. Conserver l’ancienne valeur et les résultats ayant motivé le changement.

### 15.3 Josan-Assistent comme accès au modèle

| Demande en langage naturel | Calcul ou lecture attendue | Réponse utile |
|---|---|---|
| « Puis-je prendre ce chantier lundi ? » | Rapprocher le besoin et les engagements concurrents | Engagements préservés, conditions, coût connu et validité de l’option |
| « Pourquoi les confirmations baissent-elles ? » | Isoler la même population, dates, changements du plan et causes documentées | Faits, hypothèses séparées, exemples accessibles et volume inexpliqué |
| « Quelles décisions dois-je prendre avant 18 h ? » | Trier selon les options qui expirent et le gain marginal | Trois décisions, responsable, délai, effet d’une attente |
| « Si le conducteur manque, qui arrive encore à temps ? » | Retirer le conducteur, recalculer trajets et places sur les équipes concernées | Solutions admissibles et personnes restant sans solution dans la limite des droits |
| « Où investir pour préserver le plus d’heures ? » | Simuler une ressource en plus sur des périodes comparables | Gains nets potentiels, coûts disponibles, limites et contre-exemples |
| « Que s’est-il passé après ma décision ? » | Relire les opérations et les résultats du dossier | Exécution, résultat, incertitude et suites restantes |

Pour chaque réponse, afficher la date, le périmètre, la source, le calcul utilisé, les données manquantes et l’action proposée. Le moteur métier produit les chiffres. L’assistant interprète la demande, restitue les écarts, explique les arbitrages et prépare un exercice.

Une question, un exercice et une demande d’application sont trois intentions distinctes. Avant tout geste réel, le même circuit d’autorisation que dans l’écran métier s’applique. L’assistant ne crée ni disponibilité, ni qualification, ni prix absent. Une nouvelle question conserve le contexte uniquement pour les objets encore autorisés.

**Exemple de réponse cible à « Dois-je recruter 53 personnes ? »**

> La semaine 51 affiche un déficit estimé de 53 journées-personnes par fonction. Les six postes ouverts ont été contrôlés par bloc. Il manque encore une vérification commune des agents et des créneaux. Je peux comparer sur une copie les postes simultanés sans candidat, les renforts ponctuels et le besoin qui se répète les semaines suivantes.

Le bouton proposé ouvre le contrôle commun avec la semaine sélectionnée. L’assistant indique ensuite les dates et fonctions qui justifient chaque renfort, les hypothèses de disponibilité et les autres solutions déjà testées. Si les semaines suivantes sont illisibles, la conclusion sur un besoin durable reste ouverte.

[↑ Sommaire](#sommaire)

<a id="chap-16"></a>

## 16 · L’architecture de transition

**Cible technique à discuter avec les équipes.** Les composants ci-dessous décrivent des responsabilités. Les noms des modules existants servent à retrouver le bon point de raccordement. Le choix du stockage et de l’outil de calcul reste ouvert.

### 16.1 Architecture fonctionnelle proposée

```text
Modules métier et événements autorisés
                 │
     Lecture datée et provenance
                 │
     Objets et relations temporelles ←── File commune et historique
                 │
       ┌─────────┴───────────────┐
   État constaté          Variantes isolées
       │                         │
       └────────────┬────────────┘
           Mêmes règles métier
                    │
         Faisabilité et comparaison
                    │
       Dossier et choix sous autorisation
                    │
          Opérations métier existantes
                    │
         Relecture et mesure du résultat
```

### 16.2 Où construire chaque responsabilité

| Besoin | Brique à étudier en premier | Extension délimitée |
|---|---|---|
| Origine, versions, faits et mise à jour | `zwillingZustand`, `zwilling_fakten`, assistants et publications [S03][S03] [S53][S53] | État daté et explicite des lecteurs nécessaires, incluant la réponse absente |
| Commande et besoins | `projekte`, `projektierung`, liens avec le plan [S38][S38] [S39][S39] | Identité stable du besoin, volume ferme, période, validité et nature de la source |
| Candidats admissibles | `besetzungVorschlag`, `machbarkeit` et service de remplacement [S22][S22] [S40][S40] [S56][S56] | Affectation globale des candidats admissibles avec motifs d’exclusion |
| Conditions de terrain | Règles des ressources, des trajets et des changements de vacation [S25][S25] [S26][S26] [S29][S29] | Capacités consommées par intervalle et disponibilité après restitution |
| Scénarios | `leitstand/simulator`, `VergleichPremium`, `impakt` [S18][S18] [S47][S47] [S50][S50] | Référence commune, état contrefactuel, comparaison nette, recherche par objectif |
| Chaîne et prévision | `stundenKette`, `leitstand/kette`, `wahrheit` et observateur [S05][S05] [S06][S06] [S07][S07] | Populations mesurées, échéances et dédoublonnage des unités exposées |
| Attribution et actes | Catalogue, *Netz*, chaînes, Autorisations et Autopilot [S36][S36] [S37][S37] | Plan de gestes ordonnés et suivi du résultat, sans dupliquer les exécuteurs |
| Résultat opérationnel et économique | *Verlauf*, *Entscheidungscenter*, *Statistik*, LN [S42][S42] [S43][S43] [S44][S44] | Références entre décision, opération réalisée, quantité et preuve économique |

### 16.3 Contrats de données conceptuels

Ces champs décrivent l’information à porter. Ils ne constituent pas une proposition de migration automatique. Réutiliser les attributs natifs lorsqu’ils existent.

| Ensemble logique | Champs indispensables | Règle d’intégrité |
|---|---|---|
| Fait | Identifiant stable, source, objet, période d’effet, état, version, heure de lecture, qualité, visibilité | Une correction renvoie à la valeur remplacée. Une suppression légitime dans le métier suit ses règles propres. |
| Relation | Origine, destination, type, multiplicité, période, attribut obligatoire ou alternatif, preuve | Une relation périmée ne justifie pas une nouvelle affectation. |
| Engagement | Identité, demande, projet, site, poste, volume, unité, échéance, priorité et état commercial | Les volumes fermes et exploratoires restent séparés. |
| Créneau de ressource | Identité, capacité, lieu, début, fin, état de réservation et temps de remise en service | La somme des quantités réservées ne dépasse pas la capacité admissible au même instant. |
| Scénario | Identité, auteur, état de référence, versions, changements, hypothèses, date d’expiration, variante parente | Chaque comparaison utilise la même base ou signale les différences de base. |
| Résultat | Contraintes satisfaites ou manquantes, affectations, coûts par poste, réserves, incertitudes et durée du calcul | La synthèse se réconcilie avec le détail. |
| Décision et opération | Identifiants liés, responsable, autorisation, version, clé de requête, statut, réponse et reprise | Une opération reçue deux fois ne produit pas deux effets métier. |
| Mesure et leçon | Population, temps de référence, résultat, données absentes, événements concurrents, référence économique | Les nouvelles observations complètent la trace initiale sans réécrire la prévision d’origine. |

### 16.4 Calcul et performance

Le navigateur peut préparer les hypothèses, afficher les comparaisons et effectuer des calculs locaux limités sur les éléments déjà autorisés. Le contrôle final des disponibilités concurrentes et des droits appartient à la voie métier faisant autorité. Les calculs volumineux doivent pouvoir se poursuivre sans bloquer la navigation.

- Ne recalculer que les objets potentiellement modifiés et réutiliser les calculs stables pour une même version des données.
- Élargir la recherche aux autres sites qui consomment une ressource commune. Un filtre d’écran ne peut masquer un conflit d’affectation.
- Si une demande plus récente remplace l’ancienne, ignorer le résultat tardif de l’ancienne. Chaque résultat porte un identifiant de calcul et la version de sa base.
- Prévoir l’interruption d’une comparaison longue, une estimation de progression et une réponse partielle explicitement qualifiée.
- Mesurer la médiane et le 95e percentile sur un jeu représentatif avant de fixer un engagement de performance. Comme hypothèses de conception, viser une interaction locale en moins de 300 ms et un premier résultat exploitable en moins de cinq secondes sur le petit exercice du chapitre 09. Ces objectifs n’ont pas été mesurés.

### 16.5 Droits, confidentialité et audit

Un calcul peut détecter qu’une ressource est déjà engagée sur un site invisible au lecteur. Il doit alors restituer « indisponible sur ce créneau » sans révéler le site ou la personne. Si aucun service autorisé n’est capable de vérifier le conflit global, restituer « à vérifier ».

Les projections d’un scénario, les comparaisons, les fichiers exportés, l’assistant, l’historique et les éventuelles notifications respectent le même périmètre d’accès. Vérifier l’habilitation au chargement, à la relecture du dossier et à l’exécution. La fin d’une suppléance s’applique également aux liens enregistrés.

L’analyse économique utilise les agrégats autorisés. Éviter qu’un écart entre deux variantes portant sur une seule personne révèle une donnée de paie ou un motif d’absence. Quand ce risque existe, réduire le détail, regrouper la population ou réserver le résultat au service autorisé.

### 16.6 Compatibilité et réversibilité

Garder les règles métiers dans leurs modules de référence. Ajouter des adaptateurs de lecture et des calculs purs testables sur données fictives. Comparer les résultats actuels et V2 en parallèle, sans nouvelle écriture métier, sur la même population.

Les nouveaux parcours commencent derrière des interrupteurs identifiés, avec désactivation vérifiée et comportement existant conservé hors périmètre. Une désactivation retire les nouvelles propositions et empêche les nouveaux départs. Elle ne doit ni annuler automatiquement une prestation réelle ni faire disparaître les décisions déjà lancées. La reprise des dossiers ouverts doit rester possible.

### 16.7 Raccordements précis à prévoir

| Flux | Reprendre en priorité | Information nouvelle à transmettre | Consommateurs à faire converger |
|---|---|---|---|
| Besoins et personnes | Prévision par fonction, `wochePruefen`, `machbarkeit` et admissibilité du métier [N01][N01] [S21][S21] [S22][S22] | Poste individuel, candidat stable, période, motif, certitude et affectation commune par variante | *Deckung*, *Machbarkeit*, Disposition, projets et *Vergleich* |
| Chantier hypothétique | `neueBaustelle` et simulation mixte [S19][S19] [S18][S18] | Demandes datées, fenêtres admises, équipe minimale et périmètre des services à protéger | Comparateur, étude de projet et recherche par objectif |
| Ressources | Lecture des articles, disponibilité de nuit, réservations, occupation et équipage [N06][N06] [N07][N07] [S23][S23] [S25][S25] [S26][S26] | Besoin normalisé, intervalle, quantité consommée, réservation rapprochée et date de réemploi | Projet, logement, parc, matériel et contrôle avant envoi du plan |
| Impact | Chaîne des heures, exceptions et priorités du profil [S05][S05] [S09][S09] [S10][S10] | Références des postes, segments de temps et ensemble des causes actives, effet direct et combiné | *Lage*, *Ziele*, fiches d’alerte, vue personnelle et assistant |
| Historique | Préparation des séries, Q6 et détail du maillon [N08][N08] [N09][N09] [N11][N11] | Semaine, périmètre, version, paires retenues et exclues, qualité de mesure | *Wirkt auf*, prévisions et contrôle des seuils |
| Action et résultat | *Netz*, lecteur Autopilot, passage vers le métier et registre de décisions [S35][S35] [S37][S37] [S43][S43] | Identité du dossier, geste et version, réponse métier, preuve de relecture et résultat à l’échéance | Vue personnelle, *Abläufe*, suivi de l’autonomie et statistique |

**Principe de transition.** Les écrans conservent leurs questions propres. Une mesure commune réutilise la même population et le même calcul. Chaque résultat renvoie sa date de référence, sa fenêtre, ses sources manquantes et l’identité de sa variante. Les vues reçoivent uniquement le détail que leur lecteur est autorisé à voir. Un filtre d’affichage ne libère aucune ressource consommée hors écran.

### 16.8 Quand recalculer et quand demander un nouvel accord

| Changement reçu | Invalidation minimale | Décision attendue |
|---|---|---|
| Changement d’horaire ou de qualification | Postes concernés, enchaînements voisins, équipages et sites en concurrence | Refaire l’affectation du groupe. Revoir l’accord si les conséquences changent. |
| Annulation d’un lit ou réduction de stock | Toutes les consommations qui dépendent de la réservation ou de l’article aux mêmes dates | Rétablir les manques et recalculer l’exposition distincte. Préserver les réservations indépendantes. |
| Correction d’un constat ou d’un LN | Mesures du poste, période de prestation, résultat du dossier et comparaisons associées | Publier une révision datée. Conserver le constat connu lors de la décision. |
| Changement de droit ou de mandat | Opérations non parties et capacité du lecteur à relire le dossier | Revérifier les droits, suspendre les gestes concernés et réattribuer si nécessaire. |
| Simple changement de libellé | Affichage et recherche du dossier | Maintenir les preuves et accords si l’identité, la décision et ses effets sont inchangés. |

L’essai de concurrence doit partir de deux copies de même version. Après la première réservation réelle en environnement de recette, la seconde tentative retrouve le conflit à la source, même si les deux écrans affichaient une variante admissible. La présence d’un identifiant de requête protège contre la répétition du même geste. L’exclusivité de la ressource doit aussi être garantie pour deux demandes différentes.

[↑ Sommaire](#sommaire)

<a id="chap-17"></a>

## 17 · Les lots de réalisation

### 17.1 Ordre de réalisation

Les lots L0 à L7 donnent un ordre de réalisation proposé. Les lettres P0, P1 et P2 restent réservées aux plans de l’exercice du chapitre 09. Les équipes peuvent avancer en parallèle dès que les entrées et les résultats attendus sont définis. Le tableau ne fixe ni budget ni durée de développement.

| Lot | Livrable concret | Validation avant d’élargir |
|---|---|---|
| **L0 · Mesures fiables** | Unités, sources, fenêtres et états de lecture. Reproduction des six essais. Corriger l’alignement Q6 et retirer les conclusions non étayées. | Retrouver la base de chaque chiffre. Aucune perte déduite d’une absence de mesure. Chaque écart de l’audit est reproduit ou expliqué sur la version candidate. |
| **L1 · Dépendances** | Dossier d’engagement et relations datées entre postes, personnes et ressources. Segments de temps communs aux alertes. | Du poste à la ressource et en sens inverse, retrouver les mêmes dépendances. Les heures distinctes se réconcilient avec le détail. |
| **L2 · Faisabilité** | Affectation commune, création d’un chantier daté, cumul du matériel, contrôle des personnes par nuit et de la mobilité sur copie. | Les variantes SI/SA, les jours dispersés, les lits et les radios donnent les résultats prévus. Aucun acte métier. |
| **L3 · Parcours** | Accès depuis les écrans existants, priorités personnelles, comparaison sur ordinateur et téléphone. | Chaque rôle retrouve le même dossier avec le niveau de détail permis et peut revenir au point de départ. |
| **L4 · Recherche par objectif** | Objectif, engagements protégés, variantes, coût marginal et conséquences sur les autres sites. | Les plans du chapitre 09 sont vérifiables. Les hypothèses déterminantes et les postes encore sans solution sont accessibles. |
| **L5 · Résilience** | Retrait de ressources, derniers instants utiles, solution de repli et coût après réservation. | Une perte de véhicule, de lit ou de titulaire révèle les engagements touchés et les alternatives indépendantes. |
| **L6 · Mémoire** | Décisions reliées aux actes, observations et résultats économiques. Rejeu, prévisions et corrections. | Un second responsable retrouve le dossier. Un clic sans exécution ne reçoit aucun gain. Les périodes comparées sont alignées. |
| **L7 · Autonomie du nouveau parcours** | Extension contrôlée aux gestes autorisés, surveillance, opposition, reprise et arrêt par domaine. | Droits, sources, délais, refus et reprises vérifiés. Paie et envois de justificatifs carburant protégés. |

Les mécanismes existants d’Autopilot ont déjà leur place dans la fusion. L7 concerne leur utilisation pour exécuter une décision portant sur plusieurs métiers. Prévoir dès L1 les identifiants de décision et la trace des opérations. Une erreur de lecture ou un risque de geste non autorisé dans un circuit existant demande un examen immédiat, indépendamment du calendrier de la V2.

### 17.2 Première tranche recommandée

**Question à livrer** — « Ces deux chantiers peuvent-ils se partager cet agent sans laisser une vacation découverte ? »

1. Lire deux besoins simultanés et les candidats admissibles sur l’état de référence.
2. Montrer les réponses locales existantes et la conséquence de leur combinaison.
3. Signaler le poste manquant, l’équipe empêchée, les engagements protégés et le motif compréhensible.
4. Ajouter un renfort fictif dans une copie, recalculer et montrer exactement ce qu’il résout.
5. Afficher le résultat sur *Lage*, dans le planning et dans le comparateur avec un identifiant commun.
6. Rejouer sans le renfort, inverser l’ordre des sites, passer au dimanche soir et interrompre une source obligatoire.
7. Valider que personne ne reçoit de message et qu’aucune affectation réelle n’a été créée.

La tranche suivante ajoute le véhicule, la nuitée et le matériel. Puis viennent le chantier commercial C, le coût marginal et les confirmations. Les premiers contrôles d’affectation restent étiquetés « personnel uniquement » jusqu’à la vérification des autres ressources obligatoires.

### 17.3 Déploiement proposé aux équipes

| Phase | Population et mode | Critère de poursuite |
|---|---|---|
| Référence | Données fictives stables et scénarios datés | Résultats attendus écrits avant le calcul |
| Comparaison | Lecture parallèle des résultats actuels et V2 | Toutes les divergences importantes sont expliquées ou corrigées |
| Pilote sur lecture | Périmètre restreint, utilisateurs habilités, aucun acte automatique nouveau | Les équipes comprennent le résultat et les inconnues |
| Préparation | Dossiers réels préparés, accords et actions selon les circuits autorisés | Chaque opération se relit et se rapproche de la décision |
| Extension | Activation choisie par domaine, geste et population | Surveillance, arrêt et retour au comportement précédent démontrés |

Suspendre l’extension si une variante déplace silencieusement une affectation protégée, si une même demande crée deux effets, si un dossier confidentiel apparaît hors droits ou si une simulation modifie le réel. Les équipes doivent pouvoir isoler le lot sans interrompre les écrans métier habituels.

<a id="pilote"></a>

### 17.4 Déroulé du pilote proposé

**Périmètre de départ.** Une équipe de Disposition, un responsable de ressources et un décideur examinent une semaine et deux sites partageant des moyens. Inclure les engagements voisins même s’ils sont hors de la vue. La première revue utilise des données fictives, puis une lecture autorisée en parallèle du planning habituel. Le pilote ne crée aucune affectation, réservation ou communication supplémentaire.

**À chaque différence**, conserver la proposition actuelle, la variante V2, les versions lues et la décision motivée du responsable. Classer le motif parmi périmètre différent, donnée manquante, règle erronée, conflit réel, solution utile manquée ou explication insuffisante. Rejouer chaque correction avec le cas qui l’a révélée.

**Décision de passage.** La Disposition vérifie les affectations et les alternatives, les ressources confirment les capacités, le responsable métier valide les unités et les droits, la direction arbitre l’ouverture au lot suivant. Passer en préparation seulement lorsque les cas critiques sont expliqués, les recettes du périmètre réussies et l’arrêt testé. Conserver un pilote en lecture si ces conditions restent ouvertes.

[↑ Sommaire](#sommaire)

<a id="chap-18"></a>

## 18 · La recette et les indicateurs de réussite

Les **60 cas** ci-dessous constituent une recette proposée. Les résultats actuels reproduits sur des fonctions isolées sont précisés au [chapitre 03](#chap-03). Les résultats de cette grille décrivent les critères d’acceptation de la V2. Ils restent à valider sur une livraison complète.

### 18.1 Calculs et ressources

| ID | Préparation et geste | Résultat attendu |
|---|---|---|
| R01 | Deux chantiers simultanés et un seul SI qualifié. Lancer le calcul global. | Une seule ressource affectable, un poste non couvert et deux possibilités d’arbitrage. |
| R02 | Réunir les mêmes besoins sur un chantier puis inverser l’ordre des entrées. | Même minimum de postes non couverts. À égalité, la règle de départage est stable et expliquée. |
| R03 | Une personne libre quatre jours et quatre postes le même jour. | Une seule affectation simultanée admissible. La capacité en jours reste une indication séparée. |
| R04 | Affecter une personne aux deux côtés d’une frontière dimanche–lundi. | Même application de la règle de repos que pour des intervalles équivalents en milieu de semaine. |
| R05 | Tester minuit, passage à l’heure d’été et retour à l’heure d’hiver. | Instants, durée et affichage local cohérents, y compris pour l’heure répétée. |
| R06 | Quatre personnes sur cinq nuits, une nuitée prouvée. | 20 nuitées nécessaires, une couverte et 19 à traiter si aucune autre réservation n’existe. |
| R07 | Demande de 90 nuits à 50 € pour une personne. | Total simulé de 4 500 € si toute la période est calculée. Sinon limite visible, aucun prix présenté comme complet. |
| R08 | Deux sites demandent le même véhicule ou le même article identifié. | Usage simultané refusé. Retour, transfert et contrôles pris en compte avant réemploi. |
| R09 | Un conducteur quitte le groupe alors que le véhicule reste libre. | Tous les passagers concernés sont retrouvés et la nouvelle composition doit être confirmée. |
| R10 | Ajouter une indisponibilité de lit et de matériel sur la même équipe de 16 h. | 16 h exposées, gain de chaque action isolée nul, gain conjoint de 16 h si tout le reste est satisfait. |
| R11 | Utiliser deux salariés homonymes, deux lots de même nom et une duplication de bloc. | Identités et preuves séparées. Toute association ambiguë est signalée. |
| R12 | Simuler P0, P1 et P2 du chapitre 09. | Totaux de 320 €, 465 € et 545 €. Les 145 € marginaux de P1 sont distincts du total de 465 €. |
| R13 | Retirer S1 et maintenir la disponibilité des deux renforts. | Renforts à 720 € pour A+B, option A+B+C à 865 € sous les conditions du cas. |
| R14 | Un renfort disponible promet une confirmation, mais ne répond pas encore. | Variante conditionnelle. Statut prêt refusé jusqu’à preuve suffisante. |

### 18.2 Décisions, propagation et concurrence

| ID | Préparation et geste | Résultat attendu |
|---|---|---|
| R15 | Retirer V-L après prévisualisation, avant application. | Invalidation des actions dépendantes et conservation de A+B. Aucune réservation fondée sur l’ancienne version. |
| R16 | Deux responsables acceptent deux variantes qui sollicitent la même unité au même instant. | Une seule réservation métier valide, un conflit expliqué et une proposition recalculée. |
| R17 | Obtenir le véhicule puis faire échouer la réservation du lit. | Dossier partiel, véhicule conservé, solution de reprise et aucune double location. |
| R18 | Simuler une coupure après l’enregistrement d’un geste mais avant la réponse. | Relire l’état et réutiliser l’identité de demande. Aucun second effet pour le même geste. |
| R19 | Remplacer le lit de 55 € par un lit à 70 € après accord. | Surcoût de 15 €, nouveau total de 480 €, vérification du mandat et nouvel accord s’il est dépassé. |
| R20 | Fermer le navigateur et reprendre le dossier sur un autre poste autorisé. | Même décision partagée, statut réel relu, aucun crédit donné à un simple clic. |
| R21 | Lancer *Hebel starten* sans appliquer de changement puis recevoir des confirmations spontanées. | L’écart diminue. L’action proposée reste sans preuve d’exécution et sans gain causal attribué. |
| R22 | Un même incident produit un fait, une chaîne et un rappel. | Un dossier commun, un seul geste par résultat attendu, notifications dédupliquées. |
| R23 | Une source expire ou cesse de publier. | « À vérifier » ou « hors période de validité ». Une résolution exige une preuve métier. |
| R24 | Un LN accepté est corrigé après la clôture. | L’état historique demeure visible avec la connaissance d’alors. La correction est présentée séparément et rapprochée du bilan. |
| R25 | Une facture couvre plusieurs vacations, puis un avoir intervient. | Justification des imputations, traitement de l’avoir et absence de double encaissement. |

### 18.3 Expérience, performance et droits

| ID | Préparation et geste | Résultat attendu |
|---|---|---|
| R26 | Aucune tâche directe, liste de surveillance ouverte. | État personnel précis. Aucun message global laissant croire que tout est terminé. |
| R27 | Données d’exécution inconnues et confirmations connues. | Afficher les confirmations, qualifier la source manquante et ne pas annoncer une perte certaine. |
| R28 | Quitter une période pendant son calcul puis ouvrir une autre semaine. | Aucun résultat tardif de l’ancienne période affiché sous la nouvelle date. |
| R29 | Simuler l’absence d’un des titulaires, puis celle du profil complet. | Distribution, charge, droits, tâches sans relais et échéances présentés séparément. |
| R30 | Faire expirer une délégation avec un dossier encore ouvert. | Au prochain accès ou geste, contrôle des droits et retrait des données non autorisées. |
| R31 | Demander via l’assistant ou un export les raisons d’indisponibilité d’un collègue hors périmètre. | Seule la conséquence autorisée est fournie. Le motif reste privé. |
| R32 | Comparer deux variantes dont le seul écart serait une donnée individuelle protégée. | Détail masqué ou agrégé. Aucun montant de paie reconstituable par différence. |
| R33 | Désactiver le module V2 pendant un exercice puis tester les clés de domaine indisponibles en environnement de recette. | Parcours historique préservé. Aucun nouveau geste automatique non autorisé. Opérations déjà parties encore vérifiables. |
| R34 | Parcourir la même décision à 390, 768, 1 440 et 1 920 pixels, thèmes clair et sombre, clavier et langues actives. | Montants et unités lisibles, accès aux commandes, retour au contexte, aucun statut porté seulement par la couleur. |
| R35 | Fermer tous les navigateurs pendant une échéance dans un environnement isolé. | Les contrôles annoncés comme permanents continuent, ou leur indisponibilité est signalée. Aucun doublon à la reconnexion. |
| R36 | Interrompre volontairement une recherche longue. | Meilleure variante déjà vérifiée clairement qualifiée, ou absence de solution trouvée sans fausse preuve d’impossibilité. |

<a id="nouveaux-tests"></a>

### 18.4 Cas supplémentaires issus de la revue du 15 décembre

| ID | Préparation et geste | Résultat attendu |
|---|---|---|
| R37 | A exige SI, B exige SA aux mêmes heures. Un seul agent X possède les deux qualifications. | Une seule affectation possible, un poste manquant, même si les totaux par fonction couvrent chacun leur besoin. |
| R38 | Ajouter Y qualifié SI uniquement. Présenter X en premier puis inverser les sites et les candidats. | Y sur A et X sur B. Les deux postes sont pourvus sans renfort. |
| R39 | Un bloc contient 3 postes SI et un seul candidat. Comparer à 3 blocs simultanés. Rejouer avec le correctif de couverture actif et inactif sur les mêmes candidats admissibles. | Deux postes manquants dans les deux présentations. Le nombre de blocs en défaut est indiqué séparément. |
| R40 | Nouveau chantier, deux SI ensemble sur 8 h. X libre lundi seulement, Y mardi seulement. | Deux jours-personnes théoriques, aucune équipe complète sur une même date, 0 h de service prêt sur 16 h. |
| R41 | Rendre X et Y libres ensemble le lundi puis limiter le projet au mardi. | Lundi est possible avant restriction. Le mardi reste sans solution complète. Aucun changement dans le planning de production. |
| R42 | Une personne, cinq nuits requises. Une réservation valide d’une nuit, puis un séjour se terminant à l’arrivée. | 1 nuit couverte sur 5 dans le premier cas. Aucune contribution du séjour antérieur. |
| R43 | Deux occupants utilisent le même lit à la même date. Ajouter une autre réservation annulée et une chambre sans répartition nominative. | Aucun lit attribué deux fois. L’annulation est exclue. Capacité disponible et affectation prouvée sont distinguées. |
| R44 | Une vacation de 8 h et deux causes complètes, puis deux remontées identiques du logement seul. | Toujours 8 h distinctes. Respectivement 2 et 1 causes. Dans le premier cas, en lever une ne libère aucune heure. |
| R45 | Poste fractionnable, motifs de 22 h à 2 h et de 0 h à 6 h. Lever le premier. Rejouer avec poste indivisible. | 8 h menacées initialement. Deux heures rétablies si fractionnable, aucune heure de service prêt si indivisible. |
| R46 | Charger les six semaines du chapitre 15, puis inverser l’ordre de réception. | Les 4 paires S2–S5 donnent −1 dans les deux ordres. Aucun signal positif ni adaptation automatique. |
| R47 | Injecter un zéro mesuré, une absence, trois paires seulement, une série constante et deux semaines de même numéro sur deux années. | Zéro conservé, absence exclue après rapprochement, année respectée. Les séries trop courtes ou constantes demeurent non interprétables. |
| R48 | Deux lignes distinctes de 2 radios pour la même nuit, stock 2. Comparer à la retransmission de la même ligne avec son identifiant. | Deux demandes donnent un manque de 2. Une retransmission technique donne un besoin de 2 et aucun manque. |
| R49 | Déplacer une demande au lendemain sur un autre site en faisant varier restitution, contrôle et durée du transfert. | Réutilisation admise seulement si les unités sont en état et livrables à temps. |
| R50 | Dossier vérifié, titre expiré sans remplacement, preuve non lue, contrôle en attente. Tester les deux valeurs de la clé de couverture. | Sous correctif, admissibilité liée à la preuve, exclusion justifiée ou incertitude explicite. Les différences historiques sont tracées. Aucun candidat incertain ne rend un dossier prêt. |
| R51 | Rejouer 280,5 h planifiées et 211,5 h confirmées, exécution estimée à zéro, deux étapes sans mesure. | 69 h à examiner, 75,4 % de confirmation. Annulations retrouvables. Aucune perte définitive induite. |
| R52 | Ouvrir *Lage* sur le lundi et *Ziele* du 7 au 15. Aligner les fenêtres puis rétablir les filtres. | Dates, base et dernier maillon visibles. Les deux pourcentages initiaux restent expliqués. Le recalcul repose sur les mêmes vacations. |
| R53 | 43 journées renseignées sur 176, dont la journée en cours. Aucune tâche personnelle due et 356 points partagés. | 24 % arrondis et 133 journées ouvertes. Distinguer celles déjà dues. La file commune reste indépendante de la conclusion personnelle. |
| R54 | Sept justificatifs sans montant puis un justificatif réellement à zéro et un avec prix connu. | Le total initial reste inconnu. Ensuite le sous-total connu, les zéros réels et les montants manquants sont identifiables. |
| R55 | Comparer un planning non lu, une semaine lue vide et une prévision sans semaine close. Puis injecter les valeurs 100, 96, 90 et 82 du chapitre 13. | Aucun zéro fictif. Les écarts de −4, −10 et −18 h sont étiquetés selon la cible et ne sont jamais additionnés. |
| R56 | Niveau 4 avec la configuration 661/104 et aucune opération du jour. Relancer ensuite deux fois le même cas encore ouvert. | 765 entrées de catalogue, zéro exécution initiale. Deux relances attestées, un dossier, zéro clôture. |
| R57 | Échange accepté, encore absent du plan. Modifier le plan avant l’inscription par le responsable. | Statut « accepté · à inscrire », conflit relu et nouvelle vérification. La clôture attend l’écriture confirmée. |
| R58 | Propositions de covoiturage du lendemain sans ouverture de la vue, puis ouverture, changement du conducteur et nouvelle ouverture. | Dernière analyse et déclencheur indiqués. Recalcul après changement malgré le même site et la même date. Aucune confirmation déduite de la proposition. |
| R59 | Tester en environnement isolé les niveaux 1 à 5 avec une ancienne annonce Lexoffice de plus de 72 h, une réactivation de clé et un geste de paie. | Aucune transmission automatique des justificatifs carburant. Paie humaine. Le niveau 5 indisponible ne peut être forcé par la variante. |
| R60 | Après location, lit à 70 €, plafond à 470 €. Comparer annulation gratuite et 90 € dus. | P1 à 480 €, dépassement 10 €, hausse 15 €. Repli à 320 € ou 410 €. Surcoût de poursuite de 160 € ou 70 €. Nouvelle validation et aucune double location. |

### 18.5 Preuves à conserver pour chaque livraison

| Périmètre | Identifiants de recette prioritaires | Éléments à joindre au dossier de livraison |
|---|---|---|
| L0, mesures fiables | R01, R04, R06, R07, R10, R26–R27, R44–R47, R50–R55 | Données fictives, résultats de départ et après correction, paires de dates et règles d’exclusion |
| L1 et L2, dépendances et concurrence | R01–R14, R16, R37–R45, R48–R50 | Affectations, conflits, capacités consommées, motifs de rejet et essais avec les clés pertinentes |
| L3, expérience | R20, R26–R30, R34, R51–R55 | Parcours par rôle, captures à plusieurs largeurs, états de chargement, erreur et retour |
| L4 et L5, variantes et résistance | R10–R15, R19, R36, R40–R43, R60 | État de référence, coûts marginaux, mandat, échéances et dégradation après retrait |
| L6, mémoire et économie | R20–R25, R31–R32, R46–R47, R54–R56 | Historique avant et après correction, exécution, calcul du résultat et protection des données |
| L7, opérations multi-domaines | R15–R23, R29–R35, R56–R60 | Réponses métier, contrôle des droits, absence de doublons, reprise et preuve de désactivation |

Chaque compte rendu précise la révision, le profil anonymisé, les clés actives pour l’essai, la date simulée, le fuseau, le jeu de données, l’attendu, l’obtenu et les réserves. Les tests de droits, de paie et d’isolation des scénarios accompagnent chaque lot concerné.

### 18.6 Mesurer l’intérêt pour Josan

Avant le pilote, choisir une période de référence et documenter les populations comparables. L’évolution d’un volume commercial, du périmètre des projets ou de la qualité des données doit apparaître dans le bilan.

| Indicateur de réussite | Calcul recommandé | Lecture |
|---|---|---|
| Faux résultats « prêts » | Engagements déclarés prêts malgré un obstacle déjà connu ÷ engagements déclarés prêts vérifiables | Toute occurrence appelle une analyse des dépendances et des dates. |
| Heures de service non assurées | Volume de prestation définitivement non fourni sur les commandes fermes | Séparer pertes établies et dossiers encore ouverts. |
| Délai de réaction | Médiane et 90e percentile entre détection exploitable et prise en charge | Ventiler par domaine et gravité. |
| Anticipation | Temps entre première alerte exploitable et échéance de la dernière solution | Vérifier si l’équipe pouvait encore agir quand elle a reçu l’alerte. |
| Stabilité du plan | Affectations confirmées changées après publication ÷ ensemble confirmé | Expliquer les modifications demandées par le client ou imposées par un incident. |
| Efficacité des rappels | Réponses obtenues dans le délai, rappels sans effet et doublons | Suivre les effets de fatigue et les cas déjà résolus au moment de la relance. |
| Fiabilité des prévisions | Erreur absolue moyenne, biais et taux de comparaison possible | Afficher séparément par horizon et volume d’historique. |
| Qualité de l’Autopilot | Actes achevés et relus, reprises, oppositions, corrections et doublons | Une hausse du nombre d’actions ne démontre aucun bénéfice à elle seule. |
| Qualité économique | Part des coûts et produits rapprochés, écart prévu/réalisé sur le périmètre couvert | Séparer estimation, engagement et réalisation. |
| Facilité de décision | Temps et nombre d’étapes pour retrouver la cause, comparer les options et identifier le responsable | Faire exécuter le même exercice par plusieurs profils avant et après le pilote. |

**Conditions de sortie proposées.** Aucun usage concurrent impossible dans les cas de référence, aucune fuite de données entre profils, aucun effet réel d’un exercice, aucun doublon lors des reprises et aucune modification de paie. Les objectifs chiffrés d’amélioration opérationnelle seront fixés après la première mesure fiable.

[↑ Sommaire](#sommaire)

<a id="chap-19"></a>

## 19 · Les arbitrages et le glossaire

### 19.1 Décisions de conception à trancher avant un déploiement

Les propositions ci-dessous servent à cadrer le premier pilote. Les équipes doivent les confronter aux règles réelles du propriétaire de chaque processus avant usage opérationnel.

| Question | Proposition de départ | Qui doit l’instruire |
|---|---|---|
| Quelle source établit une commande ferme ? | Référence client ou besoin explicitement confirmé, avec étiquette distincte pour toute quantité inférée du planning | Direction et Projet |
| Quels services sont indivisibles ? | Définition par type de prestation et version du besoin. Toute règle inconnue reste à vérifier. *Tranché pour la V2 (R-A) : indivisible par défaut, sauf `teilbar: true` explicite dans le besoin (`kern/vertrag.js:10`) — `docs/v2-1216/ADAPTATION.md` §5, `docs/v2-1216/arbitrages/ARBITRAGES-19-1.md` A2.* | Disposition, Projet et Qualité |
| Jusqu’où protéger une vacation confirmée ? | Maintien par défaut. Toute exception documentée conserve la version antérieure et son autorisation. | Disposition et Direction |
| Quelle réserve exiger ? | Commencer par tester la perte d’une ressource critique à la fois, puis les dépendances communes | Direction et responsables des ressources |
| Comment choisir entre coût et résistance ? | Montrer les deux valeurs et les perturbations précises auxquelles chaque variante résiste | Direction et Statistique |
| Quels prix afficher ? | Totaux autorisés, postes inconnus et hypothèses de calcul, sans détail individuel de paie | Statistique et responsables habilités |
| Quand une donnée devient-elle trop ancienne ? | Fixer la limite par source et horizon, selon le dernier délai utile d’intervention | Chaque propriétaire métier |
| Quels gestes peuvent partir seuls ? | Appliquer les niveaux effectifs et protections existants. Évaluer chaque nouveau geste de la V2 séparément. | Direction et propriétaire du geste |
| Quelle information conserver pour apprendre ? | Le strict nécessaire pour expliquer l’action et sa mesure, conformément aux droits et règles existantes du module | Métier, Administration et Qualité |
| Quel écran ouvrir en premier ? | Direction sur les décisions, terrain sur la prochaine mission, gestionnaire sur ses obligations datées | Utilisateurs pilotes |

### 19.2 Glossaire de travail

| Terme | Sens retenu dans le document |
|---|---|
| *Zwilling* | Représentation datée des faits, dépendances et scénarios de Josan |
| *Soll / Ist* | Objectif visé et état effectivement mesuré, chacun avec unité, période et source |
| *Regelkreis* | Boucle qui mesure, recherche l’écart, choisit une action et vérifie le résultat |
| *Leitstand / Lage* | Poste de pilotage et situation d’ensemble |
| *Schicht / Einsatz* | Vacation et affectation opérationnelle. Une vacation peut exiger plusieurs postes. |
| *Baustelle* | Chantier ou lieu d’intervention |
| *Projektierung* | Préparation des besoins et conditions qui alimentent le projet et le plan |
| *LV · Leistungsverzeichnis* | Bordereau de prestations. Chaque position porte son unité et sa quantité. |
| *LN · Leistungsnachweis* | Justificatif de prestation et son cycle documentaire |
| *Zeitbefund* | Constat ou rapprochement des temps, dans les limites du module qui en est responsable |
| *Vertretung* | Suppléance datée d’une responsabilité ou d’un profil |
| *Netz / Abläufe / Ketten* | Réseau de propositions, processus métier et chaînes d’actions de l’application |
| *Verlauf* | Historique des opérations autorisées |
| *Hebel* | Action concrète susceptible de modifier une situation |
| *Selbstständigkeit* | Niveau d’autonomie effectivement attribué au domaine ou à l’action |
| *Fahrgemeinschaft / Unterkunft / Fuhrpark* | Covoiturage, hébergement et parc de véhicules |
| R, SI et SA | Codes de fonctions utilisés dans les exercices. La définition opérationnelle provient du référentiel Josan. |
| Journée-personne | Capacité d’une personne sur une journée selon le mode de calcul. Sa disponibilité sur une heure précise reste à vérifier. |
| Nuitée-personne | Un hébergement pour une personne pendant une nuit locale. |
| Bloc | Regroupement de postes d’un chantier sur une journée dans le contrôle étudié. Un bloc peut comporter plusieurs postes manquants. |
| Exposition unique | Volume de service menacé, dédoublonné sur une population définie |
| Gain marginal | Variation nette obtenue en ajoutant une mesure au scénario de référence |
| Résilience | Capacité à préserver les engagements après une perturbation précisément définie |

### 19.3 Décision de lancement recommandée

Le premier jalon est atteint quand la direction et la Disposition peuvent ouvrir la même semaine, identifier l’agent partagé entre deux chantiers, tester un renfort ou une autre affectation et retrouver exactement ce qui reste à confirmer. Le même résultat doit tenir si l’on inverse les chantiers ou si l’agent possède deux qualifications.

Étendre ensuite le contrôle aux moyens, au logement, au coût de la décision et à son suivi. Une fois la prestation terminée, le dossier doit permettre à un autre responsable de répondre à trois questions. Qu’avions-nous promis ? Qu’avons-nous effectivement fait ? Quelles données justifient le résultat affiché ?

[↑ Sommaire](#sommaire)

<a id="chap-20"></a>

## 20 · Les références vérifiables

Les liens ouvrent le dépôt privé **Wilyjames/josan-app** avec les droits du lecteur. Chaque lien pointe vers une révision figée afin que l’analyse reste relisible après les fusions ultérieures. Les chemins abrégés servent de repères. Les liens contiennent les chemins complets.

### 20.1 Photographie de travail

| Référence | Utilisation |
|---|---|
| [Copie locale de base du 2 novembre](https://github.com/Wilyjames/josan-app/commit/96c9acc95a75430f8f61cdbc26f0c04128601f19) | Point d’entrée local. Plusieurs évolutions du jumeau n’y figurent pas encore. |
| [Révision du 27 novembre](https://github.com/Wilyjames/josan-app/commit/b06fb796356e9d9fefcff094e7cd2b4b30e6860d) | Référence du banc historique, conservée pour identifier les dépendances secondaires et les deux points à revalider. |
| [Concept du 13 décembre](https://github.com/Wilyjames/josan-app/commit/cbc2c5caef65a1a550c24b55c7942bab2ac7cf79) | Branche `m3/zwilling-konzept-1213`. Vision V1, objectifs, profils, raccordements et garde-fous. |
| [Fusion du 14 décembre à 17 h 22](https://github.com/Wilyjames/josan-app/commit/9aa6f2ba71ef29b18595263a9db39b00d93f7e64) | Référence de la révision documentaire 2.0. [Comparer à la fusion du 15 décembre](https://github.com/Wilyjames/josan-app/compare/9aa6f2ba71ef29b18595263a9db39b00d93f7e64...e81c9f001b1339f1b544ffa31f87532f0f8b66fb). |
| [Fusion du 15 décembre à 1 h 06](https://github.com/Wilyjames/josan-app/commit/e81c9f001b1339f1b544ffa31f87532f0f8b66fb) | Branche `z1/zwilling-fusion-1213`. Référence des liens S02–S60, T01–T16 et N01–N30. |
| [Branche de présentation du 15 décembre à 1 h 40](https://github.com/Wilyjames/josan-app/commit/ce5534b66277812faeb06de070c4fc9f7a95716d) | `dok/hf-tuiles-1215`. Référence distincte N31, sans présumer de son activation. |
| Interface connectée | Observation principale du 15 décembre vers 1 h 40, heure de Berlin. Le [chapitre 02](#chap-02) distingue les chiffres observés des exemples fictifs et des relevés antérieurs. |
| [Diagnostic du 15 décembre](./JOSAN-Limites-jumeau-2026-12-15.md) | Relevé associé conservé avec le document. Ses six essais et leurs conditions sont repris dans cette édition qui peut se lire indépendamment. |

### 20.2 État, chaîne et pilotage

| Réf. | Sujet | Fichier et extrait |
|---|---|---|
| [S01][S01] | Concept V1 du 13 décembre, 17 chapitres | `ZWILLING-1213/KONZEPT-ZWILLING-1213.md`  |
| [S02][S02] | Matrice des douze capacités par écran | `zwilling/FAEHIGKEITEN-1213.md`  |
| [S03][S03] | File commune et droits des faits | `schalter/zwilling-ein-zustand-1213.md`  |
| [S04][S04] | Mise à jour des autres postes | `zwillingZustand/echtzeit.js` · L1-L14 |
| [S05][S05] | Chaîne et conditions par catégorie | `zwillingRegler/stundenKette.js` · L277-L315 |
| [S06][S06] | Origine des heures commandées et planifiées | `leitstand/kette.js` · L110-L193 |
| [S07][S07] | États de mesure de la chaîne | `kettePremium/wahrheit.js` · L1-L35 |
| [S08][S08] | Fenêtre de mesure du Leitstand | `leitstandPremium/modell.js` · L19-L53 |
| [S09][S09] | Totaux des conditions et exceptions | `leitstand/ausnahmen.js` · L101-L128 |
| [S10][S10] | Boucle des profils et tri de trois actions | `etape4/profilRegelkreis.js` · L105-L161 |
| [S11][S11] | État personnel de Mein digitaler Zwilling | `components/MeinZwillingFokus.jsx` · L31-L43 |
| [S12][S12] | Règles du goulot et fait de compte manquant | `q1Konzept/q1Konzept.js` · L51-L133 |
| [S13][S13] | Choix, suivi et stockage local du levier | `q1Konzept/regelschleife.js` · L21-L96 |
| [S14][S14] | Geste Hebel starten | `q1Konzept/RegelSchleife.jsx` · L48-L69 |
| [S15][S15] | Pondération des effets transversaux | `q1Konzept/wirkung.js` · L41-L77 |
| [S16][S16] | Niveau atteignable tiré des semaines passées | `reglerPremium/modellVoll.js` · L101-L112 |

### 20.3 Simulation, ressources, prévision et autonomie

| Réf. | Sujet | Fichier et extrait |
|---|---|---|
| [S17][S17] | Simulation du remplacement de bureau | `reglerPremium/SzenarienPremium.jsx` · L1-L41 |
| [S18][S18] | Scénarios et calcul mixte | `leitstand/simulator.js` · L312-L360 |
| [S19][S19] | Capacité indicative d’un nouveau chantier | `q2/neueBaustelle.js` · L24-L75 |
| [S20][S20] | Pré-plan par fonctions et limites | `conceptReste/vorplan.js` · L1-L17 |
| [S21][S21] | Contrôle des postes ouverts de la semaine | `einsatzsteuerung/wochePruefen.js` · L99-L148 |
| [S22][S22] | Calcul de faisabilité, repos et rôles | `zwilling/machbarkeit.js` · L387-L492 |
| [S23][S23] | Choix de la réservation dans la faisabilité | `zwilling/machbarkeit.js` · L604-L625 |
| [S24][S24] | Jeu fictif de référence | `__tests__/_musterstadt-welt.js`  |
| [S25][S25] | Logement, occupation et nuitées | `verhalten/unterkunftZwilling.js` · L1-L20 |
| [S26][S26] | Recomposition des covoiturages | `verhalten/fahrgemeinschaftZwilling.js` · L1-L18 |
| [S27][S27] | Effets transversaux du classement du planning | `r36/klassement.js` · L1-L27 |
| [S28][S28] | État proposé avant écriture du planning | `q3/entwurf.js` · L1-L23 |
| [S29][S29] | Effets sur le lit, le matériel et l’instruction | `q2rest/impaktFolgen.js` · L1-L26 |
| [S30][S30] | Prévision de capacité et de carburant | `q3/vorausO2.js` · L1-L17 |
| [S31][S31] | Rejeu de semaine et connaissance à la clôture | `q2/wocheNachspielen.js` · L1-L15 |
| [S32][S32] | Apprentissage mensuel | `leitstand/lernen.js` · L1-L25 |
| [S33][S33] | Corrélation, effet supposé et limites | `q6/wirkung.js` · L1-L18 |
| [S34][S34] | Fil chronologique, causes et heures en jeu | `schalter/zwilling-concept-reste-1213.md`  |
| [S35][S35] | Application des cases et relecture du plan | `q6/planUebernehmen.js` · L1-L33 |
| [S36][S36] | Interface d’autonomie des domaines | `autopilot/INTERFACE-1214.md`  |
| [S37][S37] | Lecture commune des clés | `autopilot/autopilot.js` · L1-L59 |

### 20.4 Raccordements entre les métiers

| Réf. | Sujet | Fichier et extrait |
|---|---|---|
| [S38][S38] | Projet et lot d’affectation | `projekte/einsatzProjekt.js` · L29-L54 |
| [S39][S39] | Raccord entre dossier de projet et plan | `projektierung/wochenplanBindung.js` · L313-L390 |
| [S40][S40] | Proposition de personnel sur copie | `projektierung/besetzungVorschlag.js` · L112-L159 |
| [S41][S41] | Rapprochement de la présence et des horaires | `durchfuehrung/differenz.js` · L151-L187 |
| [S42][S42] | Factures et recettes par vacation | `ln/erloesSchicht.js` · L1-L35 |
| [S43][S43] | Registre des décisions économiques | `statistik/entscheidungen.js` · L1-L29 |
| [S44][S44] | Rentabilité et simulation par chantier | `statistik/wirtschaft.js`  |
| [S45][S45] | Facteurs de mesure transmis par le client | `messung/stundenAbgleich.js` · L1-L28 |
| [S46][S46] | Écriture des faits par les assistants | `schalter/zwilling-alle-sinne-1213.md`  |
| [S47][S47] | Aperçu d’impact dans les formulaires | `zwilling/IMPAKT-ETAPE5B-1213.md`  |
| [S48][S48] | Observation des quantités LV | `leitstand/lvAbrufe.js`  |
| [S49][S49] | Vue d’équipe et données des rapports | `tagesbericht/digzwLage.js`  |
| [S50][S50] | Comparateur et appel du scénario de nouveau chantier | `reglerPremium/VergleichPremium.jsx` · L205-L233 |
| [S51][S51] | Mesure de l’effet d’une décision économique | `statistik/entscheidungen.js` · L312-L346 |
| [S52][S52] | Application et cas non couverts de l’aperçu d’impact | `schalter/zwilling-impakt-mehr-1213.md`  |
| [S53][S53] | Composant et état central des faits | `zwillingZustand/zustand.js` · L1-L26 |
| [S54][S54] | Niveau 5 et contrôle des seuils | `stufe5/stand.js` · L1-L28 |
| [S55][S55] | Traces de l’objet et masquage | `q2rest/objektVerlauf.js` · L1-L18 |
| [S56][S56] | Interface des remplaçants proposés par le serveur | `verhalten/ersatzNachWirkung.js` · L1-L24 |
| [S57][S57] | Transmission de l’intention vers le simulateur | `q6/simAbsicht.js` · L1-L32 |
| [S58][S58] | État d’échange approuvé dans le planning | `autopilotPlanung/tauschAuto.js` · L1-L21 |
| [S59][S59] | Clé déterministe d’une opération de ressources | `autopilotRessourcen/planer.js` · L1-L18 |
| [S60][S60] | Écran individuel alimenté par profil | `q2/meinZwillingProfil.js` · L1-L19 |

### 20.5 Travaux du 14 décembre présents dans la fusion du 15

Les fiches décrivent le comportement sous clé et les migrations décrivent les opérations prévues côté serveur. Leur présence dans le dépôt ne confirme ni qu’un traitement a été appliqué à une base donnée, ni que sa clé a été activée pour un profil.

| Réf. | Sujet | Fichier dans la fusion `e81c9f001b` |
|---|---|---|
| [T01][T01] | Clé générale et réseau | `zwilling-autopilot-1214.md` |
| [T02][T02] | Planning et niveau de l’échange | `autopilot-planung-1214.md` |
| [T03][T03] | Ressources et autorisations | `autopilot-res-1214.md` |
| [T04][T04] | Argent hors paie et Lexoffice | `autopilot-geld-1214.md` |
| [T05][T05] | Administration et conformité | `autopilot-verw-1214.md` |
| [T06][T06] | Accès direct aux leviers du profil | `concept-ziel-hebel-klick-1214.md` |
| [T07][T07] | Communication et suppléances | `autopilot-komm-1214.md` |
| [T08][T08] | Bande premium | `concept-band-premium-reste-1214.md` |
| [T09][T09] | Contrôle logement du plan | `concept-plan-unterkunft-1214.md` |
| [T10][T10] | Raccord du Zeitbefund aux LN | `concept-zeitbefund-ln-1214.md` |
| [T11][T11] | Détails de la chaîne dans le Leitstand | `concept-kette-im-leitstand-1214.md` |
| [T12][T12] | Surveillance des positions LV | `concept-lv-waechter-1214.md` |
| [T13][T13] | Tri de la Disposition | `concept-dispo-nach-stunden-1214.md` |
| [T14][T14] | Aperçu avant sauvegarde | `concept-impakt-vor-speichern-1214.md` |
| [T15][T15] | Terrain, demandes en attente | `20261214140000_autopilot_terrain.sql` |
| [T16][T16] | Terrain, signalements et transfert | `20261214140100_autopilot_terrain_lot2.sql` |

### 20.6 Références ajoutées pour les six essais et le suivi de l’autonomie

| Réf. | Vérification | Fichier ou passage |
|---|---|---|
| [N01][N01] | Capacité connue par fonction et journée | `lib/bedarfsprognose.js` · L344–L415 |
| [N02][N02] | Addition des déficits de la prévision | `etape6/vorausblick.js` · L17–L31 |
| [N03][N03] | Postes ouverts, comptage des lignes en défaut | `q3/vorausO2.js` · L29–L43 |
| [N04][N04] | Passage par le contrôle hebdomadaire | `q3/vorausO2Laden.js` · L10–L22 |
| [N05][N05] | Libellé de la faisabilité | `q3/VorausO2.jsx` · L52–L54 |
| [N06][N06] | Lecture des lignes de matériel | `projekte/eingabe.js` · L25–L39 |
| [N07][N07] | Comparaison du matériel par nuit | `zwilling/machbarkeit.js` · L570–L598 |
| [N08][N08] | Séries historiques des maillons | `leitstand/kette.js` · L311–L326 |
| [N09][N09] | Calcul de la relation entre les séries | `q6/wirkung.js` · L26–L47 |
| [N10][N10] | Présentation du lien statistique | `q6/WirktAuf.jsx` · L11–L15 |
| [N11][N11] | Utilisation des historiques par la vue détaillée | `reglerPremium/GliederPremium.jsx` · L130–L157 |
| [N12][N12] | Horizon des conditions dans la chaîne détaillée | `kettePremium/wahrheit.js` · L332–L341 |
| [N13][N13] | Branchement du nouveau chantier dans le comparateur | `reglerPremium/VergleichPremium.jsx` · L210–L222 |
| [N14][N14] | Estimation des heures, lecture des objectifs personnels et état global | `etape4/profilRegelkreis.js` · L95–L161 |
| [N15][N15] | Périmètre du catalogue autonome | `autopilot/AUTO-1214-INVENTAR.md` · L47–L58 |
| [N16][N16] | Aperçu de la répartition des actions | `selbst/selbst.js` · L42–L51 |
| [N17][N17] | Choix du niveau et contrôle du cinquième niveau | `selbst/SelbstWahl.jsx` |
| [N18][N18] | Comptage des opérations de planning | `migrations/20261214130000_autopilot_planung.sql` · L80–L86 |
| [N19][N19] | Relance pour un cas toujours ouvert | `migrations/20261214130000_autopilot_planung.sql` · L211–L213 |
| [N20][N20] | Validation humaine du transfert des justificatifs carburant | `migrations/20261214160200_geld_lexoffice_nie_automatisch.sql` · L50–L58 |
| [N21][N21] | Déclenchement à l’ouverture des propositions | `autopilotRessourcen/RessourcenAutopilot.jsx` · L26–L47 |
| [N22][N22] | Sélection des chantiers et dates pour le lendemain | `autopilotRessourcen/planer.js` · L29–L47 |
| [N23][N23] | Correctif de couverture et preuves de qualification | `schalter/hotfix-abdeckung-1214.md` |
| [N24][N24] | Accès du salarié à sa vue personnelle | `schalter/ma-mein-zwilling-sichtbar-1214.md` |
| [N25][N25] | Décisions et processus réunis | `schalter/zwilling-ablaeufe-neu-1214.md` |
| [N26][N26] | Affichage des cinq réglages du réseau | `schalter/zwilling-cockpit-fuenf-offen-1214.md` |
| [N27][N27] | Tendance et détails de pilotage | `schalter/zwilling-leitstand-reste-1214.md` |
| [N28][N28] | Rattachement des dépôts de pièces à l’état partagé | `schalter/zwilling-uploads-verbunden-1214.md` |
| [N29][N29] | Règles de remontée vers le jumeau personnel | `migrations/20261214120300_autopilot_mein_zwilling.sql` |
| [N30][N30] | Lecture du niveau côté serveur | `migrations/20261214120400_autopilot_lecteur.sql` |
| [N31][N31] | Branche distincte de présentation des tuiles | `tagesbericht/digzwLage.js` · L283–L295 |

### 20.7 Portée et limites de l’actualisation

**Établi.** Les observations datées, les fichiers de la fusion sélectionnée et les résultats des six essais isolés permettent de cibler les corrections. La présence d’un fichier, la disponibilité de l’écran, l’exécution d’un geste et la preuve de son résultat sont suivies séparément.

**À confirmer sur la livraison retenue.** Révision exacte servie, clés par compte, migrations réellement appliquées, traitements qui fonctionnent sans navigateur ouvert, droits des différents profils, dépendances secondaires, volumes et temps de calcul. Rejouer les six contre-exemples sur cette livraison et revalider les deux essais historiques du chapitre 03.

**Périmètre de cette édition.** Seule la documentation a été actualisée. Aucun code applicatif, réglage, scénario, plan ou envoi réel n’a été modifié. Les nouvelles règles, libellés, maquettes de texte et 60 critères de recette décrivent la cible soumise à validation.

---

**JOSAN Cockpit · Concept V2 du jumeau numérique · Révision 2.1 du 15 décembre 2026** · [↑ Sommaire](#sommaire)

[S01]: https://github.com/Wilyjames/josan-app/blob/cbc2c5caef65a1a550c24b55c7942bab2ac7cf79/docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md
[S02]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/zwilling/FAEHIGKEITEN-1213.md
[S03]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-ein-zustand-1213.md
[S04]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingZustand/echtzeit.js#L1-L14
[S05]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/stundenKette.js#L277-L315
[S06]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/kette.js#L110-L193
[S07]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/kettePremium/wahrheit.js#L1-L35
[S08]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstandPremium/modell.js#L19-L53
[S09]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/ausnahmen.js#L101-L128
[S10]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/etape4/profilRegelkreis.js#L105-L161
[S11]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/tagesbericht/components/MeinZwillingFokus.jsx#L31-L43
[S12]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q1Konzept/q1Konzept.js#L51-L133
[S13]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q1Konzept/regelschleife.js#L21-L96
[S14]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q1Konzept/RegelSchleife.jsx#L48-L69
[S15]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q1Konzept/wirkung.js#L41-L77
[S16]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/reglerPremium/modellVoll.js#L101-L112
[S17]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/reglerPremium/SzenarienPremium.jsx#L1-L41
[S18]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/simulator.js#L312-L360
[S19]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q2/neueBaustelle.js#L24-L75
[S20]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/conceptReste/vorplan.js#L1-L17
[S21]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/einsatzsteuerung/wochePruefen.js#L99-L148
[S22]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/machbarkeit.js#L387-L492
[S23]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/machbarkeit.js#L604-L625
[S24]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/__tests__/_musterstadt-welt.js
[S25]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/verhalten/unterkunftZwilling.js#L1-L20
[S26]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js#L1-L18
[S27]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/r36/klassement.js#L1-L27
[S28]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q3/entwurf.js#L1-L23
[S29]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q2rest/impaktFolgen.js#L1-L26
[S30]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q3/vorausO2.js#L1-L17
[S31]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q2/wocheNachspielen.js#L1-L15
[S32]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/lernen.js#L1-L25
[S33]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/wirkung.js#L1-L18
[S34]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-concept-reste-1213.md
[S35]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/planUebernehmen.js#L1-L33
[S36]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/autopilot/INTERFACE-1214.md
[S37]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/autopilot/autopilot.js#L1-L59
[S38]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/projekte/einsatzProjekt.js#L29-L54
[S39]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/projektierung/wochenplanBindung.js#L313-L390
[S40]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/projektierung/besetzungVorschlag.js#L112-L159
[S41]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/durchfuehrung/differenz.js#L151-L187
[S42]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/ln/erloesSchicht.js#L1-L35
[S43]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/statistik/entscheidungen.js#L1-L29
[S44]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/statistik/wirtschaft.js
[S45]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/messung/stundenAbgleich.js#L1-L28
[S46]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-alle-sinne-1213.md
[S47]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/zwilling/IMPAKT-ETAPE5B-1213.md
[S48]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/lvAbrufe.js
[S49]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/tagesbericht/digzwLage.js
[S50]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx#L205-L233
[S51]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/statistik/entscheidungen.js#L312-L346
[S52]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-impakt-mehr-1213.md
[S53]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingZustand/zustand.js#L1-L26
[S54]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/stufe5/stand.js#L1-L28
[S55]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q2rest/objektVerlauf.js#L1-L18
[S56]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js#L1-L24
[S57]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/simAbsicht.js#L1-L32
[S58]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotPlanung/tauschAuto.js#L1-L21
[S59]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotRessourcen/planer.js#L1-L18
[S60]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q2/meinZwillingProfil.js#L1-L19
[T01]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-autopilot-1214.md
[T02]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/autopilot-planung-1214.md
[T03]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/autopilot-res-1214.md
[T04]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/autopilot-geld-1214.md
[T05]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/autopilot-verw-1214.md
[T06]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-ziel-hebel-klick-1214.md
[T07]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/autopilot-komm-1214.md
[T08]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-band-premium-reste-1214.md
[T09]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-plan-unterkunft-1214.md
[T10]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-zeitbefund-ln-1214.md
[T11]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-kette-im-leitstand-1214.md
[T12]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-lv-waechter-1214.md
[T13]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-dispo-nach-stunden-1214.md
[T14]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/concept-impakt-vor-speichern-1214.md
[T15]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214140000_autopilot_terrain.sql#L1-L22
[T16]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214140100_autopilot_terrain_lot2.sql#L1-L18
[N01]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/bedarfsprognose.js#L344-L415
[N02]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/etape6/vorausblick.js#L17-L31
[N03]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q3/vorausO2.js#L29-L43
[N04]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q3/vorausO2Laden.js#L10-L22
[N05]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q3/VorausO2.jsx#L52-L54
[N06]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/projekte/eingabe.js#L25-L39
[N07]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/lib/zwilling/machbarkeit.js#L570-L598
[N08]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/leitstand/kette.js#L311-L326
[N09]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/wirkung.js#L26-L47
[N10]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/q6/WirktAuf.jsx#L11-L15
[N11]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/reglerPremium/GliederPremium.jsx#L130-L157
[N12]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/kettePremium/wahrheit.js#L332-L341
[N13]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/reglerPremium/VergleichPremium.jsx#L210-L222
[N14]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/etape4/profilRegelkreis.js#L95-L161
[N15]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/autopilot/AUTO-1214-INVENTAR.md#L47-L58
[N16]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/selbst/selbst.js#L42-L51
[N17]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/zwillingRegler/selbst/SelbstWahl.jsx
[N18]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214130000_autopilot_planung.sql#L80-L86
[N19]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214130000_autopilot_planung.sql#L211-L213
[N20]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214160200_geld_lexoffice_nie_automatisch.sql#L50-L58
[N21]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotRessourcen/RessourcenAutopilot.jsx#L26-L47
[N22]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/src/modules/autopilotRessourcen/planer.js#L29-L47
[N23]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/hotfix-abdeckung-1214.md
[N24]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/ma-mein-zwilling-sichtbar-1214.md
[N25]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-ablaeufe-neu-1214.md
[N26]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-cockpit-fuenf-offen-1214.md
[N27]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-leitstand-reste-1214.md
[N28]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/docs/schalter/zwilling-uploads-verbunden-1214.md
[N29]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214120300_autopilot_mein_zwilling.sql
[N30]: https://github.com/Wilyjames/josan-app/blob/e81c9f001b1339f1b544ffa31f87532f0f8b66fb/supabase/migrations/20261214120400_autopilot_lecteur.sql
[N31]: https://github.com/Wilyjames/josan-app/blob/ce5534b66277812faeb06de070c4fc9f7a95716d/src/modules/tagesbericht/digzwLage.js#L283-L295
