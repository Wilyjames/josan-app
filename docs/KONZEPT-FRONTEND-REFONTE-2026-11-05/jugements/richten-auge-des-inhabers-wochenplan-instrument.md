**lentille**: L'œil du propriétaire (Wilfrid) sur l'angle « Wochenplan comme instrument de précision » — jugé sur pièces : planches D01, D06, M05 (m-plan : aucune case avant le pli, confirmé), MA1 (ma-plan : carte « Nächste Schicht » en bordeaux plein, confirmé), plus wochenplanPremium.js (débranché 05.11 « même motif » que kopfPremium), Wortlaut 399/400/406 (App.jsx l.6675-6808) et KONZEPT-WOCHENPLAN-ZEILEN §6 (rouge foncé sur TOUTE la case).
**esquisse**: Angle « Le Wochenplan comme instrument de précision : la grille Baustelle × Tag, le Kasten standard, les gestes, la Werkbank d'analyse, le tiroir, le téléphone horizontal, la performance » (21 propositions).

## notes
**fidelite_proprietaire**: 8
**non_regression**: 7
**impact**: 9
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: 1 · Le plan d'abord (première case ≤ 420 px au bureau, au-dessus du pli au téléphone) avec l'Instrumentenzeile de chiffres
**pourquoi**: C'est exactement « il doit pouvoir voir tout son plan d'un coup d'œil, ne pas trop scroller » et « Josan ne doit jamais être en début de page ». M05/m-plan le prouve : au téléphone on voit KW, bande, + Baustelle, 4 boutons, pastille, date, recherche, densité — et pas une case. Le diagnostic (2 120 px avant la grille) est la faute la plus visible de l'app aujourd'hui ; la corriger sans rien retirer est le cœur de la refonte.

### [2]
**idee**: 3 · Grille Baustelle × Tag avec colonne Baustelle collante 232 px (92 px téléphone), F/S/N/◷ toujours visibles sur la ligne, « ⋯ » 44 px pour les 7 commandes rares
**pourquoi**: Répond mot pour mot à la clause 374 (« un même baustelle sur une même horizontale… très très important de garder cet alignement »), à Wortlaut 400 (« où est l'option programmer Früh, Spät, Nacht ? » : la porte reste visible) et à « Regarde comme tout est grossier et mal aligné ». Faisable en CSS seul (.wm-linie → grid 232px 1fr), App.jsx zeilenneutral.

### [3]
**idee**: 5 · Un seul vocabulaire d'état : liseré 3 px bordeaux / ambre / vert + pastille n/m, et retrait du bordeaux à la carte « Nächste Schicht » du Mitarbeiter
**pourquoi**: « très peu de couleurs », « cohérence absolue », « un même état a la même couleur » (charte n°14). MA1 montre la contradiction : la Schicht de demain du MA est peinte dans le rouge foncé que le Dispo réserve à l'incomplet — c'est une faute d'identité que Wilfrid relèverait. Le lilas Zwilling disparaît aussi : navy/or/ivoire + 3 états.

### [4]
**idee**: 7 · Kasten ouvert en tiroir droit 520 px, cadre or sur la case, ‹ › entre cases, « Unten andocken » pour retrouver la disposition actuelle
**pourquoi**: « voir tout son plan … ne pas trop scroller » et « confortable à la planification » (05.11, wochenplanPremium). Le même composant SchichtDetail est réutilisé ; la poignée wm-resize survit par « Unten andocken » : non régressif et retenu par appareil.

### [5]
**idee**: 2 · La Werkbank (rail 48 px + panneau 400 px, hauteur fixe + scroll) pour les 13 Falten au BUREAU seulement, avec le lien bidirectionnel panneau ↔ case (surlignage or 1 200 ms)
**pourquoi**: Règle 457/437 « taille fixe + scroll » et « il ne doit plus y avoir trop de menus à cliquer » : un rail est un seul geste, contre 13 rouleaux. Au téléphone les Falten restent au-dessus (338/343/344). À greffer avec une réserve : les libellés doivent rester écrits à côté des icônes dans le rail (« menus ultra détaillés, pas contractés en un petit menu », 07.10) — un rail d'icônes muettes serait contracté.

### [6]
**idee**: 6 · Glyphes de conflit nommés sur la case (Ruhe < 11 h, > 10 h, Doppelschicht, Schein, Unterkunft, Entfernung), reliés au panneau Qualität
**pourquoi**: « le refus s'explique », « se repérer facilement » : la Planungsqualität annonce aujourd'hui 46 problèmes sans dire quelle case. À condition de réduire le jeu à 4-5 glyphes dessinés en SVG (Inter ne porte pas ⏾ ⧗ ⧉² uniformément) et de garder le texte en clair au survol.

### [7]
**idee**: 8 · Barre d'outils en une ligne 44 px, toutes les commandes en clair
**pourquoi**: Rien n'est contracté (clause des menus), deux rangées deviennent une : « moins de clics » et « mieux aligné » à coût petit.

### [8]
**idee**: 9 · Clavier de précision (flèches, Enter, « / », N/P lacunes, F/S/N sur la ligne, « ? »)
**pourquoi**: « navigation très moderne et professionnelle, très poussée », « rapide, efficace, smart ». Coût moyen, additif, bancs focus déjà en place.

### [9]
**idee**: 13 · Sendestand sur la case (bord haut pointillé → ✉ pleine → pastille verte) et la double pastille « ✉ 5/5 gesendet · ✓ 1/5 bestätigt »
**pourquoi**: Ordre du 24.10 « tout commence par Plan an alle senden » ; « rassurante, contextuelle » ; purement additif.

### [10]
**idee**: 14 · Téléphone : sept colonnes, étiquette collante 92 px, accrochage au jour, FAB « + » au-dessus de la barre des Zentralen
**pourquoi**: Clause 348 respectée à la lettre ; « barre mobile en bas moche et surchargée » : le FAB sort les gestes de création de la barre sans y toucher. La vue Tag (déjà bonne) reste.

## a_rejeter

### [1]
**idee**: 10 · Glisser-déposer (personne, Kasten, ligne) dès la refonte
**pourquoi**: Coût grand, risque d'écriture involontaire, conflit avéré avec le défilement horizontal de la clause 348 au téléphone (appui long vs swipe). Wilfrid demande « tolérante, rassurante » : un drag raté sur un plan de paie est l'inverse. À reporter en lot séparé après le tiroir, le clavier et la feuille Duplizieren, qui couvrent déjà 90 % du besoin (375.4).

### [2]
**idee**: 19 · Zeilen-Lupe (une ligne en plein écran, autres lignes en liste latérale)
**pourquoi**: Un quatrième mode de vue (après Übersicht/Normal/Detail et Tag/Woche) multiplie les états à retenir et à expliquer ; « se repérer facilement » souffre de chaque mode de plus. Le tiroir 520 px + Detail suffit pour une Baustelle de 12 personnes.

### [3]
**idee**: 15 (partie Zoom 90/100/110 %)
**pourquoi**: Le zoom global existe déjà dans la barre latérale (« − 100 % + », visible sur D01/D06). Un second zoom propre aux cases crée deux réglages concurrents : « cohérence absolue » dit non. Garder Übersicht 56 px, rejeter le zoom de case.

### [4]
**idee**: 4 (partie « hauteur naturelle » sans garde-fou)
**pourquoi**: Wortlaut 399/406 du 07.10 (App.jsx l.6675) : « Toutes les miniatures ont la MÊME hauteur (la densité la fixe)… les miniatures doivent avoir un écart identique » ; wochenplanPremium.js qui lève cette règle a été écrit le 05.11 puis débranché le jour même. La hauteur naturelle n'est acceptable QUE si la sous-grille impose une hauteur unique par Spur et par ligne (toutes les cases Früh d'une ligne ont la même hauteur) et si un plafond (--wm-karte-max) + « + n weitere » cliquable évite qu'une Baustelle de 14 personnes fasse 600 px. Sans ce plafond, Wilfrid verra une grille irrégulière, « grossière ».

### [5]
**idee**: 20 · Vortags-Schatten en filigrane dans la case vide
**pourquoi**: « jamais un zéro inventé » : une équipe fantôme à 35 % d'opacité dans une case vide se lit, sur une capture ou une impression, comme une équipe planifiée ; au téléphone à 390 px, l'italique pâle est illisible et confond. Garder le bouton « ⧉ Übernehmen » seul (sans filigrane), dans la case vide suivant le dernier jour actif — même garde, même toast, aucune donnée simulée.

### [6]
**idee**: 1 (partie Ressort-Leiste repliée par défaut à 56 px)
**pourquoi**: Wilfrid a fait construire la ZentraleBand le 03.11 (D06 : bande 304 px avec 7 tuiles, active en or). La replier d'office sur le Wochenplan ajoute un clic pour voir les modules du ressort (« pas trop de menus à cliquer ») et crée deux comportements de coque selon l'écran. Ce point appartient à l'esquisse « coque » : à y arbitrer une seule fois, pour tous les écrans (p. ex. bande pleine au premier passage, réduite au retour, retenue par appareil).

### [7]
**idee**: 18 · Zeitlineal 24 h dans chaque case en Detail
**pourquoi**: Beau en principe (374 : Rund um die Uhr), mais un rail gradué par case ajoute 20 px et du bruit à 24 × 7 cases ; la couverture 24 h est une propriété de la LIGNE, pas de la case. À garder sous forme d'un seul rail 24 h dans la cellule Baustelle (où vivent déjà les pastilles « Lücke 22:00–22:30 »), pas dans chaque Kasten.

## angles_morts
- La règle de hauteur unique des miniatures (Wortlaut 399/406, 07.10) et le fait que wochenplanPremium a déjà été débranché le 05.11 ne sont pas discutés : l'esquisse présente son rebranchement comme acquis alors que le propriétaire ne l'a pas retenu — il faut un avant/après et un plafond de hauteur avant de le reposer.
- Le concept 374 §6 demande le bordeaux sur TOUTE la case (« sur toute la case et non sur un simple liseré ») ; l'esquisse choisit le liseré en citant Wortlaut 400/406 (« marque fine »). Les deux textes se contredisent : la question doit être posée à Wilfrid avec les deux rendus côte à côte, pas tranchée en silence.
- L'impression et le PDF du plan (Drucken, Plan als PDF, Excel) ne sont pas traités : liserés 3 px, glyphes, hachures « kein Einsatz » et pastilles doivent avoir un rendu @media print cohérent, sinon le papier de chantier perd l'information d'état.
- La Wochen-Übersicht (matrice Mitarbeiter × KW, M05) et la Wochenbilanz partagent le ressort : le vocabulaire d'état (bordeaux/ambre/vert) et la colonne collante devraient y être déclinés, sinon le ressort Disposition parle deux langues.
- Le thème sombre n'est jugé que par les jetons existants ; l'esquisse ne dit pas comment la hachure 45°, le voile d'or 6 % « heute » et le bord pointillé du Sendestand tiennent le contraste 4,5 sur #161F2C — à mesurer sur dk-plan.
- Le Wochenplan comme écran de Teamleiter/Einsatzleitung (droits restreints, onSpuren absent, lecture seule) n'est pas évoqué : la cellule Baustelle sans F/S/N/⋯ et le Kasten sans gestes doivent rester beaux et alignés.
- La bande « JOSAN DENKT MIT » (visible M05 sous la Wochen-Übersicht) et la Frage an Josan : l'esquisse les range dans la Werkbank, mais ne précise pas où Josan parle quand il a quelque chose à dire pendant la planification (toast ? pastille or sur le rail ?) — « Josan ne doit jamais être en début de page » ne veut pas dire muet.
- Aucune mesure n'est proposée pour vérifier la promesse « première case ≤ 420 px » : le banc wochenplan-schirm-bank.mjs devrait mesurer le y de la première .wm-card à 1440×900 et à 390×844, clair et sombre, comme porte de non-régression.
**verdict**: C'est la meilleure esquisse « dans le même sens » de la série : elle ne touche pas une couleur ni un menu, elle corrige la faute la plus visible de l'app (2 120 px avant la première case au bureau, rien avant le pli au téléphone, vérifié sur M05) et répond mot pour mot aux clauses 348, 374 et 400. Wilfrid aimerait la grille à deux entrées collante, le liseré d'état unique, le tiroir qui garde la ligne sous les yeux et le FAB qui soulage la barre mobile — c'est « voir tout son plan d'un coup d'œil », « raffiné, pas éclatant », « très peu de couleurs ». Trois points doivent être arbitrés avec lui avant de poser quoi que ce soit : la hauteur naturelle des cases (Wortlaut 399/406 et le débranchement du 05.11 la contredisent), le liseré contre la case entière en bordeaux (374 §6), et le repli de la ZentraleBand qui relève de la coque et non de ce lot. Le glisser-déposer, la Zeilen-Lupe, le zoom de case et le filigrane de l'équipe de la veille sont à écarter ou à reporter : ils ajoutent des modes et des risques là où il demande moins de gestes et jamais un chiffre inventé. Ordre de greffe conseillé : 1 + 3 + 5 + 8 (CSS, petit coût, spectaculaire), puis 7 + 2 (tiroir et Werkbank, composants enveloppants), puis 6 + 9 + 13 + 14, le tout gardé par une mesure du y de la première case dans le banc.