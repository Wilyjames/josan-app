# RECHERCHE-WEB — À quoi ressemblent les meilleurs jumeaux numériques graphiques

Date : 15.12.2026. Recherche faite sur le web, ce jour.

But : trouver des règles de dessin concrètes pour l'image du Zwilling.
L'image doit se comprendre en quelques secondes.
Elle doit servir à régler, pas seulement à lire.

## Comment lire ce document

- Chaque constat porte son adresse.
- **Sans marque** : j'ai ouvert la page et lu le passage.
- **[extrait]** : je n'ai vu que l'extrait donné par le moteur de recherche. La page était fermée, ou je ne l'ai pas ouverte.
- **« de mémoire »** : je le sais sans l'avoir relu aujourd'hui. À vérifier avant de s'appuyer dessus.
- Les mots allemands entre « » sont des propositions pour l'écran. Ils évitent les mots interdits (« Soll », « Engpass », « Regelkreis », « Lücke »…). Le code fait foi.
- La norme ISA-101 est payante. Je cite des textes qui la décrivent : un article de Bill Hollifield sur isa.org, la norme d'écrans de la ville de Tulsa, et des documents de fabricants.
- La liste de ce que je n'ai pas pu ouvrir est à la fin (« Limites »).

---

## En une page — les 12 règles

1. **Trois questions, quelques secondes.** L'image répond d'abord à « ça va ? », « où ça coince ? », « qui agit ? ». On part des questions de la personne, pas de l'inventaire du système. (Bret Victor, *Magic Ink* ; Tulsa HMI Standard, niveau 1)
2. **Une image de travail, pas une image de visite.** La vue d'ensemble pure sert à regarder ; on règle sur la vue de travail, par une fiche qui s'ouvre au clic sur l'objet. (ISA-101 niveaux 1 et 2, d'après Hollifield, isa.org ; Kinaxis : « une tour de contrôle qui ne donne aucun contrôle »)
3. **La ligne principale d'abord.** Par défaut, seul le chemin le plus fréquent ; les détours sur demande ; épaisseur = volume ; une seule mesure à la fois. (Celonis Process Explorer ; Microsoft Power Automate Process Mining ; Disco)
4. **Le gris est la règle, la couleur est l'alarme.** Couleur seulement pour l'anormal, toujours avec une forme, un chiffre et un mot. (Hollifield ; control.com « Gray is Good » ; Tulsa, matrice des alarmes ; Ignition)
5. **Jamais un chiffre nu.** Chaque valeur se montre avec sa cible, sa bande normale et ses limites : on voit l'écart sans lire. (Hollifield : « un coup d'œil de deux secondes » ; Ignition, Moving Analog Indicator ; ETCS)
6. **Une seule fiche pour tous les objets.** Clic = la même fiche partout : état à gauche, valeurs et réglages à droite ; cible, mesure, action, mode, alarmes. (Siemens APL Style Guide ; Tulsa, pop-ups ; Tatsoft)
7. **On règle sur l'image, en deux temps.** Choisir, puis confirmer. Limites visibles. Cadenas sur ce qui est verrouillé. Tout est noté et se reprend. (Gleisbildstellwerk, principe des deux touches ; ETCS ; Smashing Magazine, « Action Audit & Undo »)
8. **Tout réglage montre son effet.** D'abord estimé, en deux couleurs « aujourd'hui / essai » ; ensuite mesuré, avec avant et après. (UiPath Process Simulation ; Bret Victor ; Google PAIR ; Shneiderman)
9. **Alerte → cause → choix → essai → action.** La chaîne va jusqu'au bout, sur le même écran. (o9 ; Kinaxis ; Blue Yonder ; Aspect)
10. **Qui agit se voit toujours, et se règle par tâche.** Un signe, un mot, un endroit fixe : le système ou toi. « Prêt » n'est pas « en train d'agir ». Peu de crans, nommés en clair. Plus d'automatisme ne veut pas dire moins de contrôle. (SAE J3016 lu par Koopman ; Sheridan ; Shneiderman ; Smashing, « Autonomy Dial »)
11. **Vue d'ensemble d'abord, zoom ensuite, détail à la demande.** Deux niveaux de dévoilement, trois ou quatre niveaux d'écran au plus, passages animés, positions fixes. (Shneiderman 1996 ; NN/g ; ISA-101 ; Cockburn, Karlson, Bederson 2008 ; Microsoft, semantic zoom ; ESTW : Berü + Lupe)
12. **Les mots de la personne, pas ceux du moteur.** Phrases courtes, pas de terme interne, et l'inconnu est dit (« pas mesuré », « pas joignable »). (NN/g, heuristique 2 ; NN/g, langage clair ; Apple, HomeKit)

---

## 1. Jumeau numérique d'une organisation (DTO) et jumeaux de processus

Ces outils dessinent le travail comme un chemin. Les étapes sont des boîtes. Les passages sont des flèches.

- **Définition.** Gartner décrit le DTO comme un modèle logiciel « dynamique ». Il utilise les données de marche pour montrer comment l'entreprise fonctionne, où elle en est, et comment elle réagit. Il aide les dirigeants à « explorer des options ». **[extrait]** https://www.gartner.com/doc/8166629
- **QPR** dit la même chose en une phrase : « a virtual representation of the way an enterprise operates ». Les objectifs descendent des tableaux de bord vers les fiches de mesure. Les mesures remontent. On teste un changement avant de le faire (« Validate changes before implementation »). https://www.qpr.com/solutions/digital-twin-of-an-organization
- **Celonis Process Explorer : la ligne principale d'abord.** À l'ouverture, on voit une seule ligne, du début à la fin. C'est le chemin le plus fréquent (« the most frequent end-to-end variant »). Chaque boîte porte son nombre de dossiers. (Documentation de la version 4.7.) https://help.celonis.com/cpm47/en/process-explorer
- **Celonis : « moins / plus ».** Deux réglages, « Activities » et « Connections ». Chacun a un curseur et trois boutons : « Less », « More », « Reset ». On ajoute des étapes ou des flèches quand on veut. Même page.
- **Celonis : une mesure à la fois, au choix.** Un bouton change ce que la carte montre : nombre de dossiers, nombre de passages, ou durée (médiane, moyenne, moyenne sans extrêmes). Même page.
- **Celonis : le clic filtre.** Clic sur une étape : sa fiche s'ouvre. On y lit d'où viennent les dossiers et où ils vont. On choisit « With this activity », « Without this activity », « Starting with… », « Ending with… ». Clic sur une flèche : même chose pour le passage. Même page.
- **Celonis : l'animation.** Des bulles sont les dossiers. La taille dit combien. La vitesse suit la durée réelle. Il y a lecture, pause, vitesse, et un curseur de temps. Même page.
- **Microsoft Power Automate Process Mining : mêmes règles.** Une seule mesure à la fois (« The system can display only one metric at a time »). La taille et la couleur du halo d'une boîte disent sa part dans le total. L'épaisseur de la flèche et son chiffre suivent la mesure. La carte de départ montre « the backbone of the process ». Une option garde le chemin principal sur une seule ligne (« Store the backbone activities on the same line »). https://learn.microsoft.com/en-us/power-automate/minit/process-map
- **Power Automate : curseurs et groupes.** Un panneau « Customize » a deux curseurs, « Activities » et « Paths ». On peut ranger les étapes par groupes (service, région). Chaque groupe est un cadre qu'on replie et qu'on déplie. Clic sur une boîte : fréquence, durée, reprises, argent. Même page.
- **Disco (Fluxicon) : la version la plus simple.** Curseur à 0 % = seulement le chemin le plus fréquent. À 100 % = tout. Clic = une pastille qui montre toutes les mesures d'un coup, avec un raccourci pour filtrer. Dans l'animation, les dossiers en attente sont jaune vif bordés de rouge. Quand ils s'entassent, ils deviennent une grosse bulle. On voit la file sans lire. https://fluxicon.com/book/read/mapview/
- **Conformité (UiPath).** Trois états seulement : conforme ; vu dans les faits mais pas dans le modèle ; dans le modèle mais absent des faits. Trois graphiques : les écarts par type, le taux de conformité dans le temps, le nombre d'écarts dans le temps. On peut déclarer un écart « conforme ». https://docs.uipath.com/process-mining/automation-cloud/latest/user-guide/conformance-checking
- **Celonis** range aussi les écarts dans une liste, avec une « allowlist » pour ceux qu'on accepte. **[extrait]** https://docs.celonis.com/en/exploring-deviations-in-process-adherence-manager.html
- **« Et si ? » (UiPath Process Simulation).** Cinq leviers tout prêts : sauter une étape, retirer les reprises, changer la durée d'une étape, changer la durée d'un passage, ajouter un automatisme. Le résultat se pose sur la même carte : le réel en bleu, l'essai en violet. Un bouton montre l'un, l'autre, ou les deux. La durée moyenne est recalculée. Le texte prévient : « Always use simulated results as guidance, not as a certainty. » Les essais sont gardés dans un historique. https://docs.uipath.com/process-mining/automation-cloud/latest/user-guide/process-simulation
- **« Et si ? » (SAP Signavio Process Manager).** On joue pas à pas, un dossier, ou beaucoup. La fenêtre du scénario a quatre onglets : coûts, durée, fréquence, ressources. Les attentes s'affichent en points bleus à côté de l'étape. Résultats : coûts, durée totale, heures de travail, et « bottlenecks » par couloir. On compare la version future à l'état actuel. https://learning.sap.com/courses/managing-business-processes-with-sap-signavio-solutions/basic-simulation_fbe67690-eb99-4861-9773-2b05c0144e79
- **Celonis : le jumeau sert de base de comparaison.** Le jumeau est tiré des données réelles. Chaque scénario se mesure contre lui. Le calcul donne une fourchette de résultats, pas un seul chiffre. https://www.celonis.com/blog/simulation-analysis-in-process-mining-definition-applications-and-techniques — Et : on simule « before putting them into action ». https://www.celonis.com/platform/design
- **De l'image à l'action (Celonis).** Le même outil relie « automations, workflows, AI agents, and human tasks ». Une personne est appelée « where judgment or approval is required ». Tout tourne dans des règles et des garde-fous fixés par l'entreprise. On voit ensuite « where human intervention is needed ». https://www.celonis.com/platform/process-improvement/
- **ARIS, Mavim.** ARIS parle d'une vue « continuously updated » qui relie le processus dessiné au processus réel. La page ne montre pas l'écran. https://aris.com/solution_product/process-mining — Mavim : un DTO pour faire des « What-If », bâti sur les outils Microsoft. **[extrait]** https://www.mavim.com/mavim-platform/digital-twin-of-an-organization

**Ce qu'on reprend.** Une ligne principale. Un curseur « moins / plus ». Une mesure à la fois. Le clic ouvre une fiche et filtre. L'essai se pose sur le réel, dans une autre couleur.

---

## 2. Tours de contrôle et cockpits

Ici, l'écran n'est jugé que sur une chose : est-ce qu'on peut agir ?

- **Kinaxis le dit sans détour.** Beaucoup de tours de contrôle sont « little more than glorified business intelligence software ». Elles ne recalculent pas. Elles ne savent pas essayer un scénario. Conclusion : « The end result is a control tower that doesn't actually give you any control. » (Article du 26.10.2020.) https://www.kinaxis.com/en/node/3006
- **Kinaxis : ce qu'il faut à la place.** Des alertes. Un tri par importance. Des réponses de routine automatiques. Des actions recommandées, calculées à partir des indicateurs. L'essai de scénarios pour les cas graves, avec l'effet en argent. Même page.
- **o9 : la chaîne complète.** Capter les signaux. Les traduire en effet sur l'affaire (« Translate raw signals into business impact ») : quelles commandes sont en danger, et pourquoi. Proposer plusieurs solutions (« Prescribe multiple resolution options »). Agir dans l'outil (« execute decisions directly within the platform »). Garder la trace (« auditable decision trails »). https://o9solutions.com/solutions/supply-chain-control-tower/
- **o9 : trois questions.** Que s'est-il passé ? Que va-t-il se passer ? Que faut-il faire ? Les meilleures tours donnent la cause et plusieurs actions « along with their costs and tradeoffs ». https://o9solutions.com/articles/next-gen-control-tower-and-soe
- **o9 : le partage homme / machine.** Actions automatiques pour les cas courants. La personne intervient « where judgment is required ». https://o9solutions.com/solutions/supply-chain-control-tower/
- **Blue Yonder.** Des agents surveillent, montrent les risques, et proposent « the next best action ». On compare des scénarios. La décision repart vers les systèmes qui exécutent (« push decisions back »). https://blueyonder.com/solutions/supply-chain-command-center
- **SAP IBP Control Tower.** Une alerte est liée à un dossier de suivi. On peut y attacher un « procedure playbook » : le problème, ses causes, les gestes à faire. Les utilisateurs notent le playbook. Pour résoudre, on simule chaque solution, on compare, et on garde la meilleure. **[extrait]** https://learning.sap.com/courses/mastering-the-main-features-and-function-in-sap-supply-chain-control-tower/creating-custom-alerts et https://www.sap.com/sea/products/scm/integrated-business-planning-scenario-planning.html
- **Planification du personnel (NICE CXone, « Intraday »).** Chaque chiffre réel est posé à côté de sa prévision et de leur écart. Un tableau classe les groupes par écart, le plus grand en haut. https://help.nicecxone.com/Content/dashboardwem/intradaydashboard.htm
- **Planification du personnel (Aspect).** Le pilotage dans la journée sert à « close the gap between forecasted demand and actual performance ». Les leviers sont nommés : déplacer des personnes, proposer des heures en plus ou en moins, bouger les pauses. Une fonction applique seule les corrections approuvées. Le texte demande « actionable insights, not just dashboards ». Il note que l'on apprend quand on voit l'effet de son geste dans la même journée. https://www.aspect.com/resources/intraday-management-the-real-control-point-in-modern-wfm

**Ce qu'on reprend.** Une alerte ne vient jamais seule. Elle vient avec sa cause, deux ou trois choix, leur effet, un essai, et le bouton pour agir.

---

## 3. IHM industrielles : ISA-101, écrans « haute performance », fiches (faceplates)

C'est le métier qui sait le mieux faire des écrans pour régler.

- **Quatre niveaux d'écran, pas plus.** Niveau 1 : tout le domaine de l'opérateur, sur un écran. Niveau 2 : l'écran de travail d'une unité. Niveau 3 : le détail. Niveau 4 : le diagnostic. « ISA-101 recommends no more than four levels of hierarchy. » https://www.yokogawa.com/ca/library/resources/media-publications/isa-101-toward-a-more-effective-hmi-strategy/
- **Le niveau 1 se lit, le niveau 2 se pilote.** Niveau 1 : « Control interactions are not made from this display. » Niveau 2 : l'écran principal pour surveiller et commander. Il ne s'obtient pas en recopiant le plan des tuyaux. (Bill Hollifield, 12.12.2012.) https://www.isa.org/web/acom/article/the-high-performance-hmi
- **Contenu du niveau 1 (ville de Tulsa).** Indicateurs clés. Alarmes critiques et hautes. État des gros équipements. Petites courbes. Signes de situation anormale. Il doit se saisir vite et montrer « anything that required immediate attention ». https://www.cityoftulsa.org/media/24743/tulsa-hmi-standard-final-vc.pdf
- **On dessine la tâche, pas l'installation.** « Displays are designed for functional intent rather than trying to depict exact physical layout in the field. » Ce qui n'est ni commandé ni mesuré n'est en général pas dessiné. Même document.
- **Une donnée devient une information par son repère.** « Information is data, in context, made useful. » Un indicateur montre la bande normale, les seuils d'alarme et la valeur. Avec une rangée de tels indicateurs, « a single two-second glance » suffit pour voir ce qui sort du normal, et de combien. On voit l'écart avant l'alarme. https://www.isa.org/web/acom/article/the-high-performance-hmi
- **L'indicateur à repères (Ignition).** Une flèche = la valeur mesurée. Une barre découpée = bande voulue, zones d'alarme, zones de blocage. Un repère à part = la cible (`setpointValue`). Le but : livrer l'information très vite. https://docs.inductiveautomation.com/docs/8.1/appendix/components/perspective-components/perspective-display-palette/perspective-moving-analog-indicator
- **Même idée chez Tatsoft.** Bande normale en gris. Valeur = trait foncé. Cible = petit triangle. Les zones de limite ne prennent une couleur que quand elles sont dépassées. Petite courbe de 24 heures sans grille. https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to
- **Le gris d'abord.** « Color should be used sparingly and only where attention is needed such as alarms. » Les opérateurs le résument : « Gray is Good ». Pas de couleur = rien d'anormal. https://control.com/technical-articles/going-gray/
- **Le rouge ne sert pas à dire « arrêté ».** Le rouge est une couleur d'alarme. L'état d'un appareil se dit par la clarté et par un mot. La couleur seule ne porte jamais un état important. https://www.isa.org/web/acom/article/the-high-performance-hmi
- **L'alarme : forme + couleur + chiffre.** À Tulsa : critique = losange rouge avec « 1 » ; haute = triangle jaune pointe en haut avec « 2 » ; moyenne = triangle magenta pointe en bas avec « 3 » ; basse = carré cyan avec « 4 ». Chaque forme et chaque couleur ne servent qu'à cela. Le signe se pose à côté de l'objet. Il montre l'alarme la plus grave. https://www.cityoftulsa.org/media/24743/tulsa-hmi-standard-final-vc.pdf
- **Autres règles de couleur à Tulsa.** Blanc = en marche. Gris moyen = arrêté. Vert = les cibles réglées par l'opérateur. Un gris foncé à part = « Bad data quality indication » (donnée douteuse). Même document.
- **La fiche (faceplate) : définition.** « A display, part of a display, or pop-up used for monitoring and/or direct operation of a single control loop, device, sequence, or other entity. » Même document.
- **La fiche : ce qu'elle contient.** Nom, valeur mesurée (PV), cible (SP), sortie (OP), mode (AUTO / MAN / CAS), état des alarmes. Clic gauche = la fiche. Survol = une bulle avec les valeurs clés. https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to
- **La fiche : où elle s'ouvre.** Clic sur une valeur ou un objet : la fiche s'ouvre. C'est là qu'on règle. Elle a sa place réservée : « Faceplates should not obscure the primary portion of the graphic. » https://www.isa.org/web/acom/article/the-high-performance-hmi
- **La fiche Siemens (APL) : deux colonnes.** À gauche, la zone « Status » : on y surveille. À droite, la zone « Display and operation » : on y lit les valeurs et on les règle, par une petite zone de saisie à part. Largeur fixe (440 points). Une barre et son chiffre partagent la même couleur : vert pour la mesure, bleu pour la cible, brun pour la sortie. Jaune = avertissement. Rouge = alarme ou droit manquant. La cible venue de l'extérieur est marquée « E ». La vue standard prévoit des champs pour les limites haute et basse. Le droit de la personne est vérifié avant la saisie. Le mode de marche est écrit en mots ; on le change par une zone de saisie à part. Vues de la fiche : standard, alarmes, courbes, paramètres, aperçu, lot, note. (APL Style Guide, 02/2012, chapitres 4 et 5.) https://cache.industry.siemens.com/dl/files/870/59062870/att_36655/v1/PCS7_APL_Styleguide_en_EN_en-US.pdf
- **La fiche Tulsa : quatre onglets.** « Configuration » : état, boutons, cibles, sélecteur auto / manuel, mise hors service. « Alarms » : texte rouge si active, gris sinon. « Statistics » : compteurs, min, max, moyenne. « Permissive » : ce qui empêche l'appareil de marcher. https://www.cityoftulsa.org/media/24743/tulsa-hmi-standard-final-vc.pdf
- **Le mode se dit en mots.** « Auto » : la machine commande sans l'opérateur. « Manual » : l'opérateur commande. « Local / Remote » : qui a la main, le terrain ou la salle. Même document. Un mode peut être verrouillé par la logique : la fiche ne peut alors pas le changer. **[extrait]** https://www.ge.com/digital/documentation/cimplicity/version10/oxy_ex-2/process_systems_with_cimplicity/topics/g_cimplicity_process_systems_with_cimplicity_glossaryofterms.html
- **Vite.** Tout écran à moins de 3 clics. Un écran de travail porte 50 à 60 points de commande au plus. https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to — À Tulsa, un ordre de l'opérateur doit arriver à l'automate en 2 secondes au plus (« Write Time »). La norme mesure aussi le temps jusqu'au retour visible à l'écran. https://www.cityoftulsa.org/media/24743/tulsa-hmi-standard-final-vc.pdf
- **Pas de clignotement, peu de bruit.** Le clignotement est réservé aux alarmes pas encore vues. https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to — Un site a comparé : la salle qui marchait le mieux avait des écrans gris, sans bruit, sans clignotement. Avec de bons écrans, des débutants ont fait aussi bien que les anciens. https://www.controlglobal.com/articles/2017/give-the-operators-what-they-need
- **Le signe d'alarme suit l'objet.** Formes, couleurs et mots différents par niveau. Un trait pointillé relie le signe à son appareil. On ne colore pas l'appareil en défaut. https://docs.inductiveautomation.com/docs/8.1/ignition-modules/vision/common-tasks-in-vision/high-performance-hmitechniques

**Ce qu'on reprend.** Le dessin d'ensemble est un écran de travail (niveau 2) avec un bandeau de niveau 1. On règle par une fiche, toujours la même. Gris partout, sauf là où il faut agir.

---

## 4. Postes d'aiguillage : lire et régler sur le plan des voies

Le poste d'aiguillage est le modèle le plus proche de notre dessin : un plan de voies sur lequel on agit.

- **La commande est à l'endroit de la chose.** Les touches « befinden sich im Gleisbild an der Stelle, wo sich die zugehörigen Einrichtungen auch in der Außenanlage befinden ». L'état se lit sur le plan, par des voyants de couleur. https://de.wikipedia.org/wiki/Gleisbildstellwerk
- **Deux touches en même temps.** « Zum Einleiten eines Stellvorganges müssen zwei logisch zueinander gehörende Tasten gleichzeitig bedient werden. » Touche de départ + touche d'arrivée = un itinéraire. C'est la protection contre le geste par erreur. Même page.
- **On dit le but, la machine fait le chemin.** Après les deux touches, les aiguilles se placent seules. Quand tout est vérifié, le signal passe seul au vert (« das Hauptsignal kommt selbsttätig in die Fahrtstellung »). Le train libère la voie en passant. Même page.
- **Ce qui va bouger clignote avant.** Quand le placement automatique est coupé, les aiguilles à déplacer pour le trajet prévu sont marquées par une lumière qui clignote. Même page.
- **Les gestes d'exception se voient et se comptent.** Les touches dont l'usage doit être prouvé ont un capot scellé et un compteur. Les touches de groupe ont des couleurs par famille. Même page.
- **Tableau sombre.** Un brevet décrit l'éclairage « de repos » : au repos, seules les positions des aiguilles sont éclairées. Quand un itinéraire est choisi, seuls ses éléments s'allument. L'éclairage de repos peut s'éteindre, pour ne pas gêner. En cas de panne, l'élément clignote. https://patents.google.com/patent/DE1007356B/de
- **Peu de couleurs sur la voie.** Itinéraire réservé = voie éclairée en jaune ou en blanc, selon le type de poste. Voie occupée = rouge. **[extrait]** Les sources ne sont pas d'accord sur jaune ou blanc. https://fremo-stw.sourceforge.net/fstw/subsystems/panel_io/pin_usage_ver2_spdrs60.php et https://community.3d-modellbahn.de/forums/topic/6032-gelber-balken-im-gbs
- **Un but impossible le dit tout de suite.** Chez DB, un voyant de but rouge veut dire : on ne peut pas tracer vers ce but maintenant, par exemple parce qu'une aiguille sert ailleurs. **[extrait]** https://www.dbinfrago.com/resource/blob/12595982/97b029a953b13e941164bcab5bf693d9/Ril-482-8005-NBN-2024-data.pdf
- **Vue d'ensemble + loupe (poste électronique, ESTW).** La « Bereichsübersicht (Berü) » donne la vue de tout le secteur. La « Lupe » montre un morceau avec plus de détail. Elle sert pour certaines commandes sensibles. On choisit toujours un départ puis un but, à la souris. https://de.wikipedia.org/wiki/Elektronisches_Stellwerk
- **Trois façons de commander, de la plus manuelle à la plus automatique.** Un bouton par appareil (IFS). Un bouton par itinéraire (OCS). Entrée puis sortie (NX). Au-dessus, le tracé automatique (ARS) : pour les trains prévus, il a retiré « the need for any human input at all ». https://en.wikipedia.org/wiki/Signalling_control
- **Le poste allemand a aussi ses automatismes.** « Signalselbststellbetrieb » : le même itinéraire se remet tout seul. « Programmselbststellbetrieb » : les itinéraires changent seuls, selon l'horaire. https://de.wikipedia.org/wiki/Spurplanstellwerk
- **ETCS, l'écran du conducteur : la couleur monte par crans.** Gris = dans la vitesse permise. Blanc = un but approche, pas besoin de freiner. Jaune = il faut freiner. Orange = vitesse dépassée. Rouge = le système freine lui-même. https://www.era.europa.eu/assets/driver-manual/content/CNT.html
- **ETCS : la saisie est gardée.** Valeur interdite : « ++++ » en rouge. Valeur permise mais inhabituelle : « ++++ » en jaune. Pour passer outre l'avertissement jaune, le conducteur doit tenir le bouton « Yes » pendant 2 secondes. Même page.
- **ETCS : qui conduit est écrit.** Le mode en cours a son symbole à l'écran. La conduite automatique a des états écrits : « ATO selected », « ATO ready for engagement », « ATO Failure ». Le conducteur appuie sur un bouton pour la lancer. https://www.era.europa.eu/assets/driver-manual/content/FS.html
- Sur un pupitre NX, des lumières blanches confirment l'itinéraire tracé. **[extrait]** https://www.simsig.co.uk/Forum/PostView/18407 — Rouge pour la voie occupée : « de mémoire ».

**Ce qu'on reprend.** On agit là où est la chose. On dit le but, pas le détail. Deux gestes pour valider. Ce qui va changer s'annonce. Seul l'utile est allumé. Les gestes d'exception sont comptés.

---

## 5. Schémas « grand public » premium

Ce sont des schémas de système que tout le monde comprend sans mode d'emploi.

- **Tesla, « Power Flow ».** Un écran d'accueil montre l'état du système en direct, comme une maison avec ses éléments. Des couleurs disent d'où vient l'énergie et où elle va. Dans les graphiques : soleil jaune, batterie verte, maison bleue. **[extrait]** https://www.tesla.com/support/energy/powerwall/mobile-app/software-updates et https://www.tesla.com/support/energy/powerwall/mobile-app/energy-data — Les flux sont animés par des points qui avancent : « de mémoire ».
- **Tesla : le réglage principal est un seul curseur.** « Backup Reserve » : la part de la batterie gardée pour les pannes. Valeur de départ 20 %. Sous 20 %, un signe « Low Backup Reserve » apparaît. À 100 %, les autres modes ne peuvent plus marcher, et le texte le dit. **[extrait]** https://www.tesla.com/support/energy/powerwall/mobile-app/backup-reserve
- **Tesla : les modes portent le nom du but.** « Self Powered » : la maison tourne sur le soleil stocké, une fois la nuit venue. « Time-Based Control » : l'énergie stockée sert à payer moins, selon le tarif. La réserve se dit en une ligne : « Reserve Energy for grid outages ». https://energylibrary.tesla.com/docs/Public/More/Powerhub/Residential/UserManual/en-us/GUID-0967EA08-2E61-4868-A1D1-10191DFE4D86.html — L'app montre d'où vient le courant : réseau, soleil ou batterie. https://electrek.co/2017/04/20/tesla-powerwall-solar-app/
- **Enphase : quatre onglets.** STATUS, ENERGY, ARRAY, MENU. STATUS est « a real-time window into how your energy system is functioning right now ». Les réglages portent le nom du but : « Self-Consumption », « Savings », « Full Backup ». On règle aussi la réserve gardée pour les pannes. https://enphase.com/blog/introducing-new-enphase-mobile-app
- **Sense : la taille dit la quantité, et l'inconnu est montré.** Chaque appareil est une bulle. Plus il consomme, plus la bulle est grosse. Ce que le système n'a pas encore reconnu est une bulle « Other ». **[extrait]** https://sense.com/?p=4996 et https://help.sense.com/hc/en-us/articles/1500005825882-Now-Why-Don-t-My-Bubbles-Add-Up-To-My-Total-Wattage
- **Apple (HomeKit) : les mots.** Le modèle est une hiérarchie simple : maison, pièce, accessoire. Les mots techniques ne vont jamais à l'écran : « Apps don't use the word *service* in the UI; instead, they use names that describe the service. » Les actions peuvent venir des personnes ou des automatismes. Avant d'écrire à la place de la personne, on demande. En cas de conflit, on montre les deux valeurs côte à côte. https://developer.apple.com/design/human-interface-guidelines/homekit
- **Apple : on ne devine pas un état.** Une serrure qu'on ne joint plus n'est ni « ouverte » ni « fermée » : elle est « injoignable ». **[extrait]** Cette règle vient d'une ancienne version du guide. Sa page a disparu ; la page actuelle, que j'ai ouverte, ne la reprend pas. https://developer-rno.apple.com/design/human-interface-guidelines/technologies/homekit/terminology-and-layout
- **Google Home : trois onglets, trois temps.** « Home » : ce qui est, maintenant. « Activity » : « the single history for everything that happens in your home ». « Automations » : en haut, un bandeau montre les automatismes qui vont bientôt se lancer. https://blog.google/products/google-nest/google-home-app-gemini-redesign/
- **Nest : de loin l'essentiel, de près le détail.** Le thermostat montre « the most important information from a distance ». Quand on s'approche, il « reveals a more detailed view ». https://blog.google/products/google-nest/nest-thermostat-google-tv-streamer-design-details — Sur l'écran principal, Nest a retiré du texte pour grossir un seul chiffre. **[extrait]** https://medium.com/building-for-the-home/designing-a-new-member-of-the-thermostat-family-36c81ebc5cb9 — Une petite feuille verte apparaît quand le réglage économise de l'énergie : l'effet du geste se voit tout de suite. **[extrait]** https://www.mwnewman.people.si.umich.edu/fulltext/chi2014-makingsustainable.pdf
- **Linear : ce qui rend « premium ».** Deux principes : « Don't compete for attention you haven't earned » et « Structure should be felt not seen ». En pratique : menu assombri, moins d'icônes et plus petites, moins de traits de séparation, gris plus doux, densité gardée. https://linear.app/now/behind-the-latest-design-refresh
- **Linear : trois réglages de couleur au lieu de 98.** Une couleur de base, une couleur d'accent, un contraste. Tout est aligné, en hauteur et en largeur : cela se sent plus que cela ne se voit. https://linear.app/now/how-we-redesigned-the-linear-ui
- **Linear (Karri Saarinen) : moins, mais mieux.** « The best design is opinionated. » « The simplest way to increase quality is to reduce scope. » https://www.figma.com/blog/karri-saarinens-10-rules-for-crafting-products-that-stand-out/
- **Stripe : des motifs fixes.** États vides expliqués (« Explain why a view has no data and offer a next step »). Message de résultat après chaque geste. Liste puis détail. https://docs.stripe.com/stripe-apps/patterns.md — Le style libre est limité exprès, pour que tout se ressemble. **[extrait]** https://docs.stripe.com/stripe-apps/design

**Ce qu'on reprend.** Très peu d'objets. Le flux animé porte le sens. Un seul gros chiffre par objet. Les réglages portent le nom du but. L'effet d'un réglage se voit tout de suite. L'inconnu est montré comme inconnu.

---

## 6. Plateformes de jumeaux numériques : scène, détail, temps, « et si »

- **Azure Digital Twins, 3D Scenes Studio : deux modes.** « Build » pour monter la scène. « View » pour l'utiliser : il est fait pour ceux qui exploitent, pas pour ceux qui construisent. https://learn.microsoft.com/en-us/azure/digital-twins/how-to-use-3d-scenes-studio
- **Azure : objet = dessin + données.** Un « element » relie un morceau du dessin à un jumeau de données. Un « behavior » est une règle qui change le dessin selon les données. https://learn.microsoft.com/en-us/azure/digital-twins/concepts-3d-scenes-studio
- **Azure : deux façons de montrer un état.** Colorer l'objet, ou poser une pastille (« badge ») avec une icône et une couleur. Chaque état a une étiquette écrite. https://learn.microsoft.com/en-us/azure/digital-twins/how-to-use-3d-scenes-studio
- **Azure : au clic, une fiche à quatre sortes de blocs.** « Gauge » (une jauge avec des zones de couleur), « Value » (une valeur ou une phrase), « Link » (un lien), « Data history » (la valeur dans le temps). Le but : la bonne donnée se trouve quand un état est actif. Même page.
- **Azure : une liste à côté de la scène.** Une liste « Elements » montre tous les objets et les états actifs. On peut aussi cliquer dans le dessin. https://learn.microsoft.com/en-us/azure/digital-twins/concepts-3d-scenes-studio
- **Azure : des calques par rôle.** Les « layers » créent « custom views of your scene for different roles or tasks ». Un bouton choisit les calques visibles. On peut partager un lien qui garde les calques et l'objet choisis. https://learn.microsoft.com/en-us/azure/digital-twins/how-to-use-3d-scenes-studio
- **Azure : la fraîcheur se voit.** Le bouton de rafraîchissement dit quand les données ont été lues la dernière fois. Même page.
- **AWS IoT TwinMaker.** Des étiquettes (« tags ») posées sur la scène. Une fiche (« overlay ») s'affiche par défaut seulement quand l'étiquette est choisie ; un réglage peut les montrer toutes. https://docs.aws.amazon.com/iot-twinmaker/latest/guide/scenes-ee.html — Des règles changent la couleur d'un objet. Un signe de mouvement montre une vitesse. **[extrait]** https://docs.aws.amazon.com/iot-twinmaker/latest/guide/scenes-editing-add-color-widget.html — Conseil : 200 objets au plus par scène, et retirer les détails qui n'aident pas à comprendre. https://docs.aws.amazon.com/iot-twinmaker/latest/guide/scenes-before-starting.html
- **Autodesk Tandem : la ligne de temps.** On recule et on avance dans une période, pas à pas ou en animation. Une carte de chaleur animée se pose sur le bâtiment. Des seuils déclenchent des alertes. Clic sur un élément d'un réseau : on voit à quoi il est relié, jusqu'aux pièces qu'il sert. https://aecmag.com/digital-twin/autodesk-tandem-in-2025/
- **NVIDIA Omniverse (BMW).** L'usine est bâtie et essayée en virtuel avant le réel. Les équipes décident ensemble dans la même scène, à distance. Le but : ne pas payer le changement dans l'usine qui tourne. https://blogs.nvidia.com/blog/bmw-group-nvidia-omniverse/
- **Siemens Plant Simulation.** Modèles en couches. Un outil trouve le goulot. Un diagramme de flux montre où passe la matière. Un « Experiment Manager » crée les scénarios et compare. https://en.wikipedia.org/wiki/Plant_Simulation
- **AnyLogic : comparer des essais.** À gauche, les réglages. À droite, les courbes de chaque essai, sur le même graphique. Clic sur une courbe : on retrouve les réglages qui l'ont donnée. En bas, lecture, pause, pas à pas, vitesse. **[extrait]** https://anylogic.help/anylogic/experiments/compare-runs-experiment.html et https://anylogic.help/anylogic/running/control-panel.html
- **Bentley iTwin.** Le visualiseur de base réunit : scène, outils pour choisir / cacher / mettre en avant, arbre des objets, grille des propriétés, vues gardées. **[extrait]** https://developer.bentley.com/apis/visualization
- **Recherche.** Le NIST note que le dessin des interfaces de jumeaux numériques est encore peu étudié. **[extrait]** https://www.nist.gov/node/1743811 — Une équipe d'Eindhoven propose de penser le jumeau comme une « machine à voyager dans le temps » : passé, présent, futur. **[extrait]** https://research.tue.nl/en/publications/ab906741-14db-4641-990b-f01b4407628f
- **Unity / Unreal.** Peu trouvé sur l'écran lui-même. Le guide d'Unreal conseille des commandes pour zoomer sur une partie de la scène, et des données en direct en haut de l'écran. **[extrait]** https://www.unrealengine.com/blog/getting-started-with-digital-twins

**Ce qu'on reprend.** Tous ont la même ossature : une scène, une liste, une fiche au clic, des calques, une ligne de temps, un essai à comparer. Voir la section « Anatomie commune ».

---

## 7. Recherche UX : dévoiler peu à peu, zoomer, manipuler, expliquer

- **Le mantra de Shneiderman (1996).** « Overview first, zoom and filter, then details-on-demand. » Sept tâches : vue d'ensemble, zoom, filtre, détail à la demande, relations, historique, extraction. https://infovis-wiki.net/wiki/Visual_Information-Seeking_Mantra
- **Dévoilement progressif (Jakob Nielsen, 2006).** On montre d'abord le peu qui sert souvent. Le reste est derrière un second pas. Deux conditions : bien couper entre le premier et le second ; rendre évident le passage. Limite : « designs that go beyond 2 disclosure levels typically have low usability ». Et : ce qui est montré en premier est lu comme important. https://www.nngroup.com/articles/progressive-disclosure/
- **Zoom sémantique.** Le zoom sémantique change la forme de l'objet selon l'échelle, pas seulement sa taille. https://en.wikipedia.org/wiki/Zooming_user_interface — Règles Microsoft : la disposition et le sens du défilement ne changent pas entre les niveaux ; la vue de loin tient sur trois écrans au plus ; le zoom ne change pas le sujet. https://learn.microsoft.com/en-us/windows/apps/design/controls/semantic-zoom
- **Ce que disent les essais (Cockburn, Karlson, Bederson, 2008).** Vue d'ensemble + détail : souvent la technique préférée. Son coût : relier les deux vues demande « mental effort and time ». Le zoom est « easy to do badly » : chaque saut oblige à se repérer de nouveau. Animer le passage réduit beaucoup cet effort. Déformer l'image (œil de poisson) abîme le sens des distances et rend le clic plus difficile. Les changements dans le détail doivent se voir aussitôt dans la vue d'ensemble. https://www.microsoft.com/en-us/research/wp-content/uploads/2008/01/cockburn-ComputingSurveys09.pdf
- **Manipulation directe (Shneiderman).** L'objet reste visible. On agit dessus par un geste, pas par une commande. Les actions sont rapides, petites, réversibles. L'effet se voit tout de suite. Limite : on ne peut agir que sur ce qui est visible. https://www.nngroup.com/articles/direct-manipulation/
- **Explications qu'on peut explorer (Bret Victor).** Un document « réactif » laisse le lecteur jouer avec les hypothèses de l'auteur et voir les conséquences. Geste : cliquer et tirer un chiffre dans la phrase. Le texte d'après se met à jour. Le lecteur passe de passif à actif. https://worrydream.com/ExplorableExplanations/
- **Monter et descendre l'échelle d'abstraction (Bret Victor).** Le difficile n'est pas de construire le système, c'est de le comprendre. Il faut une commande directe sur chaque paramètre et sur le temps : pause, retour, saut. On comprend en passant d'un cas précis à la vue d'ensemble, et retour. https://worrydream.com/LadderOfAbstraction/
- **Magic Ink (Bret Victor).** Le plus souvent, la personne vient comprendre, pas manipuler. Donc l'écran est d'abord un dessin d'information. Trois questions pour le concevoir : « What questions will the viewer ask? What situations will she want to compare? What decision is she trying to make? » L'interaction est un dernier recours. Quand elle existe, chaque geste doit changer le dessin de façon visible. https://worrydream.com/MagicInk/
- **Les règles de base (NN/g).** Montrer l'état du système. Parler la langue de la personne, pas le jargon interne. Donner une sortie de secours bien marquée. Demander une confirmation avant un geste lourd. Rendre visible plutôt que faire retenir. Chaque information en plus fait concurrence aux autres. Le mieux : pas besoin de mode d'emploi. https://www.nngroup.com/articles/ten-usability-heuristics/
- **Langage clair (NN/g).** Même les experts veulent des textes courts et faciles à parcourir. Phrases de 15 à 20 mots au plus. Mots connus. Un terme technique s'explique. Un seul sujet par paragraphe. https://www.nngroup.com/articles/plain-language-experts/

**Ce qu'on reprend.** Deux pas de dévoilement. Trois niveaux de zoom animés, aux mêmes places. Des gestes directs et réversibles. Des chiffres qu'on tire et dont on voit l'effet.

---

## 8. Homme et automatisme : qui agit, et qui en décide

- **L'échelle de Sheridan.** De « l'ordinateur n'aide pas » à « l'ordinateur fait et ignore l'humain ». Marches du milieu : 4 = il recommande une façon de faire ; 5 = il exécute si l'humain approuve ; 6 = il laisse un temps limité pour dire non ; 7 = il exécute et informe ; 8 = il informe seulement si on demande. Ce n'est pas un choix à deux cases : c'est un choix de niveau. (L'article liste 9 marches ; l'échelle d'origine de 1978 en a dix, d'après Shneiderman.) https://skybrary.aero/sites/default/files/bookshelf/2919.pdf
- **Trop de modes = danger.** Même article, sur l'accident Asiana 214 : personne dans le poste n'a vu que l'automate avait changé de mode. « Too many automation modes […] makes operators' mode awareness more difficult to maintain. » Même adresse.
- **Automatiser par étape.** On peut automatiser à des degrés différents : prendre l'information, l'analyser, décider, agir. (Parasuraman, Sheridan, Wickens, 2000, cités par Shneiderman.) https://arxiv.org/pdf/2002.04087v1
- **Deux axes, pas un.** Shneiderman refuse l'idée « plus d'automatisme = moins de contrôle ». Il propose deux axes. Le but : beaucoup d'automatisme ET beaucoup de contrôle humain. Six règles : montrer en continu les objets et les actions ; gestes rapides, petits, réversibles ; retour après chaque geste ; indicateur d'avancement ; compte rendu de fin ; interface stable pour dire et changer son intention. Plus : des journaux pour revoir les erreurs. Même adresse.
- **L'exemple du thermostat.** On voit la température et la cible. On change la cible. On entend ou on voit que la machine réagit. On voit la température monter. Puis la machine tient la cible toute seule. Même adresse.
- **L'exemple de l'ascenseur.** Deux boutons. Le bouton s'allume : l'intention est reçue. Un afficheur montre l'avancement. Un son dit l'arrivée. Des commandes spéciales existent pour les pompiers. Même adresse.
- **SAE J3016 (voitures) : qui conduit, qui surveille, qui reprend.** Niveaux 0 à 2 : la personne conduit, même aidée. Niveaux 3 à 5 : le système conduit. Koopman avertit : le niveau 3 crée de la confusion sur le rôle de la personne. La confusion de mode est une cause d'accident. https://users.ece.cmu.edu/~koopman/j3016/index.html — Le tableau grand public le dit en mots simples : « vous conduisez » / « vous ne conduisez pas ». **[extrait]** https://www.sae.org/site/news/2019/01/sae-updates-j3016-automated-driving-graphic
- **Super Cruise (GM) : une barre lumineuse dit qui a la main.** Vert fixe : le système dirige. Bleu : c'est vous qui dirigez. Vert clignotant : regardez la route. Rouge clignotant : reprenez le volant. **[extrait]** https://community.onstar.com/kb/support-resources/super-cruise-steering-wheel-light-bar-indicators/10244
- **Dire le mode en continu, annoncer le changement avant.** Le mode en cours est montré tout le temps. Avant un changement de mode, l'écran en donne la raison. **[extrait]** https://swov.nl/en/publicatie/guidelines-safe-hmi-design
- **Avion : « armé » n'est pas « engagé ».** Le bandeau des modes distingue le mode en marche (vert) du mode prêt à s'enclencher (blanc ou bleu selon l'avion). **[extrait]** https://skybrary.aero/articles/flight-mode-annunciator-fma
- **Le « cadran d'autonomie » (Smashing Magazine, 11.02.2026).** Quatre crans : « Observe & Suggest », « Plan & Propose », « Act with Confirmation », « Act Autonomously ». Chaque cran est une phrase à la première personne. Le réglage se fait « on a per-task-type basis ». https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/
- **Les cinq autres motifs du même article.** Aperçu de l'intention avant d'agir, avec trois boutons : « Proceed with this Plan », « Edit Plan », « Handle it Myself ». Raison donnée en clair : « Because you said X, I did Y ». Signe de confiance. Journal des actions avec retour arrière et délai écrit. Voie de secours vers une personne. Même adresse.
- **Cinq niveaux nommés par le rôle de la personne.** Opérateur, collaborateur, conseiller, approbateur, observateur. https://arxiv.org/abs/2506.12469
- **Microsoft, 18 règles homme–IA.** Entre autres : dire ce que le système sait faire (G1) ; dire pourquoi il a fait ce qu'il a fait (G11) ; montrer tout de suite l'effet d'un geste de la personne sur la suite (G16) ; donner des réglages généraux (G17) ; rendre facile de corriger (G9) et d'écarter (G8). https://www.microsoft.com/en-us/haxtoolkit/library/
- **Google PAIR.** Les gens gardent la main quand l'enjeu est haut ou quand ils aiment la tâche. Ils la donnent quand la tâche est pénible ou hors de leur portée. Il faut toujours une façon de faire à la main. Après un réglage : agir tout de suite, ou dire quand l'effet viendra. https://pair.withgoogle.com/chapter/feedback-controls/

**Ce qu'on reprend.** Le mode est écrit, tout le temps, au même endroit. Peu de modes. Chaque cran se nomme par ce que fait la personne. Le réglage est par tâche. Journal et retour arrière à tous les crans.

---

## Anatomie commune d'un jumeau numérique graphique

Les meilleurs produits ont presque tous les mêmes régions d'écran.

| Région | Ce qu'elle fait | Vu chez |
|---|---|---|
| **Bandeau du haut** | L'état en une phrase. Le nombre d'alertes. Le retour à la vue d'ensemble. Un fil d'Ariane court. | Tulsa (en-tête : titre, alarmes, retour ; un bouton devient rouge si sa zone a une alarme critique) ; Tatsoft |
| **Scène au centre** | Le dessin. Chaque objet est relié à ses données. Chaque objet se clique. | Cartes de processus (Celonis, Power Automate) ; Azure (« elements ») ; plan de voies |
| **Liste à côté** | Les mêmes objets en liste, avec les états actifs. Clic = on va à l'objet. | Azure (« Elements ») ; tours de contrôle (liste d'alertes) |
| **Fiche de l'objet** | S'ouvre au clic, près de l'objet. Valeur, jauge, historique, lien, réglage. Toujours la même forme. | Siemens APL ; Tulsa ; Azure (Gauge, Value, Link, Data history) ; Disco (pastille) ; Power Automate |
| **Calques / regards** | Choisir ce qu'on voit, selon le rôle ou la tâche. | Azure (« layers ») ; Power Automate (groupes) ; AWS (fiches visibles ou non) |
| **Curseur « moins / plus »** | Régler la quantité de détail sans changer d'écran. | Celonis (Less / More / Reset) ; Power Automate ; Disco |
| **Choix de la mesure** | Une seule mesure à la fois : combien, combien de temps, combien d'argent. | Power Automate ; Celonis |
| **Ligne de temps** | Reculer, rejouer, changer la vitesse. | Tandem ; Celonis (animation) ; Azure (historique) ; AnyLogic [extrait] |
| **Essai « et si »** | Un scénario posé sur le réel, dans une autre couleur. Comparer. Rien n'est écrit. | UiPath ; SAP Signavio ; Kinaxis ; AnyLogic [extrait] |
| **Bouton d'action** | Exécuter, après confirmation, avec les droits de la personne. | o9 ; Blue Yonder ; Celonis ; poste d'aiguillage |
| **Journal** | Qui a fait quoi, quand, pourquoi. Retour arrière. | Google Home (« Activity ») ; o9 (« auditable decision trails ») ; Smashing ; compteurs du poste d'aiguillage |
| **Mode construire / mode voir** | Les outils de montage sont à part. Celui qui pilote ne les voit pas. | Azure (Build / View) |

Trois gestes reviennent partout :

1. **Voir l'ensemble** (peu d'objets, l'anormal ressort).
2. **Choisir un objet** (clic → fiche → cause).
3. **Agir et voir l'effet** (essai → confirmation → mesure).

---

## Ce que cela implique pour notre dessin

Notre dessin : une ligne de chemin de fer à 7 gares, des maisons de rôle, un travailleur au centre, une tour de contrôle (le Zwilling), une boucle de réglage visible, une autonomie de 1 à 5.

### Ce que les sources déconseillent

- Dessiner l'inventaire complet du système au même niveau. C'est l'équivalent du plan des tuyaux recopié à l'écran (Hollifield, Tulsa). La consigne maison dit « tout reste affiché ». Les deux tiennent ensemble si le reste est petit et gris, et si seul ce qui demande un geste ressort.
- Plus de quatre niveaux d'écran (ISA-101). Plus de deux pas de dévoilement (NN/g).
- De la couleur pour décorer. Du rouge pour dire « arrêté » (Hollifield).
- Un clignotement qui dure (Tatsoft, ControlGlobal).
- Une alerte sans action possible (Kinaxis, Aspect).
- Un mode caché, ou trop de modes (Sheridan).
- Un chiffre sans repère (Hollifield).

### Les 15 recommandations

**1. Trois questions, trois endroits fixes.**
- En haut, une phrase : « Läuft. 2 Stellen brauchen dich. »
- La ligne répond à « où sont les Stunden ? ». La tour répond à « que fait le Zwilling ? ». La colonne de droite répond à « qu'est-ce qui m'attend ? ».
- Au premier regard : les 7 gares, la tour, le travailleur, la colonne. Le reste est là, petit et gris. Ordre de grandeur : une douzaine d'objets nommés. Ce chiffre est ma proposition. Les sources donnent : 50 à 60 points de commande au plus sur un écran de travail (Tatsoft), 200 objets au plus par scène (AWS).
- Le travailleur est au centre, comme la maison dans une app d'énergie : tout part de lui, tout revient à lui. Un seul gros chiffre sur lui (« Std. heute »).
- D'où ça vient : Tulsa (niveau 1), Hollifield, *Magic Ink*, Tesla [extrait], Nest.

**2. La ligne = le chemin principal. L'épaisseur et les trains disent le reste.**
- Les 7 gares sont sur une seule ligne. Chez Celonis et Microsoft, les détours et les retours sont cachés au départ. Chez nous, la consigne dit « rien n'est caché » : ils restent donc visibles, mais fins et gris. Un bouton « Mehr zeigen / Weniger zeigen » les fait monter en taille et en contraste.
- L'épaisseur de la voie = les Stunden qui passent. Un chiffre par tronçon.
- Une seule mesure à la fois, par un bouton à trois places : « Wie viel? · Wie lange? · Wie teuer? ».
- Les trains roulent à leur vitesse réelle, en proportion. Là où ça attend, ils se tassent devant la gare en un gros point. À côté : « Hier wartet es: 3 Tage ». Pas le mot « Engpass ».
- Seuls les flux bougent. Rien ne bouge pour décorer. Lecture, pause, vitesse.
- D'où ça vient : Celonis, Power Automate, Disco, SAP Signavio.

**3. Les maisons de rôle sont des calques : « Mein Teil ».**
- Choisir un rôle allume ses gares, ses trains et ses réglages. Le reste baisse.
- Les maisons sont rangées par gare, dans un cadre qu'on replie. Trait plein et discret : le pointillé est déjà pris par « noch nicht programmiert ».
- Le lien garde le rôle choisi : on peut l'envoyer à quelqu'un.
- D'où ça vient : Azure (« layers », lien partagé), Power Automate (groupes repliables), brevet DE1007356B (seul l'itinéraire choisi s'allume), Linear.

**4. Une seule fiche pour tous les objets.**
- Clic sur une gare, une maison, le travailleur, la tour ou une voie : la même fiche s'ouvre, à côté de l'objet. Elle ne cache pas la ligne.
- Colonne gauche = l'état : qui agit, « Läuft / Wartet / Gestört », une petite barre avec la bande normale.
- Colonne droite = les valeurs et les réglages : « Ziel », « Gemessen », « Abstand », « Was der Zwilling gerade tut ».
- Quatre onglets au plus : « Einstellen », « Meldungen », « Zahlen », « Was noch fehlt ».
- En bas, les trois gestes maison : « Warum? », « Und wenn? », « Verlauf ». Puis « Öffnen » vers l'app. C'est le second pas, il n'y en a pas de troisième.
- Toujours le même ordre, partout. Au survol sans clic : deux ou trois valeurs clés.
- D'où ça vient : Siemens APL (deux colonnes), Tulsa (quatre onglets), Tatsoft, Hollifield, NN/g.

**5. Chaque réglage est un repère qu'on déplace sur une barre.**
- La barre montre : la bande normale en gris, la valeur mesurée (trait foncé), la cible (petit triangle). On tire le triangle, ou on appuie sur « − / + ».
- Les butées de la barre sont les limites permises. On ne peut pas aller plus loin.
- Valeur permise mais inhabituelle : avertissement. On peut passer outre en tenant le bouton 2 secondes. Valeur interdite : impossible, avec la raison.
- Réglage verrouillé : un cadenas et une phrase (« Lohn bleibt außen », « Geld: nie automatisch »). Réglage pas encore programmé : pointillé.
- Un objet qu'on ne peut pas régler ne ressemble pas à un réglage.
- D'où ça vient : Ignition, Tatsoft, Tulsa (cibles), Siemens (limites, droit vérifié), ETCS, Tesla [extrait].

**6. Régler en deux temps : essayer, puis confirmer.**
- Temps 1. Dès qu'on bouge le repère, l'image montre l'effet estimé. Aujourd'hui en trait plein. L'essai en « fantôme », dans une seule autre couleur, sur la même ligne.
- Le chiffre vient avec sa fourchette (« 2 bis 4 Tage schneller »). Un bandeau dit : « Probe – nichts wird gespeichert ».
- Temps 2. « Übernehmen » : c'est le bouton du geste qui existe déjà, avec les droits d'aujourd'hui. Pour un geste lourd : tenir 2 secondes. « Verwerfen » remet tout.
- Le retour arrive vite : « Gespeichert ». Ordre de grandeur : 2 secondes, comme le délai d'un ordre à Tulsa.
- D'où ça vient : poste d'aiguillage (deux touches), UiPath (réel bleu, essai violet, « guidance, not a certainty »), ETCS, Tulsa, règle maison « une simulation n'écrit rien ».

**7. Mesurer l'effet réel et le laisser sur l'objet.**
- Après « Übernehmen », un petit badge reste sur l'objet : « vorher 62 % → jetzt 71 % ». Avec la date du réglage et le nombre de mesures.
- Un mot de verdict : « wirkt », « wirkt noch nicht », « wirkt nicht ». Si l'effet n'est pas encore mesurable, l'image dit quand il le sera.
- « Verlauf » : la liste datée. Qui a réglé (toi ou le Zwilling), avant → après, pourquoi. « Zurücknehmen » tant que c'est possible, avec le délai écrit.
- D'où ça vient : Shneiderman (thermostat ; retour, avancement, compte rendu), Google PAIR, Smashing (journal et retour arrière), Aspect, Tandem.

**8. La boucle se voit sur la tour : quatre lampes.**
- « Ziel » → « Messen » → « Vergleichen » → « Handeln ». La lampe allumée = l'étape en cours.
- Clic sur une lampe = le cas concret : quelle cible, quelle dernière mesure et à quelle heure, quel écart, qui agit et quoi.
- Chaque fiche reprend ces quatre mots, dans le même ordre. La boucle est donc la même partout, de la tour à la plus petite gare.
- Le mot « Regelkreis » ne vient pas à l'écran.
- D'où ça vient : Shneiderman (thermostat), fiche industrielle (cible, mesure, sortie, mode : Tatsoft, Siemens), Aspect (voir l'effet de son geste dans la même journée).

**9. Qui agit : un signe, un mot, un endroit.**
- Chaque objet porte un petit signe, toujours au même coin. Main = le Zwilling. Personne = toi. Les deux = le Zwilling propose, tu confirmes.
- Toujours avec le mot. Jamais la couleur seule.
- Deux états différents : « macht es gleich » (prêt) et « macht es gerade » (en cours).
- Sur la tour, une ligne : « Heute: 14 allein erledigt · 3 warten auf dich ». Clic = la liste.
- Quand la main passe du Zwilling à toi, l'image le dit avant, avec la raison.
- D'où ça vient : SAE lu par Koopman, Sheridan (Asiana 214), ETCS (« ready » / engagé), Tulsa (Auto / Manual en mots), Google Home (ce qui va se lancer), Super Cruise [extrait], SWOV [extrait].

**10. Autonomie 1 à 5 : un cran par tâche.**
- Sur la fiche, une échelle à 5 marches, avec les noms du code : « 1 Informieren · 2 Vorschlagen · 3 Nach Ja ausführen · 4 Selbst in Grenzen · 5 Lernt selbst ».
- Sous chaque marche, une phrase qui dit ce que TU fais (« Du entscheidest alles », « Du sagst Ja oder Nein », « Du schaust zu und kannst stoppen »).
- Le cran se règle par tâche : par gare, par Ablauf. Pas un seul bouton pour tout.
- En plus, un bouton général sur la tour, pour reprendre la main d'un coup (« Alles nur vorschlagen »).
- Marche verrouillée : un cadenas, et ce qui manque pour monter (« noch 4 Fälle »). Lohn reste à 1.
- Avant de changer de marche, une phrase dit ce qui change dès maintenant.
- Monter d'une marche ne retire rien : « Verlauf », « Anhalten » et « Zurücknehmen » restent.
- D'où ça vient : Smashing (« Autonomy Dial », par tâche), Sheridan, Shneiderman (deux axes), Microsoft G16 et G17, arXiv 2506.12469, inventaire maison (`inventar/1-regelkreis.md`, `inventar/4-profile.md`).

**11. Alerte → cause → choix → essai → action, sans quitter l'image.**
- La colonne « Wartet auf dich » a peu de lignes. Elles sont triées par ce qui est en jeu (Std., €).
- Clic sur une ligne : l'image va à l'objet. La fiche dit la cause en une phrase (« Weil … »). Puis deux ou trois choix, chacun avec son effet et son coût.
- « Ausprobieren » montre l'effet (recommandation 6). « Ausführen » agit. Si tu n'as pas le droit : la fiche dit qui l'a.
- Une alerte sans geste possible n'a pas sa place dans cette colonne.
- D'où ça vient : Kinaxis, o9, Blue Yonder, SAP [extrait], Smashing (« Because you said X, I did Y »).

**12. Trois niveaux de zoom, aux mêmes places.**
- A « Die ganze Strecke ». B « Ein Bahnhof » : ses maisons, ses Abläufe, ses signaux. C « Ein Ding » : la fiche.
- Le contenu change avec le niveau, pas seulement la taille. De loin : un point et un mot. De près : les chiffres et les réglages.
- Les gares ne bougent jamais. Le passage est animé, jamais un saut. Une mini-ligne des 7 gares reste visible aux niveaux B et C. Ce qu'on change en B se voit aussitôt sur la mini-ligne.
- Fil d'Ariane de 3 crans au plus. Tout objet à moins de 3 clics.
- Le `BILDPLAN.md` prévoit 5 crans de zoom. Les sources en conseillent moins : 4 niveaux d'écran au plus (ISA-101), 2 pas de dévoilement (NN/g). À trancher.
- D'où ça vient : Shneiderman 1996, Cockburn et al. 2008, Microsoft (semantic zoom), ESTW (Berü + Lupe), ISA-101, NN/g, Tatsoft, Nest.

**13. Le gris d'abord. La couleur dit « regarde ici ».**
- Tout ce qui va bien : graphite et gris. Une seule couleur de flux : la lumière dorée des Stunden.
- Deux couleurs d'attention au plus : « braucht dich » et « dringend ». Chacune a sa forme, son chiffre et son mot. Elles ne servent à rien d'autre.
- Avant la limite, un cran d'avertissement. Comme au train : gris, puis jaune, puis orange, puis rouge.
- Le clignotement est réservé à ce qui est nouveau et pas encore vu. Une gare qui pulse sans fin devient du bruit.
- Quand on choisit un objet, le reste baisse. Peu de traits de séparation.
- Attention : dans la grammaire maison, le gris veut déjà dire « nicht gemessen ». Si le gris devient aussi « tout va bien », il faut un autre signe pour « pas mesuré » : un contour vide ou des hachures, avec le mot. Tulsa a un gris à part pour la donnée douteuse.
- D'où ça vient : Hollifield, control.com, Tulsa, Ignition, ETCS, brevet DE1007356B, Linear.

**14. Les mots de la patronne, pas ceux du moteur.**
- Une étiquette dit ce que fait l'objet, en mots de tous les jours (« Rechnung schreiben »). Jamais le nom interne.
- Phrases de 15 à 20 mots au plus. Une idée par phrase. Tutoiement.
- L'état est écrit : « Läuft », « Wartet auf dich », « Nicht gemessen », « Geschätzt », « Noch nicht programmiert ». On ne devine jamais un état : l'inconnu est dit.
- Chaque chiffre a son unité (« Std. ») et sa fenêtre de temps.
- Les réglages portent le nom du but, pas le nom du paramètre.
- D'où ça vient : NN/g (heuristique 2, langage clair), Apple HomeKit, Tesla et Enphase (modes nommés par le but), Sense [extrait], règles maison.

**15. Le temps : hier, maintenant, et si.**
- Une seule réglette en bas, trois zones : « Verlauf » (rejouer), « Jetzt », « Und wenn? » (essai).
- Rejouer : lecture, pause, vitesse, curseur. Les trains refont leur trajet.
- En essai : le bandeau, la deuxième couleur, et sur chaque objet touché deux chiffres « heute | Probe ». On peut garder deux ou trois essais et les comparer.
- Un clic sort de l'essai et remet l'image d'aujourd'hui.
- D'où ça vient : Tandem, Celonis (animation), UiPath (historique des essais), AnyLogic [extrait], Bret Victor (commander le temps), Eindhoven [extrait].

### Comment vérifier que ça marche

- **Test des cinq secondes.** Montrer l'image à quelqu'un qui ne connaît pas le système. Lui demander : « ça va ? », « où ça coince ? », « qui agit ? ».
- **Test du réglage.** Lui demander de changer une cible, puis de dire ce qui a changé et qui agit maintenant.
- **Trois mesures simples** (reprises de Smashing) : la part des essais acceptés sans retouche ; la part des gestes repris par « Zurücknehmen » ; le nombre de fois où quelqu'un demande « pourquoi le Zwilling a fait ça ? ».
- Un bon écran se reconnaît à ceci : un débutant fait aussi bien qu'un ancien (ControlGlobal).

---

## Limites de cette recherche

- **Pages fermées (403, 404, connexion ou anti-robot).** tesla.com ; gartner.com ; docs.celonis.com (connexion) ; anylogic.help ; medium.com ; rockwellautomation.com ; automation.com ; mitre.org ; research.tue.nl ; swov.nl ; sites GM et OnStar ; mavim.com ; plusieurs pages learning.sap.com ; help.sense.com ; docs.aveva.com (page vide) ; articles skybrary.aero (hors PDF). Ce qui en vient est marqué **[extrait]**.
- **Hôte non autorisé dans cette session.** s1-live.emerson.com (livre blanc Emerson sur les écrans d'opérateur). Il faudrait l'autoriser dans les réglages réseau de la session. web.archive.org est refusé par l'outil.
- **ISA-101.** Je n'ai pas lu la norme elle-même. Les règles viennent de textes qui la décrivent.
- **Celonis.** La description précise du Process Explorer vient de la documentation de la version 4.7. La version en ligne actuelle demande une connexion.
- **Couleurs des voies au poste d'aiguillage.** Les sources ne sont pas d'accord (jaune ou blanc pour l'itinéraire). À prendre comme une idée, pas comme un fait.
- **Kinaxis, o9, Blue Yonder, QPR, Aspect.** Ce sont des pages de vendeurs. Elles disent ce que le produit promet, pas ce qu'un test indépendant a mesuré.
- **Lecture des pages.** L'outil résume les pages. J'ai redemandé mot pour mot les citations qui comptent (UiPath, ETCS, Kinaxis, Hollifield, NN/g, Smashing, Celonis, o9, Disco, Wikipedia). Les PDF (Siemens, Tulsa, Sheridan, Shneiderman, Cockburn) ont été lus en texte direct.

---

## Sources

### 1. DTO et jumeaux de processus
- https://help.celonis.com/cpm47/en/process-explorer
- https://learn.microsoft.com/en-us/power-automate/minit/process-map
- https://fluxicon.com/book/read/mapview/
- https://docs.uipath.com/process-mining/automation-cloud/latest/user-guide/process-simulation
- https://docs.uipath.com/process-mining/automation-cloud/latest/user-guide/conformance-checking
- https://learning.sap.com/courses/managing-business-processes-with-sap-signavio-solutions/basic-simulation_fbe67690-eb99-4861-9773-2b05c0144e79
- https://www.celonis.com/blog/simulation-analysis-in-process-mining-definition-applications-and-techniques
- https://www.celonis.com/platform/design
- https://www.celonis.com/platform/process-improvement/
- https://www.qpr.com/solutions/digital-twin-of-an-organization
- https://aris.com/solution_product/process-mining
- https://www.bmc.com/blogs/digital-twins/
- [extrait] https://www.gartner.com/doc/8166629
- [extrait] https://www.gartner.com/technology/media-products/reprints/softwareag/1-4SLGQDW.html
- [extrait] https://docs.celonis.com/en/exploring-deviations-in-process-adherence-manager.html
- [extrait] https://docs.celonis.com/en/action-flows.html
- [extrait] https://www.mavim.com/mavim-platform/digital-twin-of-an-organization
- [extrait] https://www.qpr.com/blog/find-root-causes-conformance-deviations-qpr-processanalyzer-20191
- [extrait] https://learning.sap.com/learning-journeys/run-business-processes-with-sap-signavio-solutions/analyzing-process-flows_a9e4c825-0fe4-4581-983f-6a194c03e84e

### 2. Tours de contrôle et cockpits
- https://www.kinaxis.com/en/node/3006
- https://o9solutions.com/solutions/supply-chain-control-tower/
- https://o9solutions.com/articles/next-gen-control-tower-and-soe
- https://blueyonder.com/solutions/supply-chain-command-center
- https://help.nicecxone.com/Content/dashboardwem/intradaydashboard.htm
- https://www.aspect.com/resources/intraday-management-the-real-control-point-in-modern-wfm
- [extrait] https://learning.sap.com/courses/mastering-the-main-features-and-function-in-sap-supply-chain-control-tower/creating-custom-alerts
- [extrait] https://www.sap.com/sea/products/scm/integrated-business-planning-scenario-planning.html
- [extrait] https://www.kinaxis.com/en/maestro
- [extrait] https://blueyonder.com/platform/control-tower

### 3. IHM industrielles
- https://www.isa.org/web/acom/article/the-high-performance-hmi
- https://www.cityoftulsa.org/media/24743/tulsa-hmi-standard-final-vc.pdf
- https://cache.industry.siemens.com/dl/files/870/59062870/att_36655/v1/PCS7_APL_Styleguide_en_EN_en-US.pdf
- https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to
- https://www.yokogawa.com/ca/library/resources/media-publications/isa-101-toward-a-more-effective-hmi-strategy/
- https://www.controlglobal.com/articles/2017/give-the-operators-what-they-need
- https://control.com/technical-articles/going-gray/
- https://docs.inductiveautomation.com/docs/8.1/ignition-modules/vision/common-tasks-in-vision/high-performance-hmitechniques
- https://docs.inductiveautomation.com/docs/8.1/appendix/components/perspective-components/perspective-display-palette/perspective-moving-analog-indicator
- [extrait] https://www.ge.com/digital/documentation/cimplicity/version10/oxy_ex-2/process_systems_with_cimplicity/topics/g_cimplicity_process_systems_with_cimplicity_glossaryofterms.html
- [extrait] https://www.rockwellautomation.com/en-us/docs/studio-5000-logix-designer/39-00/contents-ditamap/instruction-set/plantpax-instructions/ppid.html
- [extrait] https://Manualslib.com/manual/1590847/Abb-800xa.html?page=33
- [extrait] https://aveva.com/en/solutions/operations/situational-awareness

### 4. Postes d'aiguillage
- https://de.wikipedia.org/wiki/Gleisbildstellwerk
- https://de.wikipedia.org/wiki/Spurplanstellwerk
- https://de.wikipedia.org/wiki/Elektronisches_Stellwerk
- https://en.wikipedia.org/wiki/Signalling_control
- https://patents.google.com/patent/DE1007356B/de
- https://www.era.europa.eu/assets/driver-manual/content/CNT.html
- https://www.era.europa.eu/assets/driver-manual/content/FS.html
- [extrait] https://fremo-stw.sourceforge.net/fstw/subsystems/panel_io/pin_usage_ver2_spdrs60.php
- [extrait] https://community.3d-modellbahn.de/forums/topic/6032-gelber-balken-im-gbs
- [extrait] https://www.dbinfrago.com/resource/blob/12595982/97b029a953b13e941164bcab5bf693d9/Ril-482-8005-NBN-2024-data.pdf
- [extrait] https://www.simsig.co.uk/Forum/PostView/18407
- [extrait] https://webserver.jmri.org/help/en/html/tools/EntryExit.shtml

### 5. Grand public premium
- https://developer.apple.com/design/human-interface-guidelines/homekit
- https://blog.google/products/google-nest/google-home-app-gemini-redesign/
- https://blog.google/products/google-nest/nest-thermostat-google-tv-streamer-design-details
- https://enphase.com/blog/introducing-new-enphase-mobile-app
- https://energylibrary.tesla.com/docs/Public/More/Powerhub/Residential/UserManual/en-us/GUID-0967EA08-2E61-4868-A1D1-10191DFE4D86.html
- https://electrek.co/2017/04/20/tesla-powerwall-solar-app/
- https://linear.app/now/behind-the-latest-design-refresh
- https://linear.app/now/how-we-redesigned-the-linear-ui
- https://www.figma.com/blog/karri-saarinens-10-rules-for-crafting-products-that-stand-out/
- https://docs.stripe.com/stripe-apps/patterns.md
- [extrait] https://www.tesla.com/support/energy/powerwall/mobile-app/software-updates
- [extrait] https://www.tesla.com/support/energy/powerwall/mobile-app/energy-data
- [extrait] https://www.tesla.com/support/energy/powerwall/mobile-app/backup-reserve
- [extrait] https://sense.com/?p=4996
- [extrait] https://help.sense.com/hc/en-us/articles/1500005825882-Now-Why-Don-t-My-Bubbles-Add-Up-To-My-Total-Wattage
- [extrait] https://medium.com/building-for-the-home/designing-a-new-member-of-the-thermostat-family-36c81ebc5cb9
- [extrait] https://www.mwnewman.people.si.umich.edu/fulltext/chi2014-makingsustainable.pdf
- [extrait] https://developer-rno.apple.com/design/human-interface-guidelines/technologies/homekit/terminology-and-layout
- [extrait] https://docs.stripe.com/stripe-apps/design

### 6. Plateformes de jumeaux numériques
- https://learn.microsoft.com/en-us/azure/digital-twins/concepts-3d-scenes-studio
- https://learn.microsoft.com/en-us/azure/digital-twins/how-to-use-3d-scenes-studio
- https://docs.aws.amazon.com/iot-twinmaker/latest/guide/scenes-ee.html
- https://docs.aws.amazon.com/iot-twinmaker/latest/guide/scenes-before-starting.html
- [extrait] https://docs.aws.amazon.com/iot-twinmaker/latest/guide/scenes-editing-add-color-widget.html
- https://aecmag.com/digital-twin/autodesk-tandem-in-2025/
- https://blogs.nvidia.com/blog/bmw-group-nvidia-omniverse/
- https://en.wikipedia.org/wiki/Plant_Simulation
- [extrait] https://anylogic.help/anylogic/experiments/compare-runs-experiment.html
- [extrait] https://anylogic.help/anylogic/running/control-panel.html
- [extrait] https://developer.bentley.com/apis/visualization
- [extrait] https://www.siemens.com/en-us/products/tecnomatix/plant-simulation-software/
- [extrait] https://www.nist.gov/node/1743811
- [extrait] https://research.tue.nl/en/publications/ab906741-14db-4641-990b-f01b4407628f
- [extrait] https://www.unrealengine.com/blog/getting-started-with-digital-twins

### 7. Recherche UX
- https://infovis-wiki.net/wiki/Visual_Information-Seeking_Mantra
- https://www.nngroup.com/articles/progressive-disclosure/
- https://www.nngroup.com/articles/direct-manipulation/
- https://www.nngroup.com/articles/ten-usability-heuristics/
- https://www.nngroup.com/articles/plain-language-experts/
- https://en.wikipedia.org/wiki/Zooming_user_interface
- https://learn.microsoft.com/en-us/windows/apps/design/controls/semantic-zoom
- https://www.microsoft.com/en-us/research/wp-content/uploads/2008/01/cockburn-ComputingSurveys09.pdf
- https://worrydream.com/ExplorableExplanations/
- https://worrydream.com/LadderOfAbstraction/
- https://worrydream.com/MagicInk/

### 8. Homme et automatisme
- https://skybrary.aero/sites/default/files/bookshelf/2919.pdf
- https://arxiv.org/pdf/2002.04087v1
- https://users.ece.cmu.edu/~koopman/j3016/index.html
- https://smashingmagazine.com/2026/02/designing-agentic-ai-practical-ux-patterns/
- https://arxiv.org/abs/2506.12469
- https://www.microsoft.com/en-us/haxtoolkit/library/
- https://pair.withgoogle.com/chapter/feedback-controls/
- [extrait] https://www.sae.org/site/news/2019/01/sae-updates-j3016-automated-driving-graphic
- [extrait] https://qld.gov.au/transport/projects/cavi/automated-vehicles/levels-of-automation
- [extrait] https://community.onstar.com/kb/support-resources/super-cruise-steering-wheel-light-bar-indicators/10244
- [extrait] https://swov.nl/en/publicatie/guidelines-safe-hmi-design
- [extrait] https://skybrary.aero/articles/flight-mode-annunciator-fma
