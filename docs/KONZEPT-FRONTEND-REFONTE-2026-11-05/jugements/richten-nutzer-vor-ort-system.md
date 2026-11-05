**lentille**: Juge « utilisateurs » (Einsatzleitung 1440 px / Mitarbeiter 390 px gants-soleil / Lohn & LN listes longues / Geschäftsführung chiffres) — vérifié sur pièces : planches D01, D06, M05, MA1 + comptages dans le dépôt (0 @layer, 0 prefers-color-scheme, 467 hex uniques, 126 !important dans styles.js + 20 dans src/styles/*, 5 fichiers seulement avec React.lazy, ZentraleBand.jsx/ModulKopf.jsx existants, Playwright 1.64 présent, 775 fichiers de tests).
**esquisse**: LE SYSTÈME — bibliothèque de 18 Bausteine nommés, jetons complétés, CSS réel en @layer par Zentrale, migration strangler-fig mesurée par un banc « design-2026 » à cliquet.

## notes
**fidelite_proprietaire**: 8
**non_regression**: 9
**impact**: 7
**faisabilite**: 5
**coherence**: 9

## a_garder

### [1]
**idee**: P1 — un seul Kopf à trois stufen (ressort / modul / abschnitt) qui se CONTRACTE en Leiste collante de 56 px (48 px au téléphone), avec réglage Konto « immer offen | einklappen ».
**pourquoi**: Vérifié sur D06 : Datencenter = barre + fil + bande + sec-h + onglets + 4 Kpi + chips + recherche, première donnée vers y≈560/900 ; sur M05 le Wochenplan n'est pas dans le premier écran (clause « voir tout son plan d'un coup d'œil »). Planificateur : 0 clic de plus, 1 à 2 écrans de défilement en moins par ouverture, répété 50 fois par jour. D01 montre aussi le ressort Assistenz dessiné deux fois (pilules SMART sur Lage, bande sur Entscheidungen) : une seule stufe ressort règle ce doublon sans retirer une tuile.

### [2]
**idee**: P11 + P20 — jetons manquants (graisses 400-700, --dauer/--kurve, --z-*, --ic-*, surfaces --buehne*) et sombre défini UNIQUEMENT dans tokens.css, bande sombre #13233A avec liseré #3A4656.
**pourquoi**: Aucune couleur nouvelle (C.shell2/shell3 existants), répond mot pour mot à « tout doit vraiment être en dark mode, raffiné » et au constat K01 (bande fondue dans le fond). Coût petit, c'est le socle de tout le reste ; p0 l.192 (aucun jeton renommé) est respecté.

### [3]
**idee**: P13 — nouvelle coque src/schale/ hors App.jsx (3 lignes d'insertion), drapeau PAR APPAREIL (localStorage + ?schale=2026 + Konto), bancs Q sur les deux coques, banc d26 à cliquet sur la feuille construite.
**pourquoi**: C'est la seule façon non régressive de toucher 69 écrans avec un App.jsx de 22 520 lignes et des bancs épinglés sur des lignes de styles.js ; le drapeau par appareil permet à Wilfrid de juger au téléphone sans perdre son bureau. Le cliquet (hex, !important, @media, emoji-icônes ne peuvent que baisser) remplace les épingles fragiles par une mesure qui ne sait pas mentir.

### [4]
**idee**: P2 — Kennzahl unique à 4 arts (karte, nackt, zeile, ring) avec état « nicht gemessen » (« — », source nommée) et squelette « laden ».
**pourquoi**: D01 vs D06 vs D14 : cinq rendus du même chiffre. Pour la Geschäftsführung, un chiffre lu de la même façon partout est la première condition de confiance ; « jamais un zéro inventé » devient impossible à violer parce que le Baustein n'a pas de rendu pour un zéro sans source. L'art « nackt » conserve la Lage que le propriétaire a validée.

### [5]
**idee**: P5 — trois niveaux au plus (Kopf › Bereiche › Reiter) et SCHALTER distinct (mode d'affichage ≠ navigation), actif toujours de la même couleur.
**pourquoi**: D06 (LN) : actif OR sur navy dans la bande, actif NAVY plein dans les Bereiche 40 px plus bas, puis Reiter soulignés, puis chips : quatre grammaires sur un écran. Pour l'apprentissage (« on doit facilement se repérer ») la constance de l'actif vaut plus que n'importe quel ornement. Réserve : la couleur finale de l'actif des Bereiche (ivoire doré vs navy plein) est une décision du propriétaire, pas de l'esquisse.

### [6]
**idee**: P15 — Werkzeugleiste 48 px collante : 1 prim + 3 ghost + « Mehr ⋯ » avec TOUTES les autres actions et leurs raccourcis G+lettre.
**pourquoi**: M05 : 5 boutons en 2×2 + pleine largeur avant le plan ; D05 : 5 boutons de 3 hauteurs. Compte : « + Baustelle » reste 1 clic ; « Plan als PDF » passe de 1 à 2 clics (tâche hebdomadaire, acceptable) ; en échange le plan est visible au premier écran du téléphone (tâche horaire). Aucune action retirée.

### [7]
**idee**: P9 — famille Dialog avec BLATT (feuille du bas) au téléphone et SEITENBLATT au bureau pour les détails (Schicht, Aufgabe, Fahrzeug), un seul hôte, piège de focus, retour du focus.
**pourquoi**: Mitarbeiter au chantier : une modale centrée à 390 px sous le clavier est le pire geste de l'app actuelle ; la feuille du bas est le geste natif du pouce. LN-Management : ouvrir un détail puis revenir = 2 gestes et une perte de position dans la liste ; le Seitenblatt garde la liste visible = 1 geste. Vérifier la largeur sur le Wochenplan (voir angles morts).

### [8]
**idee**: P7 — Leer unique à trois vérités (leer / nicht-geladen / nicht-gemessen), « grund » obligatoire, banc qui refuse un Leer sans grund.
**pourquoi**: 89 .empty + 14 variantes et 27 grund seulement : la charte (« le refus s'explique », « rassurante ») est aujourd'hui une intention, elle devient une contrainte de compilation. Pour le Mitarbeiter en 4G faible, distinguer « pas chargé » de « rien » évite des appels au bureau.

### [9]
**idee**: P3 + P4 — Knopf (4 rôles × 3 tailles, 40/44/48 px, un seul rayon, graisse 600, un seul prim par écran) et séparation Marke (lecture) / Filterchip (cliquable, 44 px au téléphone).
**pourquoi**: Le « grossier » que Wilfrid montre est exactement 20 classes de bouton à 6 rayons et des .wchip qui ne disent pas s'ils se cliquent (D06, rangée de chips or). La table de correspondance livrée rend le codemod mécanique et révisable par diff ; 44 px au téléphone avec gants devient la valeur par défaut, pas une exception.

### [10]
**idee**: P19 — Musterbuch : le showroom rendu depuis src/bausteine/*/muster.jsx, photographié par Playwright dans les deux thèmes et deux largeurs, contrastes et 44 px mesurés sur le muster.
**pourquoi**: Playwright est déjà dans le projet (planches de ce matin). C'est le seul endroit où le propriétaire valide UNE fois et obtient 69 écrans identiques ; c'est aussi la réponse à « concept détaillé » : il verra chaque Baustein avant qu'un écran ne le porte. L'entrée de menu n°60 reste.

## a_rejeter

### [1]
**idee**: Ordre des lots L0→L5 (jetons, 18 Bausteine, Schale, Musterbuch) AVANT tout écran migré ; le premier écran vivant n'arrive qu'au L6.
**pourquoi**: Pour le propriétaire, cinq lots sans rien de visible, c'est la session « ça ne vaut pas la peine » qui recommence. Réordonner : L0 jetons + Bühne sombre (P11/P20, visible dès le premier train, coût petit), puis Kopf contractable + Werkzeugleiste sur Wochenplan et Lage (les deux écrans qu'il ouvre le plus), les Bausteine n'étant créés qu'au moment où un écran migré en a besoin. Le système se construit par les écrans, pas avant eux.

### [2]
**idee**: P12 — legacy.css GÉNÉRÉE dans public/stil/ et chargée par un <link> externe.
**pourquoi**: Deux risques réels non traités : flash de page nue (FOUC) sur 4G faible pour le Mitarbeiter, et comportement hors-ligne / cache d'une feuille de 1,4 Mo hors du bundle hashé de Vite. Garder la génération au build (bonne idée) mais l'importer comme CSS dans le pipeline Vite (hash, préchargement, même cache que le JS), pas via public/.

### [3]
**idee**: P6 — hauteur fixe --tafel-h (min(60vh, 12 lignes)) avec défilement interne comme règle générale des tables.
**pourquoi**: La règle 457 vise les pages allongées par les données ; appliquée à toutes les Tafel elle crée au bureau un double ascenseur (page + table) sur un écran de 900 px où la Lohnbuchhaltung travaille 8 h : 12 lignes visibles d'une liste de 200 Loehne est une régression de lisibilité. Garder la hauteur fixe pour les listes secondaires et le Wochenplan ; pour la table principale d'un écran, c'est la table qui est la page (en-tête collant, Summe collante, pas de cage).

### [4]
**idee**: P18 (6) — « Zählen » : la Kennzahl qui s'anime vers sa valeur.
**pourquoi**: Un chiffre qui défile est de l'éclat (rejeté le 05.11), et pendant 280 ms il affiche des valeurs fausses à une Geschäftsführung qui lit vite ; « jamais un zéro inventé » s'applique aussi à un 37 qui passe par 12. Les cinq autres mouvements sont justes.

### [5]
**idee**: P10 — codemod emoji→Symbol sur 3 335 occurrences comme lot à part entière, et registre EMOJI_ZU_SYMBOL sur zentralen.js.
**pourquoi**: Le bénéfice (icônes identiques entre OS) est réel mais second ; le risque (toucher un libellé, un texte de Schwarzes Brett, un titre que le propriétaire a écrit) est le plus élevé de toute l'esquisse. À réduire : les emoji ne sont remplacés que lorsque l'écran est migré, par le Baustein qui les porte (Leer, Kopf, Zeile), jamais par un passage global ; zentralen.js garde ic: et gagne un champ symbol:.

### [6]
**idee**: P5 — « jamais un aplat navy » pour les Bereiche actifs, imposé par l'esquisse.
**pourquoi**: L'actif navy plein (D06, LN « Zuordnung ») est un choix que le propriétaire a construit en novembre ; l'unification est nécessaire, la couleur gagnante est à lui. Proposer les deux dans le Musterbuch et laisser trancher, ne pas décider par doctrine.

### [7]
**idee**: @container comme règle par défaut des Bausteine (avec @supports de repli pour deux Bausteins seulement).
**pourquoi**: Bonne idée, mauvais défaut : les tablettes de chantier (Safari < 16) sont précisément l'appareil du Mitarbeiter ; un repli limité à Kennzahl et Zeile laisse Tafel, Feld, Werkzeugleiste sans repli. Inverser : @media par défaut (3 seuils), @container en progressive enhancement là où il est mesuré utile (Seitenblatt).

## angles_morts
- La dimension que Wilfrid a nommée en premier le 03.11 — « addictive, toucher le subconscient, chaleureux, qu'on ait envie d'y rester » — n'a aucune proposition : l'esquisse rend l'app juste, alignée et identique, pas désirable. Il manque un chapitre « Erlebnis » (accueil, rythme typographique, respiration, ce que l'on voit en premier chaque matin) ; le propriétaire pourrait dire « c'est plus propre » sans dire « c'est spectaculaire ».
- Empilement des bandeaux collants au bureau : Kopfleiste 56 + fil 28 + Leiste 56 + Werkzeugleiste 48 = 188 px fixes sur 900 (21 %), 144/844 au téléphone (17 %) : le gain du Kopf contracté est en partie repris par la Werkzeugleiste collante. Il faut une règle : au plus deux bandes collantes à la fois (la Leiste absorbe la Werkzeugleiste au défilement, ou le fil d'Ariane entre dans la Kopfleiste).
- Seitenblatt 480 px sur le Wochenplan : 1440 − 280 (Seitenleiste) − 480 = 680 px pour 7 colonnes + Baustelle collante 128 px ≈ 79 px par jour : clause 374 (Früh/Spät/Nacht alignés) devient illisible. Le détail de Schicht au bureau doit soit survoler (voile) soit réduire la Seitenleiste, soit rester la modale actuelle sur cet écran.
- Aucun Baustein Diagramm/Sparkline ni Toast/Meldung alors que --z-toast est prévu et que la Geschäftsführung veut « les chiffres et les alertes » : Zahlen-Cockpit, Rentabilität, Statistik resteront hors système ; les notifications (bandeau « 8 neue Benachrichtigungen » visible sur D01) n'ont pas de forme normée.
- Code-splitting : seuls 5 fichiers utilisent React.lazy aujourd'hui ; « une feuille par Zentrale chargée avec le chunk » suppose d'abord un chunk par Zentrale, c'est-à-dire un découpage de App.jsx/des modules qui n'est pas dans les lots (ni zeilenneutral). Sans lui, le bureau charge toujours tout le CSS.
- Hors-ligne et 4G faible du Mitarbeiter : rien sur le cache de la feuille, le squelette de page, les états « nicht geladen » au niveau écran (pas seulement Kennzahl/Leer), ni sur le poids transitoire double feuille (1,4 Mo legacy + Bausteine) pendant 14 lots, qui pèse d'abord sur le téléphone de chantier.
- Clavier du planificateur 8 h/jour : le focus et les flèches des Reiter sont normés, mais pas la navigation clavier dans la Tafel (cellule à cellule, Entrée pour ouvrir, Échap pour fermer le Seitenblatt) ni la portée des G+lettre quand un Dialog est ouvert.
- Typographie : l'esquisse borne les graisses mais garde les 11 tailles --fs sans rôle ; le « très beau » passe par une échelle réduite (5-6 rôles nommés : Titel, Untertitel, Text, Meta, Ziffer, Etikett) que les Bausteine consomment — c'est le même mécanisme que les jetons, et il manque.
- Durée et charge : 20 propositions, 18 Bausteine, 20 lots, 2 codemods, un pipeline de build, un banc visuel : à deux fenêtres (contrainte « deux fenêtres, un fichier »), c'est un trimestre entier sans train purement fonctionnel. Aucune estimation, aucun jalon de valeur visible, aucun critère d'arrêt si le propriétaire rejette un Baustein au Musterbuch.
**verdict**: C'est la meilleure fondation technique vue sur ce sujet : le diagnostic est exact (vérifié : 467 hex uniques, 0 @layer, 0 prefers-color-scheme, quatre grammaires d'en-tête sur D06, plan hors écran sur M05) et la réponse — rendre le raffinement impossible à contourner par Bausteine, jetons, @layer et cliquet — est fidèle à l'identité et non régressive par construction grâce à la Schale hors App.jsx et au drapeau par appareil. Mais c'est une esquisse d'ingénieur qui répond à « cohérence absolue » et laisse de côté ce que Wilfrid a dit en premier : chaleur, envie de rester, changement spectaculaire — rien ici ne fera dire « waouh » à un homme qui a déjà rejeté une session pour « ça ne vaut pas la peine ». La faisabilité est le point faible : vingt lots dont cinq invisibles avant le premier écran, un pipeline de build à inventer, un code-splitting par Zentrale qui n'existe pas encore, et des risques (double ascenseur des Tafel, 188 px de bandeaux collants, Seitenblatt qui écrase le Wochenplan, FOUC du <link> externe) que l'esquisse ne voit pas. Verdict : à GREFFER comme colonne vertébrale du concept final — P11/P20 (jetons, Bühne sombre), P1 (Kopf contractable), P13 (Schale + drapeau + banc d26), P2, P5, P7, P9, P15, P19 — mais réordonnée pour que le Wochenplan et la Lage soient les premiers écrans vivants, avec les Bausteine créés par les écrans et non avant eux. Il faut lui adjoindre, d'une autre esquisse, le chapitre Erlebnis (accueil, échelle typographique à rôles, rythme, alertes et chiffres de la GF) sans lequel le système sera juste, aligné, et morose.