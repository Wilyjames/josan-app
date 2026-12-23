<!-- Audit du Chef, texte entier ; seuls les montants réels sont masqués. -->
# JOSAN Planspiel · Programmer la ville animée de la maquette

**Cahier de réalisation et de recette · Édition du 22 décembre 2026**  
**Référence visuelle** · [Ouvrir JOSAN-Planspiel-interactif.html](./JOSAN-Planspiel-interactif.html)  
**Destinataires** · Direction, planning, responsables de module, design, développement et recette  
**Référence applicative** · h93, révision `3b7ea07c9267`. La recette h94 est traitée séparément.

> **Résultat attendu.** Dans la ville actuelle de Josan, suivre une indisponibilité du lundi matin depuis la vacation concernée jusqu’à la réception du justificatif. Voir les mêmes objets se déplacer dans les mêmes rues et les mêmes pièces que dans la maquette. À chaque arrêt, pouvoir identifier le fait, son heure, sa conséquence, le responsable et la prochaine action.

### Comment utiliser ce document

La première partie est la spécification de la maquette téléchargée. Elle fixe l’affichage, les temps de lecture et les interactions à reproduire. La seconde reprend l’analyse métier V1/V2, les limites historiques et les exigences de contrôle. **Pour comparer les écrans, utiliser les valeurs de la première partie.** Les exemples de crise ou d’information manquante de la seconde constituent des essais supplémentaires.

| Besoin | Lecture |
|---|---|
| Identifier ce qui existe sur h93 et ce qui reste à intégrer | [A · Point de départ](#etat) |
| Reproduire la ville, les commandes, les couleurs et la caméra | [B · Interface](#interface) et [C · Carte](#carte) |
| Programmer chaque mouvement à la seconde près | [D · Scénario](#scenario), [E · Trajets](#trajets) et [F · Intérieurs](#interieurs) |
| Reproduire la visite guidée et les quatre modes | [G · Visite](#visite) et [H · Modes](#modes) |
| Remplacer les hypothèses par les données autorisées de Josan | [I · Raccordements](#donnees) et [J · Écarts à traiter](#ecarts) |
| Découper le travail et prononcer la réception | [K · Livraisons](#livraisons) et [L · Recette](#recette) |
| Retrouver les neuf moteurs, les contraintes métier et les 161 critères initiaux | [Dossier métier](#metier) et [index de traçabilité](#tracabilite) |

Les liens vers le dépôt privé sont figés sur la révision examinée. Pour une lecture hors connexion, garder le HTML et ce Markdown dans le même dossier. L’intégralité des illustrations, des commandes et du scénario de référence est dans le HTML.

<a id="etat"></a>

## A. État de départ et périmètre de la livraison

### A1. Deux résultats à valider séparément

1. **Reproduction en exercice.** À partir du même jeu fictif, obtenir la même composition, le même découpage temporel, les mêmes acteurs et les mêmes choix que dans le HTML. La mention « Maquette » ou « Exercice » reste visible. Le test doit être reproductible sans réseau, sans comptes clients et sans envoi.
2. **Fonctionnement sur les données de Josan.** Conserver la composition et les transitions, alimenter chaque changement par l’état autorisé du métier. L’arrivée d’une personne est constatée ou demeure attendue. Une minuterie de neuf secondes anime un véhicule pendant l’exercice. Elle ne confirme jamais l’arrivée d’un salarié dans la vie réelle.

Le fichier téléchargé a été comparé au fichier autonome testé, à contenu identique. Le décor de référence provient du dessin h90 rendu pour une semaine fictive. La maquette associe ce fond à ses propres tracés, personnages et intérieurs. **Dans l’application, garder le moteur de dessin existant** pour conserver les vrais lieux, leur sélection, le zoom, les mises à jour et les droits. Le fond WebP intégré au HTML sert de témoin visuel.

### A2. Ce que la version publiée change

Le [registre de mise en ligne](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/PROD-SHA#L1-L4) donne h93 à 11 h 03 UTC le 22 décembre. Le fichier public observé, `index-CIWZ-PJx.js`, correspond au registre. Celui-ci indique que la ville complétée est incluse et que son activation attend la recette. Ce constat porte sur la version publiée et le dépôt. L’affichage avec ton compte et les options actives de chaque rôle reste à contrôler.

| Zone | Preuve dans le code ou la recette | Travail à faire pour la maquette |
|---|---|---|
| Dessin et caméra | [Carte h93](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/planspiel-1215/plan/p3-karte.js#L12-L18) et [interface de la carte](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/planspiel-1215/plan/p3-karte.js#L1092-L1116). La même projection et les couches de dessin sont disponibles. | Ajouter les acteurs et les trajets sous les libellés, respecter le cadrage, le zoom et la sélection. Garder les écrans et gestes actuels accessibles. |
| Données de la ville | [Registre des composants](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/register.js#L6-L24) et [état commun des gares et des ponts](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/bild/stadt.js#L1-L15). | Raccorder compteurs, couleurs, détail et journal au même état daté. Conserver un état explicite pour les sources non lues. |
| Lisibilité | [Placement des étiquettes](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/planspiel-1215/plan/p3-karte.js#L476-L510) et [tracés liés à un objet](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/dinge/stadtLicht.js#L9-L24). | Réserver la place des nouvelles commandes, distinguer la sélection de l’alerte, rendre les points utilisables au doigt. |
| Mouvements hérités | [Dossiers et main](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/planspiel-1215/plan/p3-karte.js#L820-L827) et [rejeu et fait daté](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/planspiel-1215/plan/p3-karte.js#L1054-L1071). | Réserver le parcours répété au mode Historique. En Direct, garder un témoin fixe pour le moteur actif et une animation unique par action prouvée. |
| Intérieurs | [Vue existante](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/bild/Ansicht.jsx#L1-L21), [dessin des pièces](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/bild/Gebaeude.jsx#L1-L22) et [registre des domaines](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/register.js#L1-L24). | Réutiliser les objets, le retour à l’écran et les conditions. Ajouter les trois repères, les mouvements, les six dessins détaillés et la visite. La présence d’un voisin dans le registre ne garantit pas la disponibilité de son dessin. |
| Garage, lits et stock | La branche [W2 · parc automobile](https://github.com/Wilyjames/josan-app/blob/98f4a1760d483dd38fdf6e952cf98f2d9473b2f9/src/modules/planspiel1215/lesen/innen/modell1222/domaenen/fuhrpark.js) comprend aussi les modèles [hébergement](https://github.com/Wilyjames/josan-app/blob/98f4a1760d483dd38fdf6e952cf98f2d9473b2f9/src/modules/planspiel1215/lesen/innen/modell1222/domaenen/unterkunft.js) et [matériel](https://github.com/Wilyjames/josan-app/blob/98f4a1760d483dd38fdf6e952cf98f2d9473b2f9/src/modules/planspiel1215/lesen/innen/modell1222/domaenen/material.js). Ces trois fichiers ne figurent pas dans le même répertoire de la révision h93 examinée. | Comparer ces travaux avec la branche d’intégration retenue. Récupérer les modèles exploitables et tester les lectures avant de compléter les dessins. |
| Questions de simulation | [Entrée Wenn-Eins de h93](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/schalter/planspiel-wenn-eins-1222.md#L18-L41) et [écran des questions](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/WennEins1222.jsx#L1-L20). Sept perturbations et une copie de la semaine sont prévues. | Conserver ces questions. Ajouter les trois options comparées, le tracé du choix et la répétition locale. Vérifier la gestion des cas sans identifiant et d’une recherche interrompue. |
| Application d’un plan | Dans le registre h93, les entrées [hand](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/hand/teil.js#L1-L2), [simkern](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/simkern/teil.js#L1-L2) et [wenn](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/wenn/teil.js#L1-L2) renvoient encore une valeur vide. Des implémentations existent à d’autres endroits et sur des branches ultérieures. | Vérifier le point d’entrée réellement monté. Distinguer « Jouer le plan » de « Übernehmen ». Ne jamais déclencher une opération métier depuis la lecture animée. |
| Contrôle des versions | [Travaux d’intégration recensés](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/PRETS.md#L865-L874) et [registre des lots](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/controle/FILE-PROD.tsv#L950-L984). | Vérifier en priorité W1 et W2, les trajets de processus, les variantes de Wenn-Eins, les remplacements et le contrôle de semaine complète. Un lot fusionné ou prêt attend encore la preuve sur l’assemblage livré. |

**Options à relever avant le travail.** Identifier le profil, le projet et la version de la semaine. Noter la valeur effective de `planspiel:plan_konzept_1222`, `planspiel:innen_modell_1222`, `planspiel:wenn_eins_1222` et `fix:planspiel_stand_heute_1222`. Vérifier les dépendances décrites dans les fiches [ville](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/schalter/planspiel-plan-konzept-1222.md#L3-L30), [intérieurs](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/schalter/planspiel-innen-modell-1222.md#L18-L40), [simulation](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/schalter/planspiel-wenn-eins-1222.md#L1-L31) et [catalogue courant](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/schalter/fix-planspiel-stand-heute-1222.md#L1-L22). Aucun changement de réglage n’a été réalisé pour ce document.

### A3. Points à reprendre avant toute ouverture générale

La [recette de l’assemblage h94](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L252-L266) concerne un essai à 1 440 et 390 px avec plusieurs options activées. Elle recommande de différer l’activation. Les six intérieurs ouverts lors de cet essai ne sont pas exactement les six de la maquette. La liste suivante décrit des constats à rejouer sur la version retenue.

- [ ] À périmètre identique, la réouverture donne la même valeur. Reproduire les alternances de 75 et 82,5 h, puis les valeurs 450 et 435 h sur le même panneau. Documenter les différences de définition légitimes.
- [ ] Vérifier le faux état favorable de l’hébergement et conserver le test du contrôle technique expiré du parc automobile, signalé corrigé sur une révision d’essai.
- [ ] Résoudre ou expliquer les pièces sans état lu dans « Der Zwilling » et « Umsetzung ». Le bâtiment indique si la source manque, si le droit manque ou s’il n’y a réellement aucune tâche.
- [ ] À l’arrivée, montrer la ville. Garder « Mein Platz », les réglages et l’historique accessibles sans recouvrir la zone d’action. Vérifier le retour sur le rôle Sakra.
- [ ] Reprendre les [contre-exemples des branches](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L236-L248). Une solution qui annule des heures client à gain égal doit être écartée. Une personne sans identifiant ou deux homonymes ne doivent créer aucune capacité fictive.

<a id="interface"></a>

## B. Écran cible, du bureau au téléphone

### B1. Composition exacte de la référence

| Zone | Apparence et comportement attendus |
|---|---|
| En-tête | Logo ferroviaire doré JOSAN COCKPIT, séparateur et nom Planspiel. Quatre boutons au centre avec icône et état actif. À droite, indicateur de contexte, « Visite animée » et aide. Conserver la navigation existante de Josan hors de cette surface. |
| Centre | Ville de nuit, tours au nord, deux bras du fleuve, salarié au centre, chantiers et grues en bas, parcours des heures en V. La vue initiale s’ouvre sur la ville entière. |
| Coin supérieur gauche | Groupe compact de valeurs. Direct et Historique montrent « Confirmées / objectif », « À risque », « Chantiers ». Simulation montre l’option, le gain potentiel et le coût. Prévision montre l’horizon et le besoin. Chaque groupe donne accès au détail pertinent. |
| Coin supérieur droit | Réduire, agrandir, recentrer, calques, carte agrandie. L’agrandissement masque le panneau de droite et conserve l’en-tête. Le même bouton ou Échap rétablit la disposition. |
| Étiquettes | Nom du service, icône de métier et tige reliée au bâtiment. Les gares portent leur numéro. Le lieu prioritaire prend la couleur de l’événement. Les autres restent lisibles. |
| Bas de carte | Une seule annonce courte au-dessus du lecteur. Icône, heure, changement et identifiant du plan en exercice. Conserver toute l’information dans le journal après disparition de l’annonce. |
| Lecteur | Lecture ou pause, mode et heure, curseur, repères cliquables, vitesse, retour au début. Le lecteur disparaît pendant le choix A/B/C et cède la place à la navigation de la pièce quand on entre dans un bâtiment. |
| Panneau de droite | Statut et date, titre court, cause, vacation cliquable, cinq lignes de ressources, derniers faits et deux actions. Défilement autonome sur ordinateur. Au clic d’un bâtiment, le panneau devient sa fiche. |
| Aide | Expliquer les quatre modes, la portée des données, la visite, le déplacement et les raccourcis. Restituer le focus à la fermeture. |

**Correspondance de langue proposée.** Conserver le français du fichier pour la comparaison de référence. Dans l’application localisée, respecter les libellés allemands existants. Utiliser les mêmes identifiants de commande pour les deux langues. Les noms de services de la ville restent ceux de Josan.

| Français de référence | Allemand proposé |
|---|---|
| Direct · Historique · Simulation · Prévision | Jetzt · Verlauf · Simulation · Vorschau |
| Visite animée · Passer · Arrêter | Geführte Tour · Weiter · Beenden |
| Confirmées · À risque · Chantiers | Bestätigt · Gefährdet · Baustellen |
| Simuler un remplacement · Jouer le plan A | Ersatz prüfen · Plan A durchspielen |
| Ville entière · Étape suivante · Bâtiment suivant | Ganze Stadt · Nächster Schritt · Nächstes Gebäude |
| Appliquer après confirmation | Nach Bestätigung übernehmen |

### B2. Valeurs graphiques à reprendre

- Police Inter, puis Segoe UI Variable, Segoe UI et Arial. Texte courant de 14 px, corps secondaire de 12 à 13 px, titre d’incident de 24 px, chiffres tabulaires. Reprendre les icônes au trait du HTML, avec un trait de 1,65 unité dans un cadre de 24.
- Fond général `#07121D`, panneau `#0C1A28`, cartes `#132639`, séparateurs `#223749`, texte `#F3F8FC`, texte secondaire `#A0B6C8`. Surface flottante `#0A1928E8`, bordure `#294052`, rayon de 12 px et flou d’arrière-plan de 16 px si le support le permet.
- Direct `#61EBC5`, Historique `#83BAFF`, Simulation `#C7A6FF`, Prévision `#FFCF80`, incident `#FF8974`. Conserver modes et états dans deux propriétés différentes. Un plan impossible garde le mode violet et affiche un motif rouge.
- Boutons principaux de 42 px au minimum sur ordinateur. Viser une cible tactile de 44 px sur téléphone en agrandissant la zone active autour de l’icône, sans superposer les zones voisines. Un état se lit aussi par sa forme et son texte.

### B3. Dimensions, commandes et redimensionnement

| Largeur de la surface | Disposition de référence |
|---|---|
| Plus de 950 px | Hauteur disponible, en-tête de 68 px. Panneau de droite de 25,8 % de la largeur, borné entre 324 et 394 px. Si la hauteur est au plus 790 px, en-tête de 58 px et espacements réduits. |
| De 741 à 950 px | En-tête de 60 px. Carte de 64 % de la hauteur visible, entre 470 et 780 px. Panneau dessous en deux colonnes. |
| De 591 à 740 px | En-tête sur deux lignes, 97 px. Les quatre modes occupent toute la deuxième ligne. Carte de 60 % de la hauteur, entre 416 et 580 px. |
| 590 px et moins | Panneau en une colonne, commandes de carte en grille, raccourcis temporels secondaires masqués. Carte de 53 % de la hauteur, entre 410 et 520 px. À 430 px et moins, alléger les icônes des modes. À 365 px et moins, préserver les commandes avant le titre. |

Mesurer **l’espace réellement disponible dans Josan**, y compris lorsque la navigation est ouverte ou le navigateur ancré à droite. Les seuils de la maquette s’appliquent à cette surface. Conserver le sujet sélectionné lors d’une rotation. Préserver une sortie visible lorsque l’écran est agrandi.

<a id="carte"></a>

## C. Conserver la ville et placer les nouveaux éléments

### C1. Repère et cadrage

La scène de référence mesure **2 600 × 1 700 unités**. Un carreau isométrique a pour demi-axes 26 et 13. Pour les indices de grille i et j, utiliser `x = 1300 + 26 × (i − j)` et `y = 130 + 13 × (i + j)`. Dans l’application, lire les positions de la carte courante. Les valeurs ci-dessous permettent de vérifier le dessin sur le jeu fixe.

| Paramètre | Valeur de la maquette |
|---|---|
| Largeur et hauteur du cadre de carte | W et H, mesurés après réservation du panneau et de l’en-tête |
| Marge de composition | 130 si W < 600, sinon 163 |
| Échelle | Minimum de W / 2480 et (H − marge) / 1260, multiplié par le zoom |
| Origine horizontale | W / 2 − 1300 × échelle + déplacement horizontal |
| Origine verticale | (H − 32) / 2 − 747 × échelle + déplacement vertical si W < 600. Remplacer 32 par 47 sinon. |
| Zoom | Initial 1, intervalle 0,85 à 3,60. Boutons × 1,26 et ÷ 1,26. Molette × 1,13 ou inverse. Touches + et − × 1,25 ou × 0,8. |
| Déplacement | Glisser depuis une zone libre. Maintenir le point sous le pointeur au zoom. Recentrer rétablit zoom 1 et les deux déplacements à zéro. |
| Échelle des acteurs | Borner 0,52 / échelle entre 1,12 et 1,76 pour les acteurs mobiles. Les étiquettes restent à taille d’écran. |

Dessiner successivement le décor isométrique, la chaîne, les trajets secondaires, les halos, les acteurs, les noms et les commandes. Dans la vraie ville, tenir compte des bâtiments au premier plan pour éviter qu’un piéton paraisse traverser un toit. Éviter les sauts lorsqu’une nouvelle mesure arrive. L’animation doit survivre au changement de zoom.

### C2. Les 30 repères interactifs de la maquette

Les positions de ce tableau sont les **ancres des étiquettes**. Les pieds de bâtiments et les points de passage des acteurs sont répertoriés en E. Les identifiants courts sont ceux du HTML. Les renvois génériques de la démo montrent le principe de navigation. Dans Josan, ouvrir le vrai dossier ou le bon service quand il existe et quand le rôle le permet.

| Nom affiché | Repère | x, y | Clic de référence |
|---|---|---|---|
| Der Zwilling | `hq` | 1300, 155 | Détail des sept gares |
| Geschäftsführung | `boss` | 468, 245 | Détail des sept gares |
| QM | `qm` | 676, 570 | Justificatifs |
| Projektmanager | `proj` | 208, 485 | Détail des sept gares |
| Fuhrpark | `fleet` | 754, 715 | Intérieur du garage |
| Unterkunft | `housing` | 1638, 625 | Intérieur du logement |
| Materialwirtschaft | `stock` | 1924, 568 | Intérieur du magasin |
| Statistiker | `stat` | 2392, 490 | Détail des sept gares |
| Einsatzleitung | `dispatch` | 780, 1053 | Intérieur du planning |
| LN-Management | `docs` | 1820, 1053 | Intérieur des justificatifs |
| Mitarbeiter | `people` | 1300, 872 | Planification |
| Baustelle A | `site` | 1300, 1164 | Intérieur du chantier A |
| Kraftstoff | `fuel` | 1846, 733 | Garage |
| Fahrgemeinschaft | `pool` | 468, 679 | Garage |
| Administrator | `admin` | 2132, 687 | Planification |
| Teamleiter | `team` | 1066, 915 | Chantier A |
| Verwaltung | `office` | 962, 599 | Planification |
| Kommunikation | `comm` | 1300, 658 | Planification |
| Vorausschau | `forecast` | 975, 340 | Mode Prévision |
| Probe | `trial` | 1620, 340 | Mode Simulation |
| Hände | `decision` | 1559, 453 | Planification |
| Sinne | `sense` | 1042, 453 | Planification |
| Störungen | `risk` | 468, 1220 | Planification |
| Beauftragt | `g0` | 234, 702 | Détail des sept gares |
| Geplant | `g1` | 520, 845 | Détail des sept gares |
| Bestätigt | `g2` | 910, 1040 | Détail des sept gares |
| Ausgeführt | `g3` | 1300, 1235 | Détail des sept gares |
| Nachgewiesen | `g4` | 1690, 1040 | Détail des sept gares |
| Freigegeben | `g5` | 2080, 845 | Détail des sept gares |
| Bilanz | `g6` | 2366, 702 | Détail des sept gares |

**Attention au décalage d’indice.** Les sept repères de la maquette vont de `g0` à `g6`. Les gares de l’application vont de `g1` à `g7`. Construire une correspondance nommée. La confirmation est la troisième gare, `g2` dans le HTML et `g3` dans la ville. Le test doit aussi vérifier chaque libellé et chaque dossier.

**Placement à l’écran.** Donner la priorité au lieu de l’événement, puis aux huit lieux principaux, aux gares et aux autres services. Essayer l’étiquette au-dessus puis au-dessous, avec un décalage supplémentaire de 17 px si nécessaire. Essayer ensuite la forme compacte, puis laisser le lieu accessible par la recherche ou le zoom. Réserver les rectangles du résumé, des outils, du lecteur et de l’annonce. Sous 590 px et à faible zoom, masquer les libellés secondaires avant les repères opérationnels. Le changement de seuil ne doit fermer aucune fiche.

### C3. Couches et raccourcis

Proposer cinq réglages locaux indépendants, « Noms des bâtiments », « Tous les services », « Tracés des trajets », « Chaîne des heures » et « Mouvement réduit ». Les quatre premiers sont activés au départ. Le dernier suit la préférence système. Conserver ces préférences indépendantes de l’autonomie réelle du jumeau. Le calque des trajets agit sur les traits. Les acteurs et les nombres restent accessibles.

Espace commande la lecture hors des champs et boutons. Échap ferme d’abord la boîte de dialogue, puis la fiche ou le menu actif, puis la carte agrandie. Entrée et Espace activent les repères de pièce. Sur téléphone, permettre le glissement, le recentrage et le zoom par boutons sans bloquer le défilement du reste de l’application.

<a id="scenario"></a>

## D. Programmer la minute de démonstration

### D1. Horloge et jeu d’essai

Le scénario se déroule le **lundi 21 décembre 2026, semaine 52**, sur trois chantiers. Onze vacations de 7,5 h donnent 82,5 h. Une vacation de Sipo au chantier A, prévue de 06 h 00 à 13 h 30, devient incertaine. Le total confirmé descend à 75 h. Les 7,5 h en cause représentent 450 minutes uniques. Le trajet, le lit, les six radios et le justificatif dépendent de la même vacation.

Le temps de lecture t est exprimé en secondes de scénario. Les heures de métier sont des repères éditoriaux. À l’ouverture et au début de la visite, le fichier démarre à **t = 4,98 s**. L’absence survient presque immédiatement. Le retour au début et l’historique repartent à t = 0. Le curseur couvre 0 à 60 s au pas de 0,05 s. Les repères sont 05:39, 05:43, 05:48, 05:52 et 13:32. À 1×, la dernière partie résume une journée de travail en quelques secondes.

| Étape | t | Heure | Fait et cible | Confirmées / à risque | État attendu dans la fiche |
|---|---:|---|---|---|---|
| 0 | 0 s | 05:39 | Avant la prise de poste · Der Zwilling | 82,5 / 0 h | Équipe planifiée, véhicule prêt, lit prévu, radios disponibles. |
| 1 | 5 s | 05:40 | Absence · Bestätigt | 75 / 7,5 h | Un seul incident. Le trajet et la réservation sont à vérifier. |
| 2 | 12 s | 05:41 | Recherche · Einsatzleitung | 75 / 7,5 h | Trois possibilités examinées. Aucune capacité supplémentaire n’est encore acquise. |
| 3 | 20 s | 05:43 | Proposition · Mitarbeiter | 75 / 7,5 h | Option retenue, réponse à obtenir. |
| 4 | 28 s | 05:44 | Accord demandé · Fuhrpark | 75 / 7,5 h | Demande transmise, véhicule réservé, lot de matériel en préparation. |
| 5 | 36 s | 05:48 | Départ · Unterkunft | 75 / 7,5 h | Accord reçu. Véhicule et radios en transit. La chambre est libérée pour A ou attribuée pour C. |
| 6 | 45 s | 05:52 | Arrivée · Baustelle A | 82,5 / 0 h | Équipe arrivée et moyens vérifiés. Les heures réalisées restent à établir. |
| 7 | 54 s | 13:30 | Prestation effectuée · LN-Management | 82,5 / 0 h | Les 7,5 h sont constatées. Le rapport est en trajet vers le bureau. |
| 8 | 60 s | 13:32 | Pièce reçue · Nachgewiesen | 82,5 / 0 h | Lecture terminée. Contrôle du justificatif encore requis. |

Le surlignage du lieu suit cette table. La priorité est rouge à l’étape 1, ambre aux étapes 2 à 5 et menthe à l’état initial ou à partir de l’arrivée. En simulation, le lieu sélectionné est violet. En prévision, il est ambre. Dans le journal, afficher les trois derniers faits par ordre décroissant. « Tout voir » ouvre la chronologie complète.

### D2. Synchroniser les nombres et la carte

- Le détail des gares conserve 82,5 h commandées et 82,5 h planifiées. Les heures confirmées suivent le tableau. La part réalisée passe de 75 à 82,5 h à t = 54 s. À t = 60 s, indiquer « 82,5 h reçues » pour les justificatifs, 45 h libérées et bilan en attente.
- Les deux premières gares restent couvertes. La troisième est marquée dès l’absence puis rétablie à l’arrivée. Les quatrième et cinquième progressent avec le constat puis la réception. Dans l’application, distinguer la réception des pièces et leur validation, avec une sous-étape explicite.
- En avançant ou en reculant directement à un repère, reconstruire l’état complet à cette date, y compris les ressources, le choix actif, les positions intermédiaires et les textes. Ne pas déclencher toutes les animations traversées ni rejouer de notifications.
- Un changement d’heure fictive n’autorise aucune écriture. Si les données de l’exercice sont remplacées, les mêmes règles dépendent des faits du nouveau jeu. Dans la vue réelle, garder les états inconnus ou incomplets visibles.

<a id="trajets"></a>

## E. Tracés et animation extérieure

### E1. Polylignes du jeu de référence

Chaque paire représente un point du monde, en unités de la carte. Les coordonnées sont extraites du tableau `roads` du fichier téléchargé. Respecter l’ordre indiqué. Les points des rues représentent une relation opérationnelle entre services. Ils ne constituent pas une trace GPS.

| Tracé et clé HTML | Points successifs (x, y) |
|---|---|
| Véhicule local A · `van` | `754,780` → `936,871` → `1092,949` → `1066,962` → `1300,1079` → `1196,1131` |
| Minibus de renfort C · `alt` | `1638,676` → `1456,767` → `1352,819` → `1482,884` → `1430,910` → `1534,962` → `1300,1079` → `1196,1131` |
| Alerte et réponse · `contact` | `1300,949` → `1066,1066` → `910,1040` → `780,1053` |
| Recherche du conducteur · `dispatch` | `780,1053` → `910,988` → `832,949` → `910,910` → `754,780` |
| Lot de radios · `supply` | `1924,637` → `1560,819` → `1456,871` → `1586,936` → `1534,962` → `1300,1079` → `1404,1131` |
| Réservation du lit · `hotel` | `1300,949` → `1560,819` → `1456,767` → `1638,676` |
| Envoi du justificatif · `record` | `1196,1131` → `1300,1183` → `1404,1131` → `1469,1163` → `1690,1040` → `1820,1053` |
| Chaîne des heures · `hours` | `234,702` → `520,845` → `910,1040` → `1300,1235` → `1690,1040` → `2080,845` → `2366,702` |

Le trajet à pied après l’arrivée suit `1196,1131` → `1260,1164` → `1300,1144`. La dépendance menacée par l’échange B suit `1300,949` → `1404,1001` → `1300,1053` → `1404,1131`. En conditions réelles, utiliser les ancres de la vacation choisie et du chantier impacté. Si la position n’est pas connue, proposer un lien textuel. Ne pas inventer une localisation.

### E2. Règles de mouvement

Mesurer chaque segment, additionner les longueurs et interpoler selon la distance cumulée. Une moitié de temps doit conduire à la moitié du parcours en interpolation linéaire. Pour le départ et le freinage doux, ramener la progression u entre 0 et 1, puis utiliser **u² × (3 − 2u)**. Retourner le véhicule horizontalement selon le sens du segment. Garder la caisse, ses roues, le pare-brise et les phares solidaires.

| Objet | Apparition et trajet à vitesse 1× | Fin et résultat visible |
|---|---|---|
| Agent d’origine | Personnage ambre au point 1252,961 avant l’étape 6. | La relève le remplace sur le chantier. Son absence n’affiche aucun motif médical. |
| Alerte rouge | t = 5 à 9 s, pictogramme d’alerte sur `contact`, du personnel vers la planification. | Attend à l’arrivée jusque t = 12 s. Le blocage reste marqué sur la gare et le chantier. |
| Recherche bleue | t = 12 à 18 s, silhouette sur `dispatch`. | Reste au parc jusque t = 20 s. |
| Proposition ambre | t = 20 à 25,5 s, `contact` en sens inverse. | Reste auprès du salarié jusque t = 28 s. Une proposition n’est pas un accord. |
| Lit violet | t = 28 à 34 s, pictogramme de lit sur `hotel`. | Reste visible jusque t = 36 s. Distinguer à la fin lit rendu et lit réaffecté. |
| Caisse de radios | Apparaît à t = 27 s. Parcours `supply` de 30 à 42 s, départ et arrivée progressifs. | Stationne jusqu’à t = 52 s. Une livraison est validée au niveau métier par son événement. |
| Fourgon ou minibus | Apparaît à t = 35 s. De 36 à 45 s, suivre `van` ou `alt` avec accélération et freinage. Ombre, vitres, roues, faisceau et sens du véhicule restent lisibles. | Stationne sur le chantier jusque t = 54 s. Le trajet alternatif part du logement. |
| Salarié de relève | De 45 à 49 s, suit les trois points piétons. Déplacer les jambes en alternance, amplitude de quatre unités, oscillation selon sin(11t). | Arrêt des jambes à l’arrivée. Retrait du personnage en déplacement à t = 54 s. |
| Chantier et grue | De 45 à 60 s, ellipse chaude au sol, câble et charge à x = 1363. Déplacement vertical de la charge autour de y = 1105, amplitude 12, selon sin(1,4t). | L’activité s’arrête lorsque la preuve est reçue dans le scénario. Dans le réel, l’activité suit l’état constaté du chantier. |
| Justificatif | De 54 à 60 s, feuille blanche avec lignes et repère vert, interpolation douce sur `record`. | Le document s’immobilise au bureau. La réception ouvre le contrôle du LN. |

### E3. Traits, halos et densité

Tracer une base translucide de largeur égale au trait principal plus onze unités et d’opacité 0,16. Ajouter le trait principal à extrémités arrondies. Employer une largeur courante de 5, de 7 pour le véhicule retenu, de 4 pour lit et matériel, de 6 pour le justificatif. Les segments conditionnels sont en tirets de 13 et espaces de 14, décalage −54 sur 1,6 s. Dans la référence, les traits conditionnels bougent pendant la lecture. Dans le direct opérationnel, immobiliser les attentes après leur apparition.

- **Contact** aux étapes 1 à 4, rouge puis ambre, pointillé avant la proposition. **Recherche** aux étapes 2 à 5, bleue puis menthe à partir de 4, trait plein à partir de 4.
- **Transport et stock** aux étapes 3 à 6. Avant 5, véhicule ambre et matériel bleu en pointillés. À partir de 5, les deux sont en menthe. **Lit** aux étapes 1 à 5, violet puis menthe.
- **Justificatif** à partir de 7, ambre puis menthe. La couleur signale le passage associé à la pièce. L’acceptation finale possède son propre état.
- Halo elliptique de rayon de base 68, 105 pour Der Zwilling et 143 pour le groupe des chantiers. Deux pulsations de 2,2 s avec disparition progressive. Conserver un contour fixe. Ajouter le repère secondaire rouge de rayon 48 sur le chantier A aux étapes 1 à 5 du Direct et de l’Historique.
- Donner la priorité visuelle à l’objet sélectionné. Grouper les faits simultanés par incident. Le nombre d’incidents et le détail du journal restent exacts quand le nombre d’acteurs dessinés est limité.

<a id="interieurs"></a>

## F. Construire les six intérieurs animés

### F1. Entrer, comprendre et ressortir

L’entrée sauvegarde le mode, le cadrage, le zoom, le dossier et l’instant. Elle suspend la lecture de la démonstration. La surface de carte est remplacée par une vue en coupe du lieu. Le panneau affiche les trois étapes, les informations de l’objet et les commandes « Étape suivante », « Bâtiment suivant » et « Revenir à la carte ». Dans l’application, la souscription aux faits continue. Une donnée arrivée pendant la consultation est annoncée et datée.

| Lieu · modèle du HTML | Repère 1 | Repère 2 | Repère 3 | Éléments à rendre à l’échelle de la pièce |
|---|---|---|---|---|
| Einsatzleitung · `dispatch` | Recherche du poste A | Planning et personne proposée | Confirmation et réponse | Bureaux, écrans, tableaux de semaine, agents, portes, enveloppe en transit. |
| Fuhrpark · `fleet` | Contrôle du véhicule et du conducteur | Garage et affectation | Départ et arrivée | Atelier, pont de garage, marquage, armoire à outils, fourgon V-12 de cinq places ou minibus de huit places. |
| Unterkunft · `housing` | Réception et nuit demandée | Chambre et occupation | Retour ou remise de clé | Trois lits dessinés, chevets, lampes, bagage, comptoir et tableau de clés. |
| Materialwirtschaft · `stock` | Rayonnage et stock libre | Préparation du lot | Sortie et livraison | Étagères, caisses, table, palette, opérateur, porte de sortie et voie de circulation. |
| Baustelle A · `site` | Accès et vacation | Travaux et arrivée | Contrôle et rapport | Chantier ouvert, grue, charge, emprise de travail, salariés équipés et véhicule à l’entrée. |
| LN-Management · `docs` | Réception de la pièce | Validation | Transmission | Piles de feuilles, poste de numérisation, écran, bureau de contrôle, archivage et enveloppe. |

Les trois repères sont des **groupes de lecture**. Lorsque le processus réel possède davantage d’étapes, garder ses sous-étapes visibles dans la fiche. Pour l’Einsatzleitung, conserver notamment Bedarf, Besetzung, Bestätigung, Durchführung et Nachweis. La présence d’une réception, d’un lit ou d’une palette dessinée ne doit pas créer un enregistrement métier.

### F2. Géométrie et temps locaux

1. Reproduire le cadre SVG de 760 × 460, centré, proportions conservées. Pour le jeu de référence, un point intérieur (x, y, z) se projette horizontalement en `314 + 16,5 × (x − y)` et verticalement en `94 + 16,5 × ((x + y) / 2 − z)`. Poser le plancher, les murs, les objets, les portes, le toit puis les repères.
2. À l’ouverture, faire passer le panneau de 94 % à 100 % d’échelle avec apparition progressive en 0,40 s. Pour les cinq bâtiments couverts, soulever le toit de 114 unités en 0,76 s et faire passer son opacité de 1 à 0,76 puis 0. Le chantier reste à ciel ouvert.
3. Les objets commencent à se déplacer à 0,84 s après le montage. Au terme du déplacement ils restent sur place. L’attente devant la porte est marquée par deux pulsations d’opacité de 1,70 s à partir de 0,80 s. Ne pas relancer l’ouverture lors d’un simple changement de sélection.
4. Placer les pastilles 1, 2 et 3 aux positions de référence (140,177), (372,60), (623,217). Chacune a une liaison pointillée vers sa pièce, une alternative textuelle et le même effet au clavier, au toucher ou au clic. Une seule sélection commande la pastille, l’onglet inférieur et la fiche.
5. Le HTML utilise les indices 0 à 2 en interne. La pièce initiale correspond à la première pour les étapes 0 à 2, la deuxième pour 3 à 5 et la troisième pour 6 à 8. Le dessin intérieur utilise au maximum l’étape graphique 7. À l’étape métier 8, la fiche doit néanmoins montrer la réception. Dans l’application, faire suivre l’objet sélectionné jusque dans sa vraie pièce.

### F3. Mouvements par lieu

| Acteur ou objet | Déclenchement de référence | Mouvement à produire | Preuve à relier dans l’application |
|---|---|---|---|
| Porte d’entrée et place vacante | Étape 1, attente visible de 1 à 4 | Marquer la porte bloquée et l’emplacement libre. Représenter à nouveau la personne lorsque les conditions sont remplies. | Besoin ouvert, responsable, état, motif communicable. |
| Portes de validation | Étapes 1 à 4 | Montrer le verrouillage de la seconde porte. Passer à un accès libre dès l’étape 5 sur le jeu fixe. | Contrôle métier propre à la porte. Une autre porte peut rester fermée. |
| Personne dans le bureau, le logement ou le service LN | Dès l’étape 2 | Traverser le couloir de huit unités de plan en 2,50 s, avec un point médian. | Entrée de la tâche dans la file ou prise en charge documentée. |
| Enveloppe des services non industriels | Étapes 1 à 7 | À l’étape 1, rester au point d’attente. En 2 s, progresser vers le bureau aux étapes 2 et 3, puis vers le second poste à 4, la porte à 5 et la sortie à 6 et 7. | Affectation, demande, réponse, transmission ou réception. La fiche précise le sens. |
| Bagage et tableau des clés | Dès l’étape 5 | Faire évoluer la chambre, le bagage et l’indicateur de clé. Le plan A libère la nuit fictive. Le plan C affecte un lit et remet la clé. | Période, réservation, identité autorisée, remise ou retour confirmé. |
| Fourgon de l’atelier et du chantier | Étape 6 | Libérer la travée de garage. Déplacer le fourgon sur 8,23 unités de plan en 2,46 s. Le stationner pour l’étape suivante. | Départ, trajet, arrivée. Les deux vues partagent la même affectation. |
| Palette et magasinier | Étape 6 | Déplacer palette, deux colis et opérateur ensemble sur sept unités en 2,30 s. Réduire les colis sur le rayonnage. | Réservation puis sortie unique du lot. La quantité comptable provient du stock. |
| Charge du chantier | À partir de l’étape 5 | Descendre la charge de 0,70 unité verticale en 1,50 s. À l’étape 6, présenter aussi l’arrivée du véhicule. | État du chantier et moyens confirmés. Le mouvement de la grue illustre l’activité. |

**Fidélité et adaptation.** Dans le fichier, les figures utilisent des symboles et des bâtiments types. Le nombre de lits dessinés et le nombre de caisses décoratives ne déterminent jamais les quantités. Dans la vraie ville, afficher la quantité mesurée avec l’unité, le nombre d’objets regroupés et le détail accessible au clic. Respecter les restrictions sur les personnes et les documents.

<a id="visite"></a>

## G. Programmer « Visite animée »

Le bouton lance le jeu d’exercice du lundi. La visite est une présentation réversible. L’utilisateur peut l’arrêter depuis la carte ou depuis un intérieur. S’il la lance à partir de son vrai travail, lui rendre son mode, sa semaine, sa sélection et son cadrage au retour, puis relire la dernière situation disponible.

| Arrêt | t de la carte | Heure | Intérieur | Ce que le spectateur doit comprendre |
|---|---:|---|---|---|
| 1 / 6 | 12,7 s | 05:41 | Einsatzleitung | La recherche a commencé. La personne reste à confirmer. |
| 2 / 6 | 28,5 s | 05:44 | Unterkunft | La nuit doit être vérifiée pour le remplaçant. |
| 3 / 6 | 33,0 s | 05:44 | Materialwirtschaft | Les radios sont en préparation. |
| 4 / 6 | 36,5 s | 05:48 | Fuhrpark | L’accord a été obtenu et le véhicule peut partir. |
| 5 / 6 | 46,0 s | 05:52 | Baustelle A | Le véhicule arrive et l’équipe peut prendre son poste. |
| 6 / 6 | 58,5 s | 13:30 | LN-Management | Le rapport circule encore. La réception sera visible à 13:32. |

- À chaque seuil, interrompre le temps de la carte, ouvrir le lieu, afficher le compteur de visite, le bouton de pause, « Passer » et une barre de progression. Garder l’intérieur **5,5 s** à vitesse 1×. Revenir au même instant de la ville et continuer. Une accélération ne doit sauter aucune halte.
- Durée nominale à 1× depuis le début de la visite, environ **88 s**. Le calcul est 60 − 4,98 + 6 × 5,5. Une lecture normale depuis zéro dure 60 s sans ces arrêts.
- Toucher une pièce interrompt l’avancée de la visite et laisse lire la fiche. Reprendre conserve le temps déjà passé. « Passer » clôt seulement la halte. « Arrêter » termine la visite. La fermeture d’un panneau secondaire conserve le contexte.
- Un changement volontaire de mode ou un déplacement manuel du curseur quitte la visite. Pendant que l’onglet est masqué, suspendre les horloges d’exercice. L’utilisateur qui revient ne doit pas découvrir six haltes déjà passées.
- En mouvement réduit, remplacer les déplacements par les états d’arrivée et conserver les actions « Suivant » et « Précédent » ou les repères temporels. L’exercice doit rester entièrement accessible.
- Distinguer une visite complète d’une ouverture manuelle. L’arrêt du garage à 36,5 s montre la préparation du départ. Pour vérifier le mouvement intérieur du fourgon et celui de la palette à l’étape 6, placer aussi le curseur à 05:52 et ouvrir manuellement le garage puis le magasin.

<a id="modes"></a>

## H. Les quatre modes et leurs commandes

### H1. Direct

La maquette affiche le mot « Direct » avec l’indication « Maquette ». Elle déroule un exemple. Dans Josan, le même écran s’ouvre sur le dernier état autorisé et daté. À la réception d’un nouveau fait, afficher une seule fois son passage et laisser le repère à destination. Afficher l’état de synchronisation. Une animation encore fluide ne suffit pas à prouver que les données sont récentes.

Le panneau de ressources relie Personnel au dossier de planification, Véhicule au parc, Logement aux nuitées, Matériel au lot et Justificatif au bureau LN. Donner accès à la dernière preuve et à la condition qui bloque. Le bouton principal ouvre la simulation sur l’objet choisi. Le second ouvre l’Einsatzleitung.

### H2. Historique

Placer la chronologie complète dans le panneau. Le choix d’un fait déplace la scène à son instant et la laisse en pause. Proposer les vitesses 0,5×, 1×, 2× et 4×. Le bouton au dernier repère permet de recommencer. Indiquer l’heure rejouée, la période et l’accélération même avec la légende repliée. Le journal des faits reste accessible indépendamment du nombre d’animations jouées.

**Retour au direct.** En exercice, revenir au temps et à l’état de lecture mémorisés avant de quitter le Direct. En exploitation, resynchroniser les données, résumer les changements intervenus et éviter de rejouer toute la période comme une suite d’incidents neufs.

### H3. Simulation des options A, B et C

Dans le fichier de référence, la copie part de 05:41. Dans l’app, elle part de l’objet et de la version courante. Deux cases modifient les hypothèses, « Lina refuse la mission » et « Véhicule V-12 en panne ». Cliquer une option colore sa route et anime un aperçu pendant quatre secondes. Les témoins A et C sont des véhicules. B est une personne et une deuxième ligne rouge signale le poste découvert.

| Option | Données fictives de la référence | Résultat et droit de jouer |
|---|---|---|
| A · Équipe locale | Lina K., V-12 de cinq places, 45 € | +7,5 h possibles. Recommandée si aucune case n’est cochée. Indisponible dès que Lina refuse ou que V-12 est en panne. |
| B · Échange avec B | Tom B., transfert vers A, 20 € | +7,5 h sur A et −7,5 h sur B. Gain net zéro, engagement protégé. Visible pour expliquer l’exclusion, bouton de lecture du plan désactivé. |
| C · Renfort extérieur | Mika R., minibus de huit places, transport 95 € et chambre 30 €, soit 125 € | +7,5 h possibles. Disponible dans le jeu fixe. Recommandée si A est exclue. Dans l’application, la place et la chambre demandent une vérification effective. |

| Refus | Panne | Recommandation du jeu | Test de l’interface |
|---|---|---|---|
| Non | Non | A | A et C peuvent être jouées. B reste explicable. |
| Oui | Non | C | Montrer le refus et bloquer la lecture de A. |
| Non | Oui | C | Montrer la panne et le trajet alternatif depuis l’hébergement. |
| Oui | Oui | C | Conserver les deux causes dans la fiche. Une seule perte de 7,5 h. |

La sélection et la recommandation sont distinctes. Si la sélection devient impossible, conserver son explication, désactiver son bouton et permettre de rejoindre la recommandation. Dans la vraie semaine, tester aussi un renfort indisponible. Lorsque les trois options échouent, afficher ce qui manque et qui peut le résoudre. Une recherche interrompue garde la mention « recherche incomplète ».

« Jouer le plan » ouvre la relecture hypothétique à t = 20 s, 05:43, avec la lettre, le nom fictif et l’indication « Essai ». C emprunte le trajet alternatif et modifie la chambre. « Quitter sans appliquer » restitue la situation de départ. Le bouton d’exercice ne crée aucun dossier ni aucune notification. Le parcours de validation réelle reste celui de la section 8 du dossier métier.

### H4. Prévision

| Horizon | Cible | Contenu fictif | Base nécessaire pour l’application |
|---|---|---|---|
| +1 h | Fuhrpark | Un conducteur à sécuriser, 7,5 h exposées | Permis, disponibilité, trajet et dernier départ possible. |
| 7 jours | Materialwirtschaft | Huit postes jeudi, six radios libres, deux manquantes | Besoin par intervalle, disponibilité, mouvements et délai de transfert. |
| 30 jours | Unterkunft | Deux chambres à réserver avant la semaine 4 | Chevauchement des nuits A et B, contrats, réservations et capacité. |
| 90 jours | Mitarbeiter | Deux formations à envisager pour trois vacations de nuit dépendantes | Compétences, validité, équipe disponible et délai de formation. |

La projection fictive est annoncée comme telle et datée de 05:40. Le curseur possède quatre positions. Le bouton principal avance d’un horizon et revient au premier après le quatrième. Afficher un tracé ambre pointillé, une horloge fixe à 46 % de la route et le bouton « Voir le service concerné ». Toute prévision réelle doit indiquer sa base, ses hypothèses, sa date et la part inconnue.

<a id="donnees"></a>

## I. Raccorder le dessin à l’application

### I1. Ordre de travail dans le dépôt

Les noms du HTML ci-dessous servent à retrouver les comportements de référence. Les points d’intégration sont ceux de la révision h93. Les regroupements proposés ne prescrivent aucun nouveau service lorsque l’application fournit déjà la donnée.

| Chercher dans le HTML téléchargé | Reprendre dans Josan | Travail de programmation |
|---|---|---|
| `mapLayout`, `places`, `changeZoom` | [p3-karte.js](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/docs/planspiel-1215/plan/p3-karte.js#L476-L510) et [dessin de la ville](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/bild/stadt.js) | Garder une caméra, fournir les ancres de sol et de titre, éviter la collision avec le panneau, vérifier le zoom et restaurer le contexte. |
| `drawPaths`, `travel`, `carry`, `animate` | [Lumière de la sélection](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/bild/licht.js) et [traits par objet](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/dinge/stadtLicht.js) | Séparer les dépendances fixes et les acteurs temporaires. Ajouter les tracés, symboles et passages uniques pilotés par le journal. |
| `frame`, `seek`, `progress`, `setMode` | [Pouls des mises à jour](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/puls.js), [historiques des métiers](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/betrieb1221.js) et [flux](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/fluss1221.js) | Partager une horloge d’affichage, distinguer rafraîchissement, heure effective, temps du scénario et temps local de la visite. |
| `render`, `metrics`, `conditions`, `panelLive` | [État des heures](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/stunde/stand.js), [ressources partagées](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/dinge/geteilt.js), [conservation des lectures](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/quellen/halten.js) | Renvoyer le même agrégat à la carte, au résumé et au panneau. Montrer quand une source est ancienne ou partielle. |
| `psInterior`, `innerMount`, `roomSelect` | [Contrat intérieur](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/_vertrag.js), [bâtiment](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/bild/Gebaeude.jsx), [figures](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/bild/figuren.jsx), [fiche](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/lesen/innen/modell1222/bild/Fiche.jsx) | Utiliser les salles et objets lus, ajouter les six compositions, les états des portes, les animations, la visite et la sélection partagée. |
| `possible`, `advice`, `panelSim` | [Question métier](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/WennEins1222.jsx), [modèle de calcul](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/wennEinsModell1222.js) et [moteur existant](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/motor/modell.js) | Transformer les verdicts de la copie en options affichables. Montrer coûts incomplets, ressources partagées et refus. Déléguer la validation réelle à son parcours autorisé. |
| `panelPast`, `panelFuture`, `logs` | [Événements de processus](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/ablaeufe/ereignisse.js), [dossiers](https://github.com/Wilyjames/josan-app/blob/3b7ea07c9267608fd129d4af8e7ed1c0d5b089fa/src/modules/planspiel1215/host/plan1222/ablaeufe/dossiers.js) et les horizons de la V2 | Remonter à la source, reconstituer le passé avec les informations connues à la date, versionner la prévision et la comparer au résultat. |

Le fichier `host/planspiel.gen.js` est une sortie générée. Intervenir dans les sources du dessin et les composants concernés lors du développement, puis suivre la génération prévue par le dépôt. Ne pas entretenir deux moteurs de carte ni alimenter l’application en recopiant les noms fictifs du HTML.

### I2. Données minimales à rendre disponibles

| Ensemble | Champs ou sens à couvrir | Défaut de lecture |
|---|---|---|
| Périmètre | Identifiant de lecture, version du plan, période, fuseau, rôle, chantiers autorisés, dates de lecture par source et mode | Afficher la portée connue et bloquer la comparaison incompatible. |
| Fait | Identifiant stable de l’événement, révision, incident, objet, cause, origine, destination, étape, date d’effet, déclaration, réception et dernière vérification | Conserver la date inconnue, éviter de créer un faux passage récent. |
| Vacation | Chantier, position LV, service attendu, début et fin, rôle requis, personne admissible, réponse, disponibilité et minutes uniques | Nommer le contrôle manquant. Une référence introuvable ne vaut pas zéro remplaçant. |
| Ressources | Affectation du véhicule et conducteur, places, trajet, réservation par nuit, attribution du lit, articles, quantités, départ, réception et retours | Présenter « à vérifier » et déterminer les options qui restent possibles. |
| Décision simulée | Version de base, hypothèses, choix et leurs exclusions, gain par site puis gain net, coûts connus et manquants, échéance, conditions, plan de repli | Montrer le périmètre réellement calculé. Aucun classement financier certain si un poste manque. |
| Exécution et preuve | Accord, acteur habilité, opération unique, état de chaque étape, refus, dernière tentative, preuve, correction, statut final et effet mesuré | Conserver l’incident ouvert ou partiel tant que la preuve attendue manque. |

Les champs ci-dessus décrivent des besoins fonctionnels. Vérifier leurs équivalents dans les modèles du dépôt avant toute extension de stockage. La couche graphique consomme les verdicts. Le calcul de disponibilité, le contrôle d’accès et l’application des décisions restent dans les services qui en ont la responsabilité.

### I3. Cycle d’un événement réel

1. Lire ensemble le périmètre autorisé, la version de référence et les données de départ. Afficher l’état initial sans faire défiler artificiellement tout le journal.
2. À la réception d’un signal, rapprocher identifiant et révision. Ignorer une répétition identique. Pour une correction, conserver l’ancienne valeur et la nouvelle. Un message ancien ne doit pas annuler une donnée plus récente.
3. Relire les objets affectés, recalculer la situation commune et publier en une fois le nouveau résumé, le journal, les conditions, la carte et la fiche. Tant qu’un recalcul manque, marquer la mesure en cours.
4. Déduire l’événement visuel du changement constaté. Le mouvement porte son type, ses extrémités, son statut et le fait source. Si une extrémité est cachée par les droits, respecter cette limite jusque dans les traits, les textes et le détail accessible.
5. Jouer une fois le changement visible. Une simple réouverture, un zoom ou une nouvelle lecture identique ne doivent créer ni second acteur, ni seconde alerte, ni nouvelle ligne métier.
6. Si un fait arrive pendant un essai, préserver la copie et annoncer qu’une version plus récente du réel existe. Proposer le recalcul. Toute exécution autorisée exige la relecture des ressources et un nouvel accord si la situation a changé.

### I4. Animation, performance et accessibilité

Une seule horloge de rendu anime les objets mobiles. Mettre à jour leur position et leurs attributs sans reconstruire les bâtiments, les lecteurs ni tous les chemins à chaque image. Mettre en mémoire la longueur des routes tant que leur géométrie reste identique. Conserver les identifiants des objets d’une lecture à l’autre. Nettoyer les animations et écouteurs à la fermeture de la ville.

Prévoir des états distincts pour lecture arrêtée, en cours, en pause, déplacement manuel du curseur, halte de visite, intérieur ouvert, boîte de dialogue et onglet masqué. En pause, figer aussi les tirets, le toit, le chariot, les halos et la progression des portes. La vitesse s’applique à tout le scénario. L’option de mouvement réduit retire les déplacements, les pulsations et l’ouverture du toit, en gardant les chiffres, les repères et le résultat de l’étape.

La perte de connexion doit être visible même si l’animation continue dans un exercice local. En direct, la dernière date fiable reste affichée. Après reconnexion, rapprocher les faits manquants et produire un résumé du rattrapage. Une urgence réelle reste accessible dans tous les modes autorisés, avec une indication explicite de sa provenance.

<a id="ecarts"></a>

## J. Différences à gérer volontairement par rapport au prototype

| Raccourci du fichier autonome | Comportement indispensable dans l’application |
|---|---|
| Fond issu du rendu de la ville et repères fixes | Redessiner les lieux de la semaine réelle et attacher les acteurs à leurs identifiants. Respecter les accès aux fonctions absentes de la démo. |
| Horloge accélérée et arrivée à 05:52 prédéfinie | Confirmer la couverture après les faits nécessaires. À 05:52, un refus ou un conducteur absent laisse le poste ouvert. |
| Trois options, disponibilité de C garantie et montants fixes | Rechercher les candidats réels, vérifier les confirmations, déduire les coûts connus et permettre un résultat sans solution. |
| Dans l’exercice A, le lit est libéré au départ | En exploitation, une absence ne libère pas automatiquement un lit. Attendre la confirmation du changement et vérifier toutes les nuits affectées. |
| Colis et véhicule se déplacent selon une chorégraphie | Expliquer si le tracé indique un départ, un trajet envisagé ou une arrivée confirmée. Attacher chaque état à une source et conserver le dernier état fiable. |
| Les trois repères simplifient parfois le processus d’un bâtiment | Garder chaque étape réelle, son propriétaire et les tâches ouvertes derrière le groupe correspondant. Une consultation de l’intérieur ne relance aucun acte. |
| Le HTML peut relancer certains mouvements au remontage d’un intérieur. Les effets SVG ont leurs durées locales. | Rendre pause, reprise, vitesse et mouvement réduit cohérents aussi à l’intérieur. Rouvrir la fiche affiche son état sans suggérer un deuxième envoi. |
| Quelques noms conduisent à un bâtiment générique | Les profils, liens et services réels restent accessibles dans les deux sens. Aucun remplacement silencieux d’un dossier par un autre. |
| Le terme « Direct » désigne la séquence fictive du fichier | Identifier explicitement les exercices. Séparer lecture réelle, relecture du passé, hypothèses et projections même en mode compact. |
| Le dernier document apparaît avec une coche | Préciser « reçu · contrôle en attente ». Afficher la libération et le bilan uniquement selon leurs validations propres. |

<a id="livraisons"></a>

## K. Ordre de programmation et preuves attendues

| Lot | Dépendance | Travail à livrer | Condition de passage |
|---|---|---|---|
| 01 · Référence et état | Version d’intégration identifiée | Inventaire des options et rôles, rapprochement des heures, jeu d’essai horodaté, capture des écrans d’origine. | Deux ouvertures consécutives du même jeu donnent les mêmes minutes et les mêmes droits. |
| 02 · Présentation | 01 | En-tête, panneau, 30 repères de la démo, boîte des gares, calques, caméra et adaptation mobile au-dessus de la ville active. | Comparaison aux trois formats de référence, aucune perte de lieu ou de commande. |
| 03 · Horloge et acteurs | 01 et 02 | Neuf états, huit tracés, piéton, grue, colis, feuille, halos, pauses, retour arrière, lecture à quatre vitesses. | Tous les points temporels de D et E sont reproductibles sans écriture métier. |
| 04 · Intérieurs | 01 et 02, en parallèle de 03 | Rapprocher les versions W1, W2 et W3, réutiliser les pièces existantes, compléter les six compositions et les 18 repères. | Chaque fiche ouvre le bon objet et le bon état de porte aux neuf instants. |
| 05 · Visite | 03 et 04 | Six haltes, pause, saut, arrêt, retour, suivi du bon dossier et mode sans mouvement. | Tour complet, interrompu puis relancé, aucune halte doublée. |
| 06 · Modes | 01 à 04 | Passé, choix A/B/C, quatre combinaisons de contraintes, projections et restitution du contexte. | Résultats de H vérifiés, aucune confusion entre essai et direct. |
| 07 · Raccordements réels | 01 à 06 | Sources autorisées, état commun, confirmations, reprise, droits, identités, effets sur les autres chantiers et suivi des décisions. | Les contre-épreuves métier de la section 10 passent sur une base d’essai contrôlée. |
| 08 · Réception | Tous les lots | Tests de charge, mobilité et accessibilité, essais par rôle, comparaison fonctionnelle et graphique, document de preuve et procédure de retour. | Autorisation de mise en service après levée des défauts bloquants. |

Commencer par un parcours qui traverse l’ensemble de la ville, **absence → poste menacé → remplacement → véhicule → chantier → justificatif**. Le jouer dans la maquette puis sur l’assemblage candidat avec les mêmes données. Étendre ensuite le dispositif aux autres incidents, domaines et profils. La visite guidée reste un outil de démonstration et de formation.

<a id="recette"></a>

## L. Recette de fidélité à exécuter côte à côte

### L1. Méthode de comparaison

Ouvrir la maquette et l’assemblage candidat avec le même jeu, la même langue de référence, la même largeur utile et le même zoom. Conserver des captures à 1 440 × 855, 504 × 900 et 390 × 844. Compléter à 320, 768, 950 et 951 px ainsi qu’au zoom texte de 200 %. Pour les mouvements, enregistrer une courte séquence et vérifier des images intermédiaires. Un seul arrêt sur image ne permet pas de juger la trajectoire.

Les tolérances suivantes sont **proposées pour la recette**. Pour le jeu fixe, viser 3 px de différence au maximum pour une ancre après application de la même caméra, 0,15 s pour les mouvements à 1× et 0,25 s pour les haltes. Valider à l’unité près les compteurs, les rôles, les objets, l’ordre des événements et les états de confirmation. Les changements de langue et de police peuvent déplacer une étiquette tant que le lien vers le bon bâtiment reste évident et lisible.

### L2. Liste à cocher sur l’assemblage

| Contrôle | Manipulation | Résultat requis |
|---|---|---|
| ☐ P01 | Charger la ville et attendre l’absence. | La ville est visible dès l’entrée, les quatre modes et le lecteur sont utilisables. Un seul incident modifie les heures. |
| ☐ P02 | Cliquer successivement les gares 1, 3, 5 et 7. | Bonne correspondance de numéros, aucune confusion entre confirmation, preuve et bilan. |
| ☐ P03 | Sélectionner les 30 repères, zoomer puis recentrer. | Les fonctions principales restent identifiables. Chaque repère ouvre le lieu ou le détail attendu. |
| ☐ P04 | Déplacer le curseur à 7, 15, 23 et 31 s. | L’alerte, la recherche, la réponse et le lit suivent respectivement les bons segments et le bon sens. |
| ☐ P05 | À 40,5 s, examiner véhicule et caisse. | Le véhicule est à mi-distance du chemin A. La caisse proche de l’arrivée suit son propre trajet. Les compteurs restent prudents. |
| ☐ P06 | À 47 s, puis à 57 s, observer le chantier et le rapport. | Le piéton marche vers le poste et la charge bouge. À 57 s le document est à mi-distance du bureau. |
| ☐ P07 | À 60 s revenir à 12 s puis avancer à 60 s. | Un seul dossier d’incident. Les valeurs, les positions et la réception sont restaurées sans second envoi. |
| ☐ P08 | Ouvrir les six bâtiments à chaque repère temporel. | 54 combinaisons métier, dont deux états finaux partageant le même dessin intérieur. Les 18 repères ouvrent les fiches correctes. |
| ☐ P09 | Vérifier le toit à mi-ouverture, puis les portes avant et après l’accord. | Cinq toits animés, chantier à ciel ouvert. Les accès bloqués gardent une raison visible. |
| ☐ P10 | Lire la visite entière à 1× puis à 4×. | Les six haltes suivent G. Pause, passage manuel et sélection de pièce restent synchronisés. |
| ☐ P11 | Interrompre la visite, masquer l’onglet puis revenir. | Aucune action imaginaire. Le contexte et le bon instant sont restaurés. |
| ☐ P12 | Tester les quatre combinaisons de refus et panne et sélectionner A, B puis C. | A, C, C, C sont les recommandations respectives de H3. B demeure bloqué. Le trajet C part de l’hébergement. |
| ☐ P13 | Rendre C indisponible sur un jeu de recette complémentaire. | La ville indique aucune option vérifiée ou recherche incomplète selon les faits, avec une prochaine démarche. |
| ☐ P14 | Ouvrir les quatre horizons et leur service. | Bonne ressource, bon besoin et origine du calcul visibles. Les projections ne modifient pas le plan actuel. |
| ☐ P15 | Comparer journal, annonce, carte, fiche et compteurs. | Une seule version du fait, un seul poste de 450 minutes exposées et une preuve retrouvable. |
| ☐ P16 | Faire refuser le remplaçant, perdre le conducteur ou garder un lit occupé. | Résultat recalculé, condition non satisfaite visible, option correspondante non exécutable. |
| ☐ P17 | Tester une source manquante, un homonyme et un droit retiré. | Aucun faux zéro, aucune personne comptée deux fois, aucun détail non autorisé. |
| ☐ P18 | Activer le mouvement réduit et utiliser le clavier. | L’ordre et le résultat restent compréhensibles, les gestes essentiels fonctionnent sans mouvement ni souris. |
| ☐ P19 | Observer une minute calme puis injecter cent événements rapprochés. | Aucun faux départ au repos. Regroupement compréhensible et journal complet en charge. |
| ☐ P20 | Vérifier l’historique, la simulation, la visite et la prévision côté serveur. | Aucune écriture métier, notification, réservation ou déclenchement d’automate imputable à ces modes. |

**Dossier de preuve.** Pour chaque ligne, conserver révision, options, appareil, rôle, jeu d’essai, heure, attendu, observé, preuve et anomalie éventuelle. Distinguer « observé dans la maquette », « démontré sur une branche », « validé dans la ville assemblée » et « confirmé après mise en service ». Les cases ci-dessus sont volontairement ouvertes pour les futurs essais de l’application.

**Décision de livraison.** Le rendu de référence est atteint après validation des mouvements, des six lieux, de la navigation et des quatre modes. La diffusion opérationnelle exige en plus des données cohérentes, la protection des droits, la distinction entre décision et résultat et le maintien des fonctions préexistantes. Conserver un retour vers la ville précédente qui n’altère aucune donnée.

---

<a id="metier"></a>

## Dossier métier conservé · V1, V2 et contrôles complémentaires

Cette partie reprend le plan d’action antérieur. Les observations h90 et les branches citées à cette date constituent un historique de comparaison. Le pointage h93 et l’essai h94 en A priment pour l’état des développements. Les objectifs supplémentaires de direction, le dossier d’exécution réelle et les épreuves de crise restent des exigences métier distinctes des écrans du fichier de démonstration.

## 1. La décision de produit

**Conserver la ville isométrique. Faire de chaque problème visible un chemin vers une décision dont on pourra contrôler l’effet.** Le test le plus révélateur est une absence avant une prise de poste. La direction doit identifier l’engagement menacé, le responsable doit pouvoir défendre son choix de remplacement et le terrain doit confirmer ce qui s’est réellement passé. Toute la ville doit ensuite donner la même réponse.

Mes cibles d’usage proposées pour un cas courant, avec des personnes qui connaissent leur métier et découvrent l’écran, sont les suivantes.

| Temps depuis l’ouverture | Ce que la personne doit pouvoir dire ou faire sans aide |
|---|---|
| 10 secondes | « Voici le chantier prioritaire, le délai et les heures menacées. » |
| 30 secondes | « Je vois ce qui bloque, la personne qui peut agir et la preuve qui manque. » |
| 2 minutes | Comparer les possibilités, identifier le compromis et préparer une décision justifiée. |
| Après l’accord | Suivre ce qui a été fait, ce qui attend une réponse et ce qui a échoué. |
| Après la vacation | Comparer le résultat à la promesse, corriger la règle si les faits le justifient. |

Ces durées sont des objectifs à tester. Le temps de réponse d’un salarié ou d’un client reste indépendant du temps de manipulation.

### Périmètre du relevé initial h90

- **Version publique du premier relevé** du 22 décembre par le fichier chargé sur [Josan](https://www.josan-cockpit.de/lage) et le [registre de mise en ligne](https://github.com/Wilyjames/josan-app/blob/e7b1ac398d31704f35cf842440713932372cfb5d/docs/plan-1217/PROD-SHA#L1-L2). Référence h90, révision `5f2a75edf2`, fichier `index-CCsHL0yy.js`. Les branches ont continué à évoluer pendant l’analyse.
- **Écran examiné** au moyen des captures de recette [ordinateur](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/captures-plan-1222/abnahme/h90-1440-ankunft.png) et [téléphone](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/captures-plan-1222/abnahme/h90-390-gare3.png). Le navigateur interne a ouvert Mein Zwilling. La lecture de la session connectée n’a pas fonctionné. Les observations visuelles viennent de la recette, sauf mention explicite.
- **Conditions de la recette** selon le [protocole h90](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L1-L15). Application assemblée avec une semaine fictive et les réglages de production relevés à 08 h 16 UTC. Les chiffres ci-dessous décrivent ce banc. Aucune conclusion chiffrée sur l’activité réelle de Josan.
- **État du développement** distingué en trois catégories. Un fait observé à l’écran, une capacité identifiée dans le code ou les réglages et une évolution en préparation ne donnent pas la même garantie. Les contrôles proposés dans ce document restent à exécuter. Cette analyse est en lecture seule.
- **Référentiel** de [130 critères de la ville](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md) et [31 compléments V1/V2](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md). Des critères se recoupent. « En route » signifie qu’un responsable a été désigné. Les quatre mentions « prêt à vérifier » de la seconde grille attendent la recette. Ces 161 lignes ne donnent aucun pourcentage de produit achevé. Les références en lien pointent sur des versions précises du dépôt privé.

## 2. Les difficultés de lecture relevées sur h90

| Ce qui a été observé ou relevé | Conséquence pour la décision | Premier contrôle à obtenir |
|---|---|---|
| [Heures commandées](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L187) sur la semaine de test, 82,5 h dans Planspiel, 180 h dans Tagesübersicht, 532,5 h dans Zwilling-Steuerung. Ce dernier ajoute la semaine précédente. | On peut décider un renfort sur des bases différentes. L’écart entre 82,5 et 180 reste à expliquer. | Afficher les dates, les filtres et les lignes incluses. Rapprocher les trois calculs à périmètre égal, à la minute. |
| [Vue d’ensemble](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L28-L32) de sept étapes avec des chiffres utiles. Sur la capture, 82,5 h planifiées, 75 h confirmées, 7,5 h en retard à la confirmation et bilan inconnu. Les points de liaison se ressemblent et les huit conditions sont peu identifiables. | La direction doit reconstituer le problème. Une confirmation tardive peut être confondue avec une perte définitive. | Toucher les 7,5 h et retrouver les vacations exactes, leur cause, le délai et le prochain geste. |
| [Détail d’une vacation vide](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L74) avec zéro proposition et une référence de cellule inconnue. | Un défaut de lecture ressemble à une pénurie de personnel. | Séparer absence de solution, information manquante, recherche interrompue et solution sous réserve. |
| [Intérieurs et gestes](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/INVENTAIRE-PLANSPIEL-1222.md#L7-L17) avec volumes abstraits, libellés techniques, informations manquantes et deux gestes contradictoires signalés sur un lit occupé. | On doit quitter le contexte pour comprendre ou agir. | Ouvrir le lit, voir sa période d’occupation et obtenir uniquement les actions valables pour cette période et ce rôle. |
| [Référentiels décalés](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L45-L53) avec 46 anciens codes sur la carte et 117 signaux dans les intérieurs. Le dessin des parcours part de 53 modèles alors que le catalogue en lit 700. | Des processus peuvent rester invisibles depuis la ville. | Générer les correspondances depuis l’application et tester chaque signal, avec les exceptions explicitement justifiées. |
| [Essais et scénarios](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/INVENTAIRE-PLANSPIEL-1222.md#L18-L23) répartis entre quatre lieux. Le parcours du lundi en h90 illustre des étapes. | Une démonstration réussie ne valide ni la disponibilité d’un remplaçant ni le résultat sur une autre semaine. | Changer une donnée de départ et obtenir une nouvelle réponse cohérente, jusqu’à la confirmation. |
| [Application complète](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L228) à 1 440 px avec superposition en haut. À 390 px, six noms hors écran, 18 recouvrements et un titre ouvert hors cadre. Le [test isolé](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/CONCEPT-RELEVE-1222.md#L152-L158) reproduit les noms coupés, sans reproduire le bandeau. | La fiche et les commandes peuvent être difficiles à retrouver en déplacement. | Tester avec l’en-tête, la navigation et l’assistant de l’application, en clair et sombre. |
| [Deux sessions de test simultanées](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L190) sur une semaine chargée. Ville prête en 4,3 s sur ordinateur et 6,2 s sur téléphone. Lectures terminées en 6,6 s et 11,8 s. | L’utilisateur peut prendre un état incomplet pour un résultat définitif. | Distinguer visuellement la carte disponible, les données partielles et les calculs prêts. Refaire les mesures dans des conditions reproductibles. |

**Ce que je préserverais.** La ville est identifiable, la chaîne des heures structure déjà l’activité et les profils sont reliés aux métiers. Le [relevé de référence](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L19-L22) compte 57 lieux avec fiche, 55 visibles dans le contrôle, six onglets et quinze boutons de barre. Contrôler leur conservation par profil. Les écarts de visibilité liés aux droits doivent être explicités.

## 3. Complément de direction à prévoir dans le détail des indicateurs

Pour conserver l’écran de référence, garder les trois mesures compactes de B1. Au clic, ouvrir le détail de direction avec la période, le mode, la fraîcheur des données et les quatre indicateurs complémentaires du [besoin de direction](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L162-L167).

| Indicateur | Contenu et règle de calcul | Clic |
|---|---|---|
| Écart net | Minutes dues qui n’ont pas atteint le jalon attendu à l’heure de référence. Une même minute apparaît une fois dans le total. Afficher séparément le futur à risque. | Ventilation par chantier, vacation et cause principale, avec le reliquat non attribué. |
| Blocage principal | Étape ou condition qui libérerait le plus d’heures utiles si on la résolvait. Urgence critique prioritaire, même sans heures associées. | Montrer le lien responsable, la preuve et l’option la plus utile. |
| Urgences | Incidents uniques rouges et orange avec échéance. Un incident peut toucher cinq métiers et ne compter qu’une fois. | Ouvrir le dossier et les dépendances. |
| Traité automatiquement | Actions abouties, en attente, corrigées et bloquées sur la période. Distinguer le nombre d’actes des heures confirmées. | Lire l’historique, la règle appliquée et les exceptions. |

**Exemple de lecture de la capture.** « 7,5 Std. noch nicht bestätigt · Frist überschritten · Einsatzleitung ». Au clic, la ville isole les vacations concernées. L’étape de confirmation affiche l’écart. Le détail indique si le délai est passé, si le poste est effectivement découvert ou si la réponse n’a pas été reçue. Le chiffre de 45 h libérées plus loin dans la chaîne ne justifie à lui seul aucune déduction sur les heures perdues.

### La carte garde sa profondeur

1. **Chaîne de travail.** Beauftragt → Geplant → Bestätigt → Ausgeführt → Nachgewiesen → Freigegeben → Bilanz. Pour chaque étape afficher objectif, réalisé, écart arrivé à échéance, heure de mesure et profil responsable. Garder les unités propres au bilan. Mettre un nombre et un libellé sur les liaisons utiles.
2. **Huit conditions nommées.** Dossier du salarié, habilitation ou instruction sur site, véhicule et conducteur, trajet, logement, matériel, carburant, système. Au repos, réduire l’encombrement. À la sélection, afficher chaque condition requise, non requise, assurée, en attente ou bloquée. « Besoin inconnu » doit rester distinct de « aucun besoin ».
3. **Organisation.** Bascule entre le réseau des responsabilités et les dépendances de l’objet sélectionné. Une vacation allume son chantier, sa position contractuelle, les personnes autorisées, les étapes, les conditions, les processus et les justificatifs. Atténuer le reste. Le retour conserve semaine, sélection, zoom et contexte.
4. **Régulation.** Montrer l’objectif, l’écart calculé, la règle, le geste proposé et la mesure de retour. Expliquer les anticipations et les estimations avec un trait distinct et une légende. Une animation indique un changement daté. Un événement peut être relu une fois l’animation terminée.
5. **Commandes.** Une seule zone d’outils. « Seit deinem letzten Blick » s’ouvre sur demande. Le panneau de réglage se replie. Les notifications ordinaires se rangent dans le dossier. Les urgences critiques restent visibles et accessibles sans masquer le geste en cours.

## 3 bis. L’animation est-elle à la hauteur d’une grande entreprise ?

**Mon verdict est non, pour l’usage en salle de pilotage.** La ville a une identité forte et une partie des mouvements repose sur de vrais journaux. Le problème central est la facilité avec laquelle un observateur peut confondre une activité passée, un système simplement en marche et une nouvelle action exécutée. Le code rend cette confusion plausible. La fréquence à laquelle un utilisateur la commet reste à mesurer.

### Ce que fait réellement la version h90

| Mouvement | Déclencheur vérifié dans le code | Lecture possible et risque |
|---|---|---|
| [Dossier qui circule](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L748-L755) | Le dessin reprend à tour de rôle les dossiers lus et envoie un point avec un halo pendant 2,6 secondes. | Le dossier existe réellement. Son retour à l’écran ne signifie pas qu’il vient de changer d’étape. |
| [Fait nouveau](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L992-L999) | Un fait observé déclenche un passage unique de 2,4 secondes. Le dessin reprend un cercle et un halo de mêmes dimensions, avec un texte qui reste environ neuf secondes. | Le texte aide à reconnaître le fait récent. Une personne qui regarde seulement la trajectoire peut le confondre avec un dossier qui recircule. |
| [Main de l’autopilote](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L755-L756) | Quand le drapeau d’activité de l’autopilote est vrai et que la ville est animée, une minuterie relance la main environ toutes les sept secondes. | Ce mouvement prouve au plus que le mode est actif. Une action précise nécessite un fait distinct et un résultat. |
| [Relecture accélérée](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L983-L990) | L’historique est rejoué en boucle. Sa [durée](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L784-L785) varie de 45 secondes à dix minutes selon le nombre d’événements. Un pic peut être compté sans que chaque point soit dessiné. | La densité des points ne donne pas un débit de travail instantané. Revoir une transmission ne prouve aucune nouvelle transmission. |
| [Filtres de métier et liens](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L854-L889) | Les liens portent une description et les mouvements sont filtrables par métier. Le [panneau](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L954-L971) cite les dernières 24 heures et les sept derniers jours. | Base utile à conserver. La portée temporelle doit demeurer lisible une fois le panneau fermé. |
| [Actualisation des données](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/planspiel1215/host/puls.js#L6-L18) | Les changements sont regroupés avant relecture. Le mécanisme prévoit une reprise et un contrôle de secours. | La fluidité de l’animation ne renseigne ni sur la disponibilité du serveur ni sur la fraîcheur d’un objet. |

Les [réglages des flux](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/controle/CLES-PROD-1222-0816.tsv#L549-L550) et celui de l’[actualisation](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/controle/CLES-PROD-1222-0816.tsv#L1598) figurent actifs au relevé. La [mesure antérieure de l’équipe](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/PLANSPIEL-FLUX-1221.md#L32-L42) obtient 53,3 et 55,8 images par seconde sur un scénario de démonstration Chromium à 390 et 1 280 px. Elle ne mesure ni la session actuelle, ni la lisibilité, ni les performances sur un téléphone physique chargé. Le [décor](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/plan/p3-karte.js#L1004-L1018) possède aussi sa propre cadence. Toute conclusion sur les saccades réelles demanderait un essai du rendu en mouvement.

### Direction artistique et comportements que je recommande

**Quand rien n’arrive, la ville est calme.** La profondeur, les lumières des bâtiments et les voies restent visibles. Réduire les reflets et les éléments secondaires sous les noms. Garder la chaîne principale plus contrastée que le décor. Un bâtiment doit pouvoir être reconnu par sa silhouette et sa fonction. L’architecture donne l’identité du lieu. Le mouvement apporte une information datée.

| Mode toujours indiqué près de l’heure | Règle de mouvement | Commandes utiles |
|---|---|---|
| **Jetzt** · état actuel | Un fait nouvellement reçu passe une fois. Les attentes et les blocages restent sous forme de repères stables. Un automate actif a un témoin fixe. | « Dernier changement », « Pourquoi ? », « Suivre ce dossier ». |
| **Verlauf** · histoire | Les événements se rejouent selon l’heure des faits avec une horloge visible. Donner le début, la fin et la vitesse. Signaler toute répétition. | Lecture, pause, pas suivant, vitesse, retour au direct. |
| **Simulation** · hypothèse | Le tracé envisagé se superpose en pointillés avec un repère de scénario et des différences chiffrées. Le réel reste visible en référence. | Avant/après, A/B/C, revenir à l’étape, recalculer, quitter. |
| **Vorschau** · prévision | Les risques futurs apparaissent à leur échéance, avec une date et le niveau d’incertitude. | Choisir l’horizon, afficher les hypothèses, retrouver la preuve. |

**Le tracé doit raconter un changement identifiable.** Une rupture interrompt le trajet à une porte marquée. Une attente garde un symbole d’horloge et un délai. Un envoi porte un destinataire. Une réponse est un événement différent. Une fermeture montre la preuve qui l’a rendue possible. Une correction tardive indique l’ancienne et la nouvelle valeur. Éviter les boucles d’alerte, les effets de caméra imposés et les informations qui disparaissent avec le mouvement.

### Séquence proposée pour une absence, sur la ville existante

Temps indicatifs à partir de la réception d’un fait vérifié. Chaque animation peut être écourtée ou désactivée. Les données doivent être consultables dès leur arrivée.

1. **0 à 0,3 s.** Un seul repère apparaît au poste affecté. La ville conserve son cadrage. « 05:40 · Schicht A · 7,5 Std. gefährdet ». Le texte opérationnel respecte la confidentialité.
2. **0,3 à 1,2 s.** Le segment vers Bestätigt se distingue. Le détail ouvre les dépendances réelles vers trajet, logement et preuve. Une absence est comptée une seule fois.
3. **1,2 à 2 s.** Le reste de la ville redevient discret. Le blocage reste lisible sur la vacation. Une seule action principale se dégage, « Ersatz prüfen ». Si la personne s’absente de son écran, elle retrouve ce même état à son retour.
4. **Sur demande.** Le toit de l’Einsatzleitung s’ouvre. L’objet sélectionné demeure identifiable et mène à la pièce où il attend une réponse. Le chemin A montre ce qu’un remplaçant réglerait. Le chemin B révèle la vacation qu’un échange découvrirait ailleurs. Aucune hypothèse ne recolore le plan publié.
5. **Au retour du terrain.** Chaque accord déverrouille seulement la condition qu’il prouve. Si le conducteur reste indisponible, la porte du trajet reste fermée. Une fois la couverture vérifiée, une transition brève actualise le compteur. Les étapes de réalisation et de preuve restent distinctes.

### Dix tests dédiés à l’animation

| Test | Condition de réussite proposée |
|---|---|
| A1 · Ville stable pendant 60 s | Aucune exécution ou nouvelle transmission suggérée en l’absence de fait nouveau. Un témoin d’autopilote peut rester allumé. |
| A2 · Même événement reçu deux fois | Une seule transition et un seul effet comptable. |
| A3 · Relecture d’hier | L’heure rejouée est visible en permanence. Les compteurs du direct ne changent pas avec la relecture. |
| A4 · Dix événements puis cent événements rapprochés | Regroupement explicite par cause et importance, total exact et détail consultable. Une urgence critique reste visible. |
| A5 · Coupure puis reconnexion | Le direct est marqué interrompu, l’heure du dernier état demeure visible. Le rattrapage est annoncé comme tel. |
| A6 · Choix d’un scénario | Les différences restent distinctes du réel, jusque dans les pièces et sur mobile. Quitter ramène au bon cadrage. |
| A7 · Mouvement réduit et clavier | Les causes, l’ordre, la provenance, le résultat et l’action restent accessibles sans animation, sans survol et sans code couleur seul. |
| A8 · Lisibilité à 390 et 1 440 px | Aucun mouvement ne traverse un texte essentiel. Une fiche ouverte cesse de subir les déplacements non demandés. |
| A9 · Appareils cibles | Mesurer sur deux téléphones et un poste de travail pendant dix minutes. Viser 60 images/s quand un déplacement est utile, réduire les détails avant de laisser le geste perdre sa fluidité. Publier les à-coups, le délai de réponse et l’usage au repos. |
| A10 · Compréhension à froid | Essayer avec dix personnes des métiers concernés. Objectif proposé, neuf sur dix identifient en dix secondes l’objet, le sens et le statut du mouvement. Aucune ne doit prendre un essai ou une relecture pour un ordre exécuté. |

**Priorité d’animation.** Commencer par corriger la signification des mouvements dans « Jetzt », distinguer la reprise du passé et rendre les blocages persistants. Ensuite travailler l’ouverture des bâtiments et la comparaison des scénarios. Vérifier enfin la densité, les gestes tactiles, les performances et la compréhension réelle.

## 4. Entrer dans un bâtiment doit expliquer le travail

Le [contrat des intérieurs](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/CONTRAT-INNEN-1222.md#L33-L47) propose une idée forte à conserver. Le toit s’ouvre. Chaque pièce correspond à une étape du métier, les couloirs guident la progression, les vraies personnes et les vrais objets figurent au bon endroit. Une porte fermée comporte la cause du blocage et le nom du rôle responsable. Une pièce vide explique si le travail est terminé, si aucune tâche n’est attendue ou si la source manque.

### Parcours à réaliser et à essayer dans chaque métier

| Lieu | Chemin visible proposé | Geste important et preuve |
|---|---|---|
| Einsatzleitung, Teamleiter, Wochenplan | Besoin → affectation → confirmation → exécution → preuve | Chercher un remplaçant depuis la vacation. Montrer la réponse reçue et les conditions restantes. |
| Baustellen, Projekte, Projektmanager | Lot et position LV → besoin → plan → heures constatées → écart contractuel | Localiser les postes manquants, estimer le dépassement et préparer un avenant si nécessaire. Regrouper les alertes LV de même cause. |
| Mitarbeiter et Sakra | Mission → instruction → arrivée → travail → justificatif | Afficher sa prochaine action, saisir ou transmettre la preuve par le parcours existant et suivre son arrivée au bureau. |
| Verwaltung et QM | Dossier → qualifications → instruction du site → validité à l’heure de mission | Expliquer une exclusion par la condition manquante. Limiter les données personnelles au rôle autorisé. |
| Fuhrpark et Fahrgemeinschaft | Besoin → véhicule → conducteur → places → départ → retour | Remplacer le véhicule, vérifier permis, disponibilité, trajet et chevauchements. Le conducteur occupe une place selon le modèle du véhicule. |
| Kraftstoff | Plein → justificatif reçu → attribution → contrôle → anomalie ou acceptation | Rapprocher véhicule, trajet et pièce. Une anomalie potentielle reste à instruire. |
| Unterkunft | Nuit requise → disponibilité → réservation → occupation → départ | Montrer le lit, la nuit, les conflits et la date de libération. Un mouvement de date revalide toutes les nuits concernées. |
| Material | Stock utilisable → réservation → sortie → chantier → retour ou anomalie | Identifier les articles manquants et les transferts possibles. Un article réservé puis sorti n’est déduit qu’une fois. |
| Berichte et LN-Management | Réalisé → justificatif → signature → envoi → retour → acceptation ou correction | Relier la preuve au service exact. Un refus rouvre le dossier et identifie la correction attendue. |
| Anträge et Kommunikation | Demande reçue → attribution → réponse attendue → réponse reçue → clôture | Remplacer « Antrag · 1 » par le type de demande, le destinataire autorisé, l’échéance et l’état. |
| Finanzen et Statistiker | Contrat → prévu → engagé → réalisé → écart → bilan | Justifier un montant par ses composantes ou nommer la donnée manquante. Respecter les restrictions financières. |
| Geschäftsführung, Signale, Administrator, Der Zwilling | Fait → règle → décision → réalisation → contrôle | Voir les actions, les refus et les erreurs, ouvrir le dossier unique et suivre le résultat. |

**Fiche d’un objet.** Cinq réponses suffisent au premier niveau, comme le prévoit le [concept initial](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/konzept/1-KONZEPT.md#L129-L135). Qu’était-il prévu ? Qu’est-ce qui a eu lieu ? Quelle preuve existe ? Que manque-t-il ? Quel geste est possible ? Ajouter le responsable du jour, le délai, les heures en jeu, les conditions, la chronologie, les réglages et les renvois autorisés. Six interactions doivent être constantes d’un bâtiment à l’autre, avec résumé, aperçu d’impact, tri par heures, « Warum? », « Was wäre, wenn? » et historique.

**Exemple proposé pour une fiche mobile.** « Baustelle A · Montag 06:00–13:30 · 7,5 Std. offen. Ersatz fehlt. Rückmeldung bis 05:48. Zuständig ist die Einsatzleitung. » L’action principale est « Ersatz prüfen ». Si la référence du poste manque, l’action devient « Schicht im Wochenplan prüfen ». Le message indique ce qui sera réessayé après correction.

Les pièces accueillent les objets regroupés par type et étape quand ils sont nombreux. Un clic déplie le groupe en conservant le chemin. Les fiches longues et les journaux viennent en second niveau. Les documents suivent les états réels « erhalten », « zugeordnet », « geprüft », « angenommen » et les rejets éventuels. Tester aussi le dépôt sur téléphone, la réouverture au bureau, un doublon et une preuve corrigée.

## 5. Rendre les chiffres et les responsabilités incontestables

### Une définition vérifiable pour chaque valeur

- Établir pour chaque indicateur la source métier, la population, la période, le fuseau, le chantier, la version de plan, le statut exigé, l’unité, le responsable et l’heure de dernière lecture réussie. Rendre ce détail accessible au clic sur la valeur.
- Réconcilier Planspiel, Tagesübersicht, Leitstand, Mein Zwilling, Regler, Lage, Cockpit, Zwilling-Steuerung et les réponses de Josan sur une même version des données. Si une vue additionne deux semaines, le libellé et la ventilation doivent le dire avant comparaison.
- Distinguer plan publié, projet de plan, hypothèse, constat et preuve. Distinguer lecture impossible, attente, estimation, non applicable et zéro mesuré. Un montant connu seulement en partie s’affiche comme tel, avec les composantes manquantes.
- Calculer en minutes au niveau de la vacation et du poste requis, puis arrondir à l’affichage. Découper les intervalles traversant minuit ou un changement de semaine au même endroit dans toutes les vues. Essayer aussi le changement d’heure.
- Faire remonter l’écart selon deux chemins. Le premier va de la vacation au chantier et à l’entreprise. Le second va de la tâche à l’étape, au processus, à la fonction, au service puis à l’entreprise. À périmètre et échéance identiques, retrouver les mêmes minutes, avec une rubrique non attribuée visible si nécessaire.
- Compter séparément les **postes ouverts**, les **groupes de besoins en défaut**, les **personnes uniques** et les **heures**. Le [résumé par chantier](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/planspiel1215/host/machbarkeit1221.js#L40-L56) distingue déjà plusieurs quantités. Une ligne en défaut peut représenter plusieurs postes.
- Un même poste de 7,5 h affecté par une absence, une voiture et un lit compte pour 7,5 h exposées. Il garde ses trois dépendances. Une intervention qui libère seulement la voiture peut laisser ces 7,5 h entièrement ouvertes.
- Afficher la provenance de l’objectif parmi les six origines prévues par le concept, sa date et la valeur atteignable. Conserver l’objectif contractuel même si le plan courant ne l’atteint pas. Rendre visible la durée habituelle entre la survenue d’un fait et sa mesure.

### Garder la ville à jour avec toute l’application

Les [consignes de mise à jour](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/CONTRAT-INNEN-1222.md#L16-L30) imposent le contenu du jour. Les 117 signaux et les 700 processus correspondent au pointage h90. Un catalogue de 700 modèles ne signifie jamais 700 dossiers actuellement ouverts.

1. Générer un inventaire commun aux modules, à la carte, aux intérieurs, à la recherche, aux gestes et au simulateur. Pour chaque entrée, garder l’identifiant stable, la source, le profil, l’objet, l’étape, le lien retour, les conditions de visibilité et les capacités disponibles.
2. Rapprocher les 72 modules lus sur h90 et les 73 attendus historiquement. Identifier fusion, renommage, oubli ou retrait. Vérifier également les 15 profils, 17 fonctions, 10 chaînes, 1 535 lignes et 11 règles historiques de distribution sur la version réellement livrée. Traiter séparément les quatre anciens mécanismes de distribution.
3. Rendre les entrées retrouvables par recherche et lien dans les deux sens. La vue initiale montre les exceptions utiles au rôle. Le catalogue complet reste explorable à la demande. Pour un élément qui ne peut être simulé, afficher le motif et la prochaine action autorisée.
4. À chaque livraison, produire les écarts entre l’application et la ville. Signaler une entrée absente, une identité dupliquée, une route cassée, un geste sans responsable, une traduction manquante ou une donnée plus ancienne que la source. Vérifier aussi les chemins de l’application Mitarbeiter et les pièces reçues.
5. Pour chaque processus, montrer le dossier sur son étape, le titulaire, son suppléant, le porteur effectif, le délai déclaré, le délai observé et la condition de sortie. Rendre visibles les relations « lance », « informe » et « complète ». Détecter un saut d’étape, un retard, un blocage humain et une attente de fait.
6. Prévoir les quatre vues « Läuft gerade », « Wartet auf dich », « Probleme » et « Der Zwilling macht gerade ». Un dossier en attente de preuve identifie le destinataire de la demande et le moment de la prochaine relance.

### Donner une place différente à chaque rôle

La direction voit la charge globale, le risque contractuel, l’économie et les arbitrages. L’Einsatzleitung voit les postes ouverts et leurs alternatives. Le responsable de projet voit son enveloppe et les preuves. Le terrain voit sa propre mission et une action immédiate. Chaque autre profil reçoit trois priorités au plus et le reste dans « Mehr ». Classer par urgence critique puis gain net réalisable et échéance. Un écran vide pendant un chargement ne doit jamais annoncer « Alles erledigt ».

Tester une suppléance complète, de l’absence du titulaire à son retour. Réaffecter le travail ouvert avec les droits adéquats, suivre les confirmations et rendre un résumé de ce qui reste à faire. Les urgences critiques suivent un circuit direct vers la direction, même si leur score horaire est faible.

## 6. Réunir le jeu de simulation et les neuf capacités de la V2

Les [neuf capacités examinées en h90](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L29-L43) se trouvent à des niveaux différents de maturité. Une partie du travail consiste à rendre accessible dans la ville une fonction déjà disponible dans un autre module. Le reste consiste à en éprouver les limites sur les données du même instant.

| Capacité | Base identifiée | Résultat qu’il faut obtenir dans la ville | Épreuve décisive |
|---|---|---|---|
| 1 · Simulation inversée | « Der Zwilling » propose le calcul à partir du but et la résistance. | Depuis chaque écart, demander ce qui doit changer avant une échéance, avec un plafond de coût et des engagements protégés. Donner les conditions minimales et la date limite de décision. | Demander la couverture de trois nuits sans déplacer de poste confirmé. Retirer un conducteur. Expliquer quelle condition devient impossible et le plus petit assouplissement utile. |
| 2 · Faisabilité | Vérification par chantier, équipe complète et variantes A/B. | Prouver la disponibilité de l’ensemble de l’entreprise sur chaque intervalle, y compris les ressources partagées. Produire un justificatif pour la Disposition. | Deux chantiers sont faisables séparément avec la même personne ou le même véhicule. L’ensemble doit être refusé ou réorganisé. |
| 3 · Propagation | Des parcours expliquent les suites. Un moteur V2 couvre 17 types d’événements selon le relevé. | Calculer les effets sur les dossiers actifs, allumer les rôles et dépendances, mettre à jour le total et conserver un seul incident. | Une absence affecte poste, trajet, logement et futur justificatif. L’arrivée d’un remplaçant ne ferme que les dépendances effectivement réglées. |
| 4 · Optimisation | Classement de plans dans la crise et l’inversé. | Chercher des combinaisons incluant échange, renfort et transfert de ressource. Rejouer chaque option dans le même contrôle de faisabilité. | Le premier choix local prive un second chantier de sa seule personne qualifiée. Une combinaison supérieure doit être préférée ou la limite de recherche déclarée. |
| 5 · Résilience | Essais de retrait d’une ressource et comparaison de variantes. | Dessiner les dépendances critiques sur la carte, indiquer un remplaçant réel, sa validité et le plan de repli. | Retirer sans préavis une personne, un véhicule puis un logement. Mesurer les minutes encore couvertes et la dernière heure de départ viable. |
| 6 · Prévision | Horizons et curseur de temps présents en partie. | Donner pour chaque étape le risque à l’instant, aujourd’hui, cette semaine, les semaines suivantes, à 30 et 90 jours, avec hypothèses, date et fiabilité. | Rejouer une semaine passée en masquant les informations arrivées après la décision. Comparer à ce qui a finalement eu lieu. |
| 7 · Économie | Certains coûts des plans sont visibles pour la direction. | Relier la position LV, le volume, la prestation justifiable, le coût marginal, le coût engagé et l’écart au budget du projet. Donner l’effet financier supplémentaire du choix et les composantes inconnues. | Deux options couvrent les mêmes heures. L’une requiert trajet et hébergement. Masquer un tarif puis vérifier que le coût ne devient ni gratuit ni artificiellement optimal. |
| 8 · Mémoire | « Gedächtnis » et « Dossier » constituent une base. | Conserver alternatives, choix, motifs, actions, réponse du terrain, résultat, incertitude et leçon. Rappeler les précédents comparables, y compris les échecs. | Une solution souvent proposée a été refusée plusieurs fois. Retrouver les données et le contexte avant d’en tirer une règle. |
| 9 · Autopilote | Réglages par domaine et niveau dans « Einstellen ». | Expliquer ce qui a été fait, suggéré, retardé ou bloqué, le dernier et le prochain passage, les corrections humaines et le droit d’opposition. | Une donnée vieillit ou une erreur se répète. Suspendre l’action concernée, expliquer le blocage, garder la possibilité de reprendre manuellement. |

### Une seule session « Was wäre, wenn? »

Conserver les accès depuis « Wenn? », « Störungen », « Der Zwilling », « Probe » et les objets de la ville. Ils ouvrent tous la même simulation au bon endroit, avec le même point de départ. Le bandeau indique le jour, l’heure, l’auteur, la version de référence et les différences avec le réel. Quitter permet de revenir à l’objet initial. Une mise à jour réelle pendant le jeu avertit l’utilisateur et offre de recalculer.

- **Point de départ.** Copie cohérente des données autorisées à un instant donné. Séparer explicitement l’exercice fictif et la copie du présent. Une simulation n’envoie rien, ne réserve rien, ne modifie aucun dossier métier et ne déclenche aucun automate réel.
- **Événements.** Combiner absence, changement de plan, nouvelle commande, fin de chantier, arrivée d’un salarié, expiration de pièce ou contrôle, retour de LN refusé, accident. Ajouter indisponibilité de véhicule, de lit et de matériel. Les urgences réelles conservent leur circuit rapide même pendant l’exercice.
- **Gestes.** Essayer un remplacement, l’affectation d’un véhicule, une modification d’hébergement, un renfort, un transfert de matériel ou un changement de délai. Afficher les effets directs, différés et déplacés vers un autre site.
- **Réglages.** Essayer le changement d’objectif, d’échéance, de titulaire, de suppléance, de distribution ou d’autonomie sur le présent puis sur quatre semaines écoulées. Conserver la règle active jusqu’à validation distincte.
- **Comparaison.** Garder la référence « sans intervention » et deux ou trois variantes réellement différentes lorsqu’elles existent. Autoriser « aucune solution vérifiée ». Montrer pourquoi une option disparaît. Permettre de fixer une contrainte et de relancer.
- **Explication.** « Warum? » remonte du chiffre à la vacation, au fait puis à la source. « Frage an Josan » reprend le même périmètre et renvoie vers l’objet. Une réponse verbale ne peut inventer une disponibilité ni constituer un accord.

### Le contrôle de faisabilité à partager entre tous les écrans

1. Reconstituer les besoins par chantier, poste, compétence, intervalle et nuit. Réutiliser les identités réelles, y compris lors d’un changement de libellé, d’un passage de semaine ou du transfert d’un chantier hypothétique vers un projet autorisé.
2. Appliquer les contraintes obligatoires renseignées dans Josan avant les préférences. Vérifier qualifications et validités à la date visée, instructions de site, disponibilités, chevauchements, temps de déplacement, repos selon les règles configurées et protection des affectations confirmées.
3. Vérifier simultanément le conducteur et son permis, le véhicule et ses places, les départs et retours, les nuits nécessaires, les lits, le matériel en quantité et à temps. Réconcilier la réservation et la consommation réelle. Une ressource manquante ou inconnue doit être identifiable.
4. Produire pour chaque candidat les raisons d’inclusion ou d’exclusion consultables par les personnes autorisées. Distinguer « joignable », « disponible selon le plan », « accord reçu » et « affecté ». Les renforts hypothétiques sont des conditions à satisfaire.
5. Pour une nouvelle commande, proposer les deux sens. **A** conserve l’équipe et cherche les dates réalisables. **B** conserve les dates et cherche l’équipe, les moyens et les renforts. Inclure statut du lot, nature de la commande et priorité contractuelle. Une impossibilité doit fournir la première contrainte bloquante et les modifications minimales envisageables.
6. Classer les solutions admissibles selon les priorités explicites de la direction. Recommandation initiale à valider avec elle, d’abord urgences et obligations protégées, puis minutes nettes sécurisées, ensuite risque résiduel, coût supplémentaire et perturbations. Afficher les raisons du classement. Si la recherche est limitée dans le temps ou le nombre d’essais, dire « meilleure option examinée » et donner la limite.
7. Attacher au résultat un justificatif horodaté indiquant le périmètre, la version, les contraintes vérifiées, les hypothèses, les confirmations attendues, la durée de validité et le responsable. La Disposition doit pouvoir retrouver exactement les mêmes lignes.

**Pourquoi le raccordement des calculs est important.** Le [calcul inversé alimenté par le réel](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/v2/ziel/lesen/realZustand.js#L53-L89) ne fait pas entrer tous les moyens logistiques dans son calcul. Le [contrôle global hebdomadaire](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/v2/anschluss/gesamtEcht.js#L78-L113) lit déjà des ressources et dépend de besoins renseignés. Le [parcours nouveau chantier](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/planspiel1215/host/konzeptNeuAB1221.js#L2-L31) a ses propres hypothèses. Chaque proposition doit repasser par la même vérification finale. Une absence de besoin enregistré appelle une vérification tant que la non-nécessité n’est pas établie.

## 7. Historique des travaux préparés à partir de h90

Le [registre de préparation](https://github.com/Wilyjames/josan-app/blob/e7b1ac398d31704f35cf842440713932372cfb5d/docs/plan-1217/controle/FILE-PROD.tsv#L914-L956) donne des indices d’avancement. Un contrôle de branche réussi n’établit ni l’activation des options ni leur bon fonctionnement ensemble dans la session de la direction.

| Évolution retrouvée | Ce qui vaut la peine d’être réutilisé | Point restant à démontrer |
|---|---|---|
| `10428f8b98` · sources actuelles | Catalogue, signaux, contrôle de décalage. | Les 117 et 700 se retrouvent dans le dessin, les bâtiments et les parcours autorisés de la même version. |
| `14f6f205bc`, `1a4008fe88`, `2e6d63874a` · objets et intérieurs | Sélection des objets, trajets, socle des pièces. | Une vacation sélectionnée montre toute sa chaîne et ses dépendances sur les deux formats d’écran, sans perte d’ancien contenu. |
| `564e33be3b`, `3343c7490e` · simulation et remplacements | Options de remplacement, relecture avant action, trace, gestion des gestes partiels et référence de vacation. | Rejouer le poste vide de la recette avec une identité correcte, un remplaçant éligible puis aucun candidat. |
| `4d96ad7426` · optimisation | Recherche de combinaisons puis contrôle des variantes. | Vérifier les exclusions, la non-dégradation des autres chantiers et la limite de recherche. |
| [Branche P3](https://github.com/Wilyjames/josan-app/blob/350ca1ea1c89081cf1f0888d222bbe3701675973/docs/schalter/planspiel-plan-konzept-1222.md#L51-L57) · liaison de « Wenn? » à « Übernehmen » | Un bouton par possibilité est déjà prévu sous conditions d’activation. Certains remplacements après absence enregistrée, véhicule avec permis valide, lit libre et envoi de plan ont des gestes directs. D’autres cas deviennent des tâches. | Les [tests de la liaison](https://github.com/Wilyjames/josan-app/blob/350ca1ea1c89081cf1f0888d222bbe3701675973/src/modules/planspiel1215/host/__tests__/wenn-eins-hand-1222.test.jsx#L1-L6) utilisent des services simulés. Vérifier les droits et les effets après relecture de la base de test, y compris si un geste est délégué. |
| [Branche P4](https://github.com/Wilyjames/josan-app/blob/af8acf4110bc42e1a626dcfd6ad8bcc89c508c3c/docs/schalter/planspiel-wenn-eins-1222.md#L20-L41) · questions combinées | Combinaisons, variantes et exercice du lundi. | La [recherche documentée](https://github.com/Wilyjames/josan-app/blob/af8acf4110bc42e1a626dcfd6ad8bcc89c508c3c/docs/schalter/planspiel-wenn-eins-optionen-1222.md#L17-L32) borne les échanges et les essais. L’[exercice du lundi](https://github.com/Wilyjames/josan-app/blob/af8acf4110bc42e1a626dcfd6ad8bcc89c508c3c/docs/schalter/planspiel-wenn-eins-montag-1222.md#L17-L30) suppose plusieurs réponses. Tester le chemin réellement partagé avec P3. |
| `2572f22614`, `78048b6787`, `50f664bf3f` · moteur, réglages et présentation | Exploiter les corrections déjà préparées, y compris la visibilité du moteur et les délais. | Contrôler chaque rôle sur l’application assemblée. Revérifier les chevauchements, les explications des niveaux et les effets des réglages. |

**Règle de livraison proposée.** D’abord intégrer les éléments compatibles sur une même version de contrôle. Joindre les paramètres d’activation réellement testés et les sources disponibles. Rejouer les parcours complets. Ouvrir un travail nouveau uniquement sur le défaut résiduel identifié. Les numéros P3 et P4 ne prouvent pas à eux seuls qu’une branche contient l’autre.

## 8. Appliquer le plan choisi et prouver le résultat

### La carte de décision · variante de test avec tarif manquant

Sur une seule fiche, montrer l’incident, le délai de décision, la situation sans intervention, les options, la recommandation justifiée et le risque qui subsiste. Les chiffres suivants sont **inventés pour le test**. Pour cette contre-épreuve uniquement, retirer le tarif de 30 € du logement du plan C. La référence complète de la maquette reste de 125 € en H3. Chaque option porte sur la même vacation de 7,5 h. Aucun de ces coûts n’est un montant de Josan.

| Option | Gain si tout se confirme | Coût supplémentaire estimé | Condition déterminante | Décision proposée |
|---|---|---|---|---|
| A · Remplaçant local | 7,5 h | 45 € | Réponse et trajet à confirmer avant 05 h 48 | Option préférée si la personne répond à temps. |
| B · Échange | 7,5 h sur A, perte de 7,5 h sur B, gain net nul | 20 € | Déplace une affectation protégée | Écarter et indiquer le chantier qui serait découvert. |
| C · Renfort | Jusqu’à 7,5 h | 95 € hors logement | Nuit requise et tarif du lit inconnus | Préparer le repli, garder le coût incomplet et la faisabilité sous réserve. |

Tant qu’aucun remplaçant n’a confirmé et que les moyens nécessaires ne sont pas assurés, le compteur de nouvelles heures sécurisées reste à zéro dans cet exemple. La prévision, elle, peut déjà montrer un gain potentiel de 7,5 h.

### Le contrat de « Übernehmen »

1. **Préparer.** Donner à l’option une identité et une version. Détailler les écritures prévues, les tâches à distribuer, les notifications, les préalables manuels et ce qui restera incertain. Énumérer les opérations irréversibles avant accord.
2. **Contrôler.** Relire les données, les droits par chantier et les ressources au moment de l’accord. Si le conducteur, le lit, la version du planning, le coût ou une règle a changé, montrer le changement, recalculer et demander un nouvel accord sur le résultat modifié.
3. **Confirmer.** Une seule personne autorisée approuve la version affichée. Séparer la conversion d’un chantier simulé en projet réel des essais qui l’ont précédée. Un refus est tracé avec sa raison. Il ne déclenche aucune action d’exécution.
4. **Exécuter.** Respecter les dépendances. Vérifier particulièrement l’ordre entre l’envoi du plan et les tâches encore nécessaires au vu du [raccordement P3](https://github.com/Wilyjames/josan-app/blob/350ca1ea1c89081cf1f0888d222bbe3701675973/src/modules/planspiel1215/host/wennEinsHand1222.js#L120-L134). Interdire un envoi présenté comme définitif si une condition bloquante reste ouverte. Distinguer une demande de confirmation d’un plan confirmé.
5. **Reprendre.** Un double clic, une coupure ou une nouvelle tentative ne crée ni double affectation, ni double réservation, ni notification en double. Après une erreur, identifier les étapes réalisées, l’étape fautive et les suivantes suspendues. Reprendre uniquement le reste après revalidation.
6. **Annuler quand c’est possible.** « Rückgängig » énumère les actes encore réversibles. Une notification déjà reçue peut nécessiter un correctif. Conserver l’historique et contrôler que l’annulation respecte les changements intervenus depuis.
7. **Mesurer.** Dans le même dossier, distinguer gain simulé, tâche transmise, acceptation, couverture vérifiée, travail constaté, justificatif accepté et impact économique calculable. Une action technique réussie ne valide que l’étape correspondante.

### Droits et périmètre à éprouver

Vérifier sur chaque chemin de la ville les [limites prévues par la recette](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L171-L177). Simulations sans écriture métier, absence de lecture ou modification des données de paie par le jeu, parcours sensibles visibles uniquement dans leur périmètre autorisé et exclus du simulateur, aucun transfert automatique vers Lexoffice depuis ce parcours. Contrôler aussi les liens profonds, l’historique, les réponses de l’assistant, les exports et les vues partagées. Les réglages généraux de l’application peuvent évoluer indépendamment de la ville. Refaire le test sur la version et les droits réellement activés.

Une vue d’équipe ou sur grand écran doit pouvoir masquer site, noms et motifs sensibles. Tracer les consultations requises par la politique de l’application. Une personne sans accès peut connaître la conséquence opérationnelle qui lui incombe sans recevoir le motif d’absence ou les données du salarié.

## 9. Apprendre, régler, anticiper

### Prévision contre réalité

Conserver la prévision d’origine à l’instant du choix. Pour chaque fait, conserver les [quatre dates](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/v2/ansicht/zeitluecken1220/vierDaten.js#L1-L9) d’effet, de déclaration, de réception par Josan et de dernière vérification. La relecture du passé utilise les informations disponibles à l’époque. Une correction tardive est visible comme telle.

| Quand | Lecture proposée | Preuve recherchée |
|---|---|---|
| Maintenant et dans l’heure | Vacation, dernier départ possible, statut de réponse | Accord, moyen de transport et conditions opérationnelles |
| Aujourd’hui | Profil, tâches et échéances | Actions abouties, reprises, refus ou retard |
| Semaine | Projet, prestations attendues et preuves | Minutes prévues, effectuées et justifiées, causes d’écart |
| Mois | Entreprise, budget et qualité des décisions | Écart réel, prévision erronée, corrections des règles proposées |
| 30 et 90 jours | Besoin de formation, recrutement et capacité | Hypothèses documentées, créneaux futurs critiques, options et dates limites |

Comparer le prévu et le réalisé par chantier et motif. Mesurer l’erreur absolue en minutes, les alertes restées sans suite, les risques manqués, les refus et le délai médian de réponse. Publier le nombre de cas et les données manquantes. Un résultat constaté après une action ne suffit pas à lui attribuer tout le gain. Le [suivi des résultats V2](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/src/modules/v2/ansicht/ergebnis/echt.js#L21-L39) justifie de séparer constat, causalité et effet financier démontré.

### Des réglages utilisables par un responsable

- Partir de « Je veux recevoir les confirmations plus tôt ». Proposer le réglage, montrer son origine, le délai de réaction et le responsable. Montrer trois réglages utiles par profil, puis « Mehr ».
- Avant accord, rejouer les quatre dernières semaines. Afficher les retards qui auraient été signalés, les alertes supplémentaires et les minutes potentiellement concernées. Ne promettre aucune réponse humaine supplémentaire sans mesure.
- Rendre accessibles les objectifs par condition, profil et processus, les délais par entreprise, projet ou client et profil, la distribution, le titulaire, la suppléance, les limites d’action et l’escalade. Le [relevé des réglages](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/REGLER-RELEVE-1222.md#L11-L33) distingue les fonctions existantes, celles absentes de la ville et la portée client à compléter.
- Ne proposer un objectif automatisé que si une mesure suffisamment récente et une action utile existent. Tenir compte du délai entre geste et mesure. Éviter les relances répétées. Après quatre semaines tenues, proposer une adaptation explicable. En cas d’échec persistant, signaler la cause.
- Pour chaque niveau d’autonomie de 1 à 5, traduire les droits réels en une phrase en allemand. Donner des exemples d’actes permis, le délai d’opposition, les limites, la dernière erreur, les corrections et l’arrêt manuel. La montée de niveau demande une décision explicite selon les droits.
- Relier les assistants existants au point où ils peuvent aider, y compris planification et contrôle des justificatifs. Respecter les restrictions des domaines sensibles. Décrire dans la ville les sept organes du concept, leurs entrées et leurs sorties, avec une légende distinguant un chemin actif d’un raccordement incomplet.

## 10. Le lundi de 05 h 40 à 05 h 52, test de bout en bout

Le [scénario d’origine](https://github.com/Wilyjames/josan-app/blob/5f2a75edf24e3c9a582fe027284e168e99960d66/docs/planspiel-1215/konzept/1-KONZEPT.md#L243-L250) propose les étapes ci-dessous. Les variantes et les seuils de contrôle sont des recommandations de recette. Utiliser une base d’essai autorisée, des identités fictives et des destinataires de test. L’exercice simulé et la validation de l’exécution sont deux essais distincts.

| Heure | Action du testeur | Ce que les autres rôles doivent voir | Motif d’échec |
|---|---|---|---|
| 05 h 40 | Déclarer une indisponibilité sur une vacation validée de 7,5 h. | Un incident, un poste menacé, un impact sur trajet, lit et justificatif futur. | Trois alertes créent trois pertes de 7,5 h ou exposent le motif privé. |
| 05 h 41 | Rechercher trois possibilités dans un jeu construit pour en disposer. | Candidats admissibles, exclusions, délais et contraintes logistiques. | Une case inconnue se traduit par « aucun remplaçant » ou une personne déjà prise est comptée deux fois. |
| 05 h 43 | Retenir une option et transmettre une carte à l’Einsatzleitung. | L’option, les hypothèses, les actions et les accords encore attendus. | Un plan différent est appliqué, une notification est doublée ou une tâche suffit à rendre le poste vert. |
| 05 h 44 | Relire les écrans direction, responsable et terrain. | La même version du fait et les mêmes minutes dans chaque périmètre autorisé. L’état reste « en attente » si nécessaire. | Un écran garde l’ancienne situation sans signaler son retard. |
| 05 h 52 | Recevoir les confirmations et vérifier les ressources. | La couverture peut passer au vert si toutes les conditions sont réunies. La prestation et le LN restent à venir. | Le vert apparaît à heure fixe malgré un refus, un lit manquant ou un conducteur indisponible. |
| Après la vacation | Constater les heures, déposer le justificatif, accepter ou refuser la pièce puis revoir le dossier. | Écart prévu/réel, engagements tenus ou non, conséquences économiques justifiables et leçon. | La simulation d’origine est écrasée par le résultat ou le dossier est introuvable. |

### Contre-épreuves obligatoires proposées

| Cas à injecter | Résultat attendu |
|---|---|
| Le candidat A refuse à 05 h 47. | Son option expire, la ville recalcule et propose le repli encore valable. L’historique du refus reste accessible au rôle autorisé. |
| Le véhicule vient d’être attribué ailleurs entre aperçu et accord. | Relecture, conflit explicite et nouvel accord. Aucun écrasement silencieux. |
| La deuxième étape échoue après attribution du remplaçant. | Statut partiel, affectation conservée si valable, reprise unique du reste, aucun second envoi. |
| Le lit requis est occupé et la personne peut se déplacer seulement la veille. | L’option reste conditionnelle ou impossible tant que la nuit requise n’est pas résolue. |
| Trois absences, une panne et un cinquième chantier. | Comparaison globale, aucun déplacement masqué d’un poste confirmé, gain net visible par site. |
| Une seule radio est disponible pour deux postes simultanés. | Quantité insuffisante détectée, aucun double emploi, transfert réalisable proposé si possible. |
| La pièce expire en pleine mission ou le trajet traverse minuit. | Contrôle sur tout l’intervalle et sur les nuits exactes, avec le bon jour de départ. |
| Un LN est refusé après retour, puis la pièce correcte est jointe deux fois. | Réouverture ciblée, une seule correction retenue, nouvelle preuve reliée au même dossier. |
| L’utilisateur change de rôle ou perd son droit avant l’accord. | Nouvelle vérification, refus propre, aucun détail sensible et aucune mutation non autorisée. |
| Une source est indisponible, puis revient après une correction tardive. | État incomplet daté, recalcul et historique des deux versions. Aucune valeur inventée. |
| Le titulaire part, un suppléant agit, puis le titulaire revient. | Les tâches changent de porteur une fois. Le retour distingue ce qui est terminé et ce qui reste ouvert. |
| Rejeu des cas historiques R04 et R07. | Retrouver leurs jeux de données d’origine, les anonymiser et comparer les résultats attendus. Conserver « à prouver » si le cas d’origine reste introuvable. |

## 11. Ordre de livraison que je recommande

Les équipes peuvent travailler en parallèle sur les intérieurs, les calculs et les tests. La validation respecte les dépendances ci-dessous. Chaque étape produit un résultat utilisable et une preuve.

| Lot | Responsable métier et technique proposé | Livraison et critère de sortie |
|---|---|---|
| 0 · Cohérence | Direction, contrôle, responsables des données | Une semaine datée, décomptes réconciliés, cas de poste vide résolu ou expliqué, inventaire actuel, aucune régression d’accès. |
| 1 · Lecture de la ville | Design, carte, profils, responsables de bâtiments | Quatre indicateurs, sept étapes et huit conditions lisibles. Un incident et son porteur retrouvés en 30 secondes. Aucun libellé essentiel coupé. |
| 2 · Simulation commune | Disposition, planification, logistique et calcul | Un même état pour les entrées de simulation. Les combinaisons et les contraintes partagées sont vérifiées. L’option recommandée est justifiée et reproductible. |
| 3 · Exécution | Responsables métier, droits et intégration | L’option comparée correspond aux étapes réellement lancées. Tests de conflit, refus, interruption, reprise, délégation et annulation réussis. |
| 4 · Prévision et apprentissage | Contrôle de gestion, exploitation et automatisation | Comparaison au réel, impact économique, mémoire des résultats et réglages expliqués. Les limites de mesure restent visibles. |
| 5 · Validation globale | Recette indépendante et utilisateurs de chaque rôle | Ville assemblée contrôlée à 1 440 et 390 px, preuves de parcours et des critères ci-après, suivi du premier déploiement limité. |

### Téléphone, performance et preuves de livraison

- Sur ordinateur, ouvrir le détail à droite en conservant la ville. Sur téléphone, cadrer le lieu choisi, orienter son chemin verticalement et afficher une fiche repliable avec l’action principale accessible au pouce. La navigation et l’assistant ne doivent recouvrir ni texte utile ni bouton.
- Prévoir recherche, retour au dernier lieu, recentrage, clavier, focus visible, lecture d’écran du chemin et mouvement réduit. Le texte et la forme confirment la couleur. Tester à 390 et 1 440 px, puis 320, 768 et zoom texte 200 %, en thèmes clair et sombre.
- Charger d’abord le résumé fiable, la carte et les incidents utiles au rôle. Différer les historiques, les organes non ouverts et les ressources éloignées. Mutualiser les lectures identiques et ne redessiner que les éléments touchés. Donner les heures de dernière lecture et prévoir une reprise après perte de connexion.
- Reprendre la [cible du projet](https://github.com/Wilyjames/josan-app/blob/0be9efe72be27bd020027c27ecfaa5ac39f23b67/docs/plan-1217/compte2/ZUTEILUNG-LUECKEN-1222.md#L33-L35) de moins de 3 s pour l’ouverture utile. Je propose de la mesurer au 95e centile sur au moins 30 ouvertures par configuration, en séparant premier chargement et retour, avec un jeu de données dense, un appareil et un réseau documentés. Publier séparément le délai de lecture complète et le délai du calcul d’options.
- Pour chaque contrôle, conserver la version, les options activées, le rôle, la taille d’écran, la semaine anonymisée, l’état initial, les clics, le résultat attendu, le résultat obtenu, la trace après relecture et le verdict. Une capture valide un affichage. Un changement métier exige une preuve avant/après.
- Je recommande un premier exercice sur un chantier test avec direction, Einsatzleitung, terrain et logistique. Puis un essai limité sur activité autorisée, d’abord en observation, ensuite avec validation humaine. Élargir après rapprochement des résultats. Bloquer la généralisation en cas de double affectation, incohérence inexpliquée sur un même périmètre, fuite de droits, écriture pendant une simulation, envoi répété ou couverture fictive.

**Critère de réussite final.** Depuis la ville, le responsable retrouve un problème, simule une réponse, fait valider la bonne option, vérifie ses conséquences sur tous les chantiers et peut expliquer le lendemain ce qui a réellement été gagné.

<a id="tracabilite"></a>

## Annexe · Traçabilité des 161 critères du projet

Le tableau répartit chaque référence une fois selon les lots métier 0 à 5 de la section 11. Les lots de programmation 01 à 08 de K détaillent séparément le travail de reproduction de la maquette. Les liens ouvrent le libellé original dans le dépôt. Les valeurs 46 et 53 présentes dans certaines lignes historiques se lisent à la lumière du relevé H.1–H.5. Le lot indiqué est ma proposition de pilotage. Une validation complète s’effectue sur le même assemblage final.

| Lot | Contrôle | Références de recette |
|---|---|---|
| 0 | Objectifs, mesures, fraîcheur, règles et explications consultables | [3.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L56) · [3.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L57) · [3.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L58) · [3.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L62) |
| 0 | Couverture du catalogue courant et affectation aux profils | [9.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L143) · [9.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L145) · [9.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L146) · [9.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L149) |
| 0 | Données protégées, droits et séparation des exercices | [12.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L173) · [12.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L174) · [12.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L175) · [12.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L176) · [12.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L177) |
| 0 | Inventaire actualisé et détection de dérive | [H.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L49) · [H.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L50) · [H.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L51) · [H.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L53) |
| 1 | Conservation des accès et de la ville selon le profil | [V.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L19) · [V.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L20) · [V.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L21) · [V.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L22) |
| 1 | Sept étapes, huit conditions, régulation, mesure et anticipation | [2A.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L28) · [2A.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L29) · [2A.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L30) · [2A.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L31) · [2A.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L32) |
| 1 | Responsables, remplaçants, parcours et relations entre processus | [2B.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L38) · [2B.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L39) · [2B.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L40) · [2B.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L41) · [2B.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L42) |
| 1 | Objets identifiables et sélection de toutes leurs dépendances | [2C.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L48) · [2C.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L49) · [2C.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L50) |
| 1 | Objectifs, mesures, fraîcheur, règles et explications consultables | [3.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L59) · [3.10](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L65) |
| 1 | Changement de niveau, ventilation exacte et circuit d’urgence | [4.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L71) · [4.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L72) · [4.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L73) · [4.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L74) · [4.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L75) · [4.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L76) · [4.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L77) · [4.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L78) |
| 1 | Étapes des dossiers, attentes, motifs, retards et transmissions | [5.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L84) · [5.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L85) · [5.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L86) · [5.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L87) · [5.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L88) · [5.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L89) · [5.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L90) · [5.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L91) |
| 1 | Capacités interactives, explication, optimisation, assistant et historique | [7.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L114) · [7.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L115) · [7.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L116) · [7.10](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L123) · [7.13](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L126) |
| 1 | Couverture du catalogue courant et affectation aux profils | [9.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L144) · [9.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L147) · [9.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L148) |
| 1 | Priorités personnelles et accès terrain | [10.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L155) · [10.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L156) |
| 1 | Informations de direction, ressources partagées et décisions | [11.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L162) · [11.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L163) · [11.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L165) |
| 1 | Intérieurs, fiches, états et gestes adaptés | [I.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L209) · [I.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L210) · [I.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L211) · [I.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L212) · [I.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L213) · [I.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L216) · [I.9](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L217) · [I.15a](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L223) |
| 1 | Continuité entre les concepts V1 et V2 | [G.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L17) · [G.12](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L22) |
| 1 | Inventaire actualisé et détection de dérive | [H.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L52) |
| 2 | Semaine de référence, perturbations, combinaisons et comparaison | [6.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L97) · [6.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L98) · [6.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L99) · [6.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L100) · [6.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L101) · [6.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L102) · [6.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L103) · [6.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L104) · [6.9](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L105) · [6.10](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L106) |
| 2 | Capacités interactives, explication, optimisation, assistant et historique | [7.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L119) · [7.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L120) · [7.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L121) · [7.12](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L125) |
| 2 | Raccordement des organes et assistants au même calcul | [8.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L132) · [8.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L133) · [8.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L134) · [8.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L135) · [8.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L137) |
| 2 | Informations de direction, ressources partagées et décisions | [11.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L164) · [11.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L166) |
| 2 | Intérieurs, fiches, états et gestes adaptés | [I.10](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L218) · [I.11](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L219) · [I.12](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L220) · [I.13](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L221) · [I.15c](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L225) · [I.15d](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L226) |
| 2 | Continuité entre les concepts V1 et V2 | [G.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L15) · [G.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L18) · [G.9](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L19) · [G.10](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L20) · [G.11](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L21) |
| 2 | Neuf capacités de décision dans la ville | [M.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L35) · [M.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L36) · [M.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L37) · [M.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L38) · [M.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L39) |
| 3 | Semaine de référence, perturbations, combinaisons et comparaison | [6.11](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L107) · [6.12](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L108) |
| 3 | Capacités interactives, explication, optimisation, assistant et historique | [7.9](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L122) |
| 3 | Raccordement des organes et assistants au même calcul | [8.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L136) |
| 3 | Informations de direction, ressources partagées et décisions | [11.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L167) |
| 3 | Intérieurs, fiches, états et gestes adaptés | [I.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L214) · [I.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L215) · [I.15b](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L224) |
| 3 | Continuité entre les concepts V1 et V2 | [G.13](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L23) · [G.15](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L25) · [G.16](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L26) |
| 3 | Neuf capacités de décision dans la ville | [M.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L42) |
| 4 | Objectifs, mesures, fraîcheur, règles et explications consultables | [3.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L60) · [3.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L61) · [3.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L63) · [3.9](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L64) |
| 4 | Capacités interactives, explication, optimisation, assistant et historique | [7.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L117) · [7.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L118) · [7.11](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L124) |
| 4 | Réglages, mesure de l’effet et possibilité de retour | [R.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L196) · [R.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L197) · [R.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L198) · [R.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L199) · [R.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L200) · [R.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L201) · [R.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L202) · [R.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L203) |
| 4 | Intérieurs, fiches, états et gestes adaptés | [I.14](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L222) |
| 4 | Continuité entre les concepts V1 et V2 | [G.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L11) · [G.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L12) · [G.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L13) · [G.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L14) · [G.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L16) · [G.14](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L24) · [G.17](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L27) |
| 4 | Neuf capacités de décision dans la ville | [M.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L40) · [M.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L41) · [M.9](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-V1-V2-1222.md#L43) |
| 5 | Recette transverse, preuves d’état et utilisation réelle | [13.1](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L183) · [13.2](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L184) · [13.3](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L185) · [13.4](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L186) · [13.5](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L187) · [13.6](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L188) · [13.7](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L189) · [13.8](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L190) |
| 5 | Intérieurs, fiches, états et gestes adaptés | [I.16](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L227) · [I.17](https://github.com/Wilyjames/josan-app/blob/1fb22b93e0dd254b5b4bfb6855e9810251f294b1/docs/plan-1217/compte2/ABNAHME-PLAN-1222.md#L228) |
