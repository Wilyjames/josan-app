**lentille**: Ingénieur de la maison : faisabilité dans App.jsx 22 520 l. / styles.js 21 440 l., régression des bancs (scripts/r363/wochenplan-schirm-bank.mjs, src/__tests__/wortlaut-474-portrait.test.js), ancres data-anker, strangler fig PLAN-V2 §4.1, coût en lots parallèles sur fichiers disjoints, performance.
**esquisse**: Le Wochenplan comme instrument de précision : grille Baustelle × Tag, Kasten standard, gestes, Werkbank d'analyse, tiroir, téléphone horizontal, performance (21 propositions).

## notes
**fidelite_proprietaire**: 8
**non_regression**: 6
**impact**: 9
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: 1 · Le plan d'abord (première case ≤ 420 px au bureau) avec la Ressort-Leiste repliée à 56 px, dépliable, état retenu par appareil
**pourquoi**: Vérifié sur pièces (D06 : la bande Disposition fait bien ≈ 300 px avec ses cercles décoratifs ; M05 m-plan : aucune case avant le pli). C'est la traduction directe de « voir tout son plan d'un coup d'œil, ne pas trop scroller » et de 556 « Josan nie oben ». Faisable en CSS + un attribut sur ZentraleBand.jsx (src/modules/gemeinsam, hors App.jsx) ; à coordonner avec l'esquisse coque pour un seul comportement sur les 69 écrans.

### [2]
**idee**: 2 · La Werkbank (rail 48 px + panneau 400 px, hauteur fixe + scroll) pour les 13 Falten au bureau, greffée sur DispoFalte/DispoFalten
**pourquoi**: Le point d'accroche existe déjà hors App.jsx : src/modules/einsatzsteuerung/components/DispoFalten.jsx (60 l.) rend les enfants tels quels au bureau et en <details> au téléphone ; l'ordre vient de DISPO_FALTEN (src/lib/planung/dispoReihenfolge.js, seule source). Un mode `werkbank` sur DispoFalten qui rend chaque DispoFalte dans un portail garde App.jsx zeilenneutral. Condition : le mode doit être un drapeau distinct, car le banc wortlaut-474 exige « au bureau aucun nœud de plus » pour le comportement par défaut (test l.16/47).

### [3]
**idee**: 3 · Colonne Baustelle collante 232 px + hauteur de ligne partagée (subgrid, repli align-items:stretch) en rebranchant wochenplanPremium.js
**pourquoi**: Vérifié : src/styles/wochenplanPremium.js (149 l.) contient déjà le subgrid des Spuren (l.120-125) et la hauteur naturelle ; il est importé mais débranché dans breiteFein.js l.45 « refonte en cours » (pas un rejet du propriétaire, contrairement à kopfPremium). .wm-linie est bien display:block (styles.js l.15024) et .wm-band un flex au-dessus de .wm-woche (l.15028-15041) : passer .wm-linie en grid 232px 1fr est un lot CSS pur, sans App.jsx. Clause 374 (une Baustelle par ligne, F/S/N alignés) servie.

### [4]
**idee**: 4+5 · Anatomie du Kasten en quatre zones + un seul vocabulaire d'état (liseré bordeaux/ambre/vert + pastille n/m), étendu à l'app Mitarbeiter
**pourquoi**: Vérifié sur MA1 : la carte « Morgen · Nächste Schicht » de ma-plan est en bordeaux plein alors que la même « Nächste Schicht » de ma-heute est en ivoire/or — l'incohérence existe même à l'intérieur du portail MA. Les jetons existent (tokens.js l.13 bordeaux #7F1D1D, Wortlaut 374). Les classes st-*, wm-unvollstaendig, wm-storniert et l'aria-label (App.jsx l.6686-6698) restent : coût petit, impact fort, « très peu de couleurs ».

### [5]
**idee**: 6 · Glyphes de conflit nommés sur la case, reliés dans les deux sens au panneau Qualität (surlignage or 1 200 ms)
**pourquoi**: Vérifié : un seul ⚠ `c.warn` au pied avec title générique (App.jsx l.6733) ; la Planungsqualität (l.11239) compte 46 problèmes sans pointer une case. Les règles (expiredCerts, arbzgHinweise, ruheVerstoesse) sont lues telles quelles ; « le refus s'explique ». Lot moyen, essentiellement dans WochenboardGrid/card() + CSS.

### [6]
**idee**: 7 · Le Kasten ouvert en tiroir droit 520 px avec « Unten andocken » qui rend exactement la disposition actuelle
**pourquoi**: Vérifié : mosaicH=300 (l.7082), poignée .wm-resize (l.12168), éditeur k2-detail en dessous (l.12183), scrollDetail (l.8112). L'éditeur est le même composant renderKasten ; garder le mode actuel par « Unten andocken » préserve openBi/offenGemerkt et la poignée. Attention : maxH={openBi!=null?mosaicH:null} (l.11950) est un style inline, donc le tiroir exige UNE ligne d'App.jsx (maxH conditionné au mode) — pas 100 % zeilenneutral, mais une modification locale et bancable.

### [7]
**idee**: 15 · Übersicht = vignette 56 px, la KW entière sur un écran (12 lignes) ; Normal à hauteur naturelle
**pourquoi**: Les trois densités et WOCHENPLAN_DICHTE_KEY existent (styles.js l.15024-15026 : 150/122/64 px). Remplacer la coupe silencieuse (overflow:hidden l.15044) par « + 4 weitere » cliquable respecte « rien n'est jamais coupé en silence ». Coût petit, et c'est la réponse mesurable à « voir tout son plan ».

### [8]
**idee**: 20 · Le Vortags-Schatten (équipe de la veille en filigrane, « Übernehmen » 44 px, heure jamais reprise)
**pourquoi**: Idée neuve, additive, sans écriture tant qu'on n'appuie pas ; passe par la porte tuerFuerName (l.7871) comme ⧉ ; respecte 375.2 (la case naît sans heure, donc bordeaux) et « jamais un zéro inventé ». Coût petit, impact fort au quotidien.

### [9]
**idee**: 17 · La Belegungsleiste sous chaque jour de l'en-tête (Schichten · Personen · incomplets) + filtre par jour par estompage
**pourquoi**: Purement additif dans .wm-kopfzeile (déjà collante, l.15027) ; réutilise wm-gedimmt (l.6686) qui estompe sans démonter, donc l'alignement survit ; la Tag-Leiste téléphone porte déjà chiffre et point.

### [10]
**idee**: 16 · Performance : contain + content-visibility par ligne, card() mémoïsé, budget mesuré dans wochenplan-schirm-bank.mjs
**pourquoi**: Pas de virtualisation sous 40 lignes : juste. Le banc scripts/r363/wochenplan-schirm-bank.mjs existe et sait mesurer la ligne (l.194-204) ; y ajouter Performance.now autour de setSearch est petit. Réserve : content-visibility:auto sur .wm-linie avec contain-intrinsic-size fixe peut faire sauter le sticky de l'en-tête au défilement rapide — à mesurer avant de poser.

## a_rejeter

### [1]
**idee**: 3/8 · Déplacer 7 commandes de ligne (↑ ↓ Soll Zwilling Zeile löschen Baustelle löschen Zeile senden) dans un menu « ⋯ » AU BUREAU
**pourquoi**: Régression bancée : scripts/r363/wochenplan-schirm-bank.mjs l.253 échoue explicitement si « ⋯ » est visible au bureau (« ⋯ am Rechner sichtbar ») et l.258-260 exige chaque ancre AKTIONEN visible dans .wm-linie sans clic. C'est aussi le contraire de « menus ultra détaillés, pas contractés en un petit menu » (07.10). Le « ⋯ » n'existe qu'au téléphone (wm-blatt-offen, App.jsx l.6802). À remplacer par : les 11 commandes restent visibles dans la cellule collante de 232 px, en deux rangées de boutons icône 28×28 avec libellé title + aria-label (ancres inchangées), ce qui règle la répétition visuelle sans retirer un geste.

### [2]
**idee**: 10 · Glisser-déposer (personne, Kasten, ligne) dans le concept de base
**pourquoi**: Coût grand, écriture involontaire possible, conflit avéré avec le défilement horizontal 348 au téléphone, aucun banc existant ; l'éditeur, ⧉, Ctrl+D et Team vom Vortag couvrent déjà les cas. À reporter en lot optionnel après que la grille, le Kasten et le tiroir sont posés et bancés ; ne pas le vendre dans le concept comme acquis.

### [3]
**idee**: 9 · Raccourcis à une lettre (F/S/N, Z, N/P, L, 1/2/3) en plus des flèches
**pourquoi**: Collision avec les raccourcis G+lettre (N5) et avec la saisie ; chaque lettre est une règle de plus à bancer et à documenter dans le Tutorial. Garder seulement ce qui est universel et déjà partiellement présent : Tab/flèches/Home/End dans une gridcell ARIA, Enter, Esc, Ctrl+D (istTagDuplizierenTaste, l.6504-6507), « / », « ? ».

### [4]
**idee**: 15 · Quatrième réglage « Zoom 90/100/110 % » des cases
**pourquoi**: Doublon avec le zoom de la barre latérale déjà visible sur toutes les captures (« − 100 % + »), un réglage de plus à retenir par appareil pour rien ; les trois densités suffisent.

### [5]
**idee**: 19 · Zeilen-Lupe (une ligne en plein écran)
**pourquoi**: Additif mais coût moyen pour un impact moyen ; interactions non définies avec le tiroir, le Zwilling et l'impression ; à laisser en annexe « plus tard », pas dans le concept de livraison.

### [6]
**idee**: 18 · Zeitlineal 24 h dans la case
**pourquoi**: Joli mais la Nacht qui « déborde dans la case du lendemain » brise le subgrid que la proposition 4 vient d'installer (une case ne peut peindre hors de sa cellule sans overflow visible, donc sans casser le sticky). Garder l'idée du rail 24 h limité à la cellule Baustelle (une ligne, trois Spuren superposées), pas dans chaque Kasten.

### [7]
**idee**: Bandes repliées de 44 px au téléphone
**pourquoi**: Correction, pas rejet : la maison a tranché 48 px (dispoReihenfolge.js l.40-46, décisions 443/444/456 : cible du pouce, pas de geste « Zum Plan »). Le concept doit écrire 48 px et ne pas promettre de réduire la hauteur des dépliants.

## angles_morts
- Le budget de largeur à 1440×900 n'est pas calculé : barre latérale 280 + rail 48 + colonne 232 + 7 colonnes = ≈ 120 px par jour, soit moins que les 148 px minmax annoncés ; en Detail (270 px/colonne, styles.js l.14785) la grille défile forcément à l'horizontale, et le panneau 400 px « ancré » ne l'est qu'au-delà de 1 600 px — la plupart des portables seront toujours en superposition. Il faut une règle de repli (barre latérale réduite à 72 px quand la Werkbank est ouverte, ou rail intégré à la barre du haut).
- L'impression et « Plan als PDF » : une colonne collante, un portail de Werkbank et un tiroir fixed doivent être neutralisés en @media print (les Falten sont no-print aujourd'hui, l.11208 etc.) — rien n'en parle.
- Le Tutorial intégré (src/styles/tutorialSeite.js, phase 2 « visite sur place ») et les recettes LAUF 4 pointent des ancres par position ; des Falten déplacées dans un portail changent l'ordre DOM : vérifier que les étapes du tutoriel ciblant dispo.falte / wochenplan.* restent atteignables et visibles.
- Les bancs qui lisent le SOURCE d'App.jsx comme texte (wortlaut-474-portrait.test.js l.82 compare une ligne JSX exacte ; 13 tests touchent wm-band/wm-linie/wm-resize/k2-detail) : toute modification de ces lignes, même d'un caractère, rougit des bancs qu'il faudra réviser en connaissance de cause.
- Le mode Nur-Lesen (nurLesen) et les profils sans droit d'écriture : la cellule Baustelle, le tiroir et le Vortags-Schatten doivent masquer leurs gestes exactement comme aujourd'hui (onSpuren null, onAddDay null) — l'esquisse ne distingue pas lecture et écriture.
- Le sombre n'a que des jetons existants, mais « ambre --st-warn » et « vert --st-ok » sur liseré 3 px n'ont pas été mesurés à 4,5:1 sur #161F2C ; la pastille « 2 fehlt » bordeaux sur fond sombre passe à #C2635F — il faut une table de contraste par état avant de poser.
- Ordre du rail : DISPO_FALTEN commence par « josan » (l.76) et la règle 556 met la bande Josan en FIN de page (jd-band-ende, l.6140) ; le rail doit la placer en dernier et la bande de fin de page doit rester : l'esquisse met Josan en bout de rail mais ne dit pas ce que devient la bande du bas.
- Plan de lots absent : 21 propositions sans découpe en fenêtres parallèles sur fichiers disjoints. Découpe réaliste : L1 CSS grille+Kasten+états (styles/wochenplanPremium.js + nouveau wochenplanZeilen.js, 0 ligne App.jsx) ; L2 Werkbank (DispoFalten.jsx + dispoReihenfolge.js + CSS) ; L3 tiroir (1 ligne App.jsx + nouveau KastenLade.jsx) ; L4 glyphes de conflit (WochenboardGrid card()) ; L5 MA Plan (App.jsx l.20786 zone MA, CSS) ; L6 clavier + perf + banc. DnD, Lupe, Zeitlineal en lots optionnels.
**verdict**: C'est l'esquisse la plus fidèle au propriétaire que j'aie vue sur le Wochenplan : son diagnostic est exact à la ligne près (bande ≈ 300 px sur D06, aucune case avant le pli sur M05, Nächste Schicht en bordeaux sur MA1, mosaicH/wm-resize/k2-detail aux lignes citées, wochenplanPremium écrit mais débranché « refonte en cours »), et elle ne demande à aucun moment de réécrire App.jsx. Les deux tiers de ses propositions sont des lots CSS ou des composants enveloppants (grille collante + subgrid, quatre zones, trois états, Übersicht 56 px, Belegungsleiste, Vortags-Schatten, Werkbank via DispoFalten.jsx, tiroir avec une ligne d'App.jsx) : faisables en fenêtres parallèles sur fichiers disjoints. Elle contient en revanche une régression bancée et contraire au propriétaire — le « ⋯ » au bureau, interdit par wochenplan-schirm-bank.mjs l.253 et par « menus ultra détaillés » — ainsi que trois surcoûts (glisser-déposer, Zeilen-Lupe, Zeitlineal dans la case) qu'il faut sortir du socle, et un budget de largeur à 1440 px jamais calculé. En corrigeant ces points (48 px au téléphone, toutes les commandes visibles dans la cellule collante, Werkbank par drapeau sans nœud ajouté par défaut, règle de repli de largeur, @media print), le reste peut être greffé tel quel dans le concept final comme le chapitre Wochenplan. Verdict : GARDER comme ossature du chapitre, avec les six amendements ci-dessus ; ne pas livrer le DnD, la Lupe et le Zeitlineal par Kasten dans le train.