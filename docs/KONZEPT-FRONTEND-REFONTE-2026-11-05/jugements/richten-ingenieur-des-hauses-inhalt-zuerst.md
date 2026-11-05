**lentille**: Ingénieur de la maison — faisabilité dans ce dépôt (App.jsx 22 520 l., styles.js 21 440 l., 4 332 fichiers de test, ancres data-anker, strangler fig PLAN-V2 §4.1), risque de régression, coût en lots, performance
**esquisse**: « Le contenu d'abord » — /tmp/claude-0/-home-user/f09fb3ab-2885-50a2-8f1d-5e20e0281668/scratchpad/agents/rapport-entwerfen-inhalt-zuerst.json (24 propositions P1–P24, diagnostic mesuré sur 8 écrans bureau + 8 téléphone)

## notes
**fidelite_proprietaire**: 7
**non_regression**: 6
**impact**: 8
**faisabilite**: 6
**coherence**: 7

## a_garder

### [1]
**idee**: P2 · data-kompakt sur toutes les vues (la bande en pastilles partout)
**pourquoi**: Vérifié : EIGENER_KOPF (zentralen.js l.225) ne sert que 7 vues, ZentraleBand.jsx l.29 pose data-kompakt, zentraleV2.js l.106-119 contient déjà toute la feuille compacte. Un attribut rend 160-383 px à 62 écrans : le meilleur ratio gain/coût du concept (lot d'une demi-journée, fichiers : zentralen.js + ZentraleBand.jsx + 1 test ui-bilanz-qm-breite à relire). Condition : conserver la grande bande quelque part de visible (P3a) sinon le propriétaire lira « on me l'a enlevée ».

### [2]
**idee**: P1 · Kopfzeile collante (mainbar + fil + pastilles), mais SANS display:contents sur .content
**pourquoi**: Le défilement est la fenêtre (.shell min-height:100vh, .mainbar déjà position:sticky top:0 z-index:20, styles.js l.289) : empiler deux ou trois collants à top cumulé (mainbar, NavFaden l.5593, bande compacte l.5683) marche sans toucher au DOM. En revanche display:contents sur .content (l.5620, padding 22/26, max-width 1440) casserait la mise en page des 69 écrans : à rejeter dans cette forme ; un wrapper <div className="kopfzeile"> autour de mainbar + NavFaden (2 lignes d'App.jsx dans la coque, zone l.5500-5600) est la voie réaliste.

### [3]
**idee**: P20 · Banc « Inhalt über der Falz » (--kopf-stack, data-inhalt, seuil 360/420 px, 0 défilement imbriqué)
**pourquoi**: scripts/design-haut/messen.cjs existe déjà (15 écrans, 1440/390, clair/sombre, Playwright) : l'étendre à 69 écrans et à l'ordonnée de [data-inhalt] est un lot borné et disjoint (scripts/ seulement). C'est ce qui empêche la refonte de ré-épaissir au train suivant ; la maison mesure contraste et 44 px, jamais la hauteur du chrome. Garder, et en faire la première livraison (on mesure avant de dessiner).

### [4]
**idee**: P9 · Analyse-Leiste du Wochenplan repliée en chips chiffrés AU-DESSUS du plan
**pourquoi**: Tient la lettre des clauses 338/343/344 (au-dessus, jamais dessous) et 348/374 (grille intacte), et fait passer la 1re Baustelle de 2 265 à ~260 px : c'est le gain que le propriétaire verra en premier. Coût réel « moyen+ », pas CSS seul : les chiffres des chips vivent dans les blocs React (Planungsassistent, Plan senden…) et doivent être remontés par props ou lus par un petit hook ; lot Wochenplan isolé, avec « alle aufklappen » et impression dépliée comme parade au lot 442.

### [5]
**idee**: P4 · ModulKopf → Kennzahlenleiste 64 px (même signature, une classe data-leiste)
**pourquoi**: ModulKopf.jsx est un composant partagé (src/modules/gemeinsam) : un attribut + une feuille, aucune vue à toucher, ancres <modul>.kopf conservées. Rend 167-211 px (bureau) et 253-305 px (téléphone) sur 7 écrans. À livrer en option réglable d'abord (data-leiste posé par la coque) pour que le propriétaire compare la scène qu'il a construite le 03.11 et la ligne — pas imposé d'emblée.

### [6]
**idee**: P5 · Bereiche en rail souligné d'or, Reiter en segment dans la tête de section
**pourquoi**: ModulBereiche.jsx partagé + motif déjà écrit dans modulPremium.js l.58-60 (border-bottom 2px --akzent) : petit lot CSS + composant, mêmes ancres <modul>.bereich-<id>, aria-pressed gardé. Cohérent avec DESIGN-KONZEPT-HAUT §4.4 (déjà choisi par le propriétaire).

### [7]
**idee**: P13 + P14 · Barre téléphone sur une ligne (titre jamais coupé, période en puce) et mobbar à 4 cases, J amarré
**pourquoi**: Vérifié sur M05 : « Wochen… », « Wochenbil anz », « Wochen-Übersicht » tronqués, barre KW sur une 2e ligne, J flottant qui recouvre la case droite. Le propriétaire l'a dit mot pour mot (« moche et surchargée »). mobbarAnsichten(NAVS,nutzung) existe (App.jsx l.4244, pas l.4026 comme écrit) ; 15 tests mobbar à faire suivre : lot coque téléphone disjoint (styles.js zone 11150-11320 + coque l.6201-6210).

### [8]
**idee**: P23 · Mitarbeiter : la carte « Nächste Schicht » quitte le bordeaux (réservé à l'incomplet, clause 374), « Deine Woche » collante
**pourquoi**: Vérifié sur MA1 (ma-plan.png) : la prochaine Schicht est un aplat #7F1D1D, même rouge que l'alarme « incomplet ». Correction sémantique à coût quasi nul (feuille MA), fidèle à « très peu de couleurs » et à « voir tout son plan d'un coup d'œil » ; les cartes verticales et les 7 onglets restent.

### [9]
**idee**: P12 · Lage : accueil chaleureux gardé mais en 72 px, PushEinladung en ligne de 32 px après le premier refus
**pourquoi**: Vérifié sur D01 : la bande ambre « Nichts mehr verpassen » et le bloc d'accueil poussent les KPI à 520 px ; Lage.jsx est un module, changement de feuille + un attribut. Garde « Guten Morgen, Wilfrid » (01.11 « l'accueil doit être chaleureux ») et « Josan jamais en tête ».

### [10]
**idee**: P24 + P21 · Tout en jetons existants (sombre) et Dichte-Schalter data-dichte
**pourquoi**: Aucun hex neuf, banc p0.design-premium inchangé ; la densité en un attribut sur .shell avec plancher 44 px au téléphone est petite, réversible et répond à 453 n°11. À brancher sur la mémoire josan:anzeige existante.

## a_rejeter

### [1]
**idee**: P10 · Réécrire la règle 457 (supprimer les 65 boîtes max-height au profit d'un seul défilement de page + plafond de lignes + liste virtuelle)
**pourquoi**: Le propriétaire a écrit « taille fixe + scroll » : les 65 boîtes de styles.js sont l'application littérale de SA règle et 30 fichiers de test citent max-height/457. Remplacer par « 50 lignes + Mehr laden » change le modèle mental qu'il a imposé, rougit ~30 bancs et ajoute du code (pagination, virtualisation) dans 48 modules. Garder seulement la partie défendable : au téléphone (<720 px) libérer le doigt (overflow:visible sous une largeur), et interdire le double ascenseur par une mesure, sans toucher aux boîtes bureau.

### [2]
**idee**: P18 · Seitenflügel 8+4 par grid-area sur des sections marquées data-fluegel (« pure réaffectation CSS »)
**pourquoi**: Faux en pratique : il n'existe aucun data-fluegel ; il faudrait annoter des dizaines de <Sec> (110 dans App.jsx) vue par vue, donc éditer le monolithe partout, avec un ordre DOM qui ne correspond plus à l'ordre visuel (focus, lecteur d'écran, impression). Un flügel générique « ce qui est secondaire » n'existe pas sans décision par écran. À reporter en phase 2, écran par écran, quand un module est sorti du monolithe (PLAN-V2 §4).

### [3]
**idee**: P19 · Un seul sélecteur de période dans la Kopfzeile pilotant les sélecteurs internes (Lohn-Monat, Fahrgemeinschaft)
**pourquoi**: Le sélecteur KW est déjà dans la mainbar (plan, ln, material, msgs) ; le mois de Lohn-Monat et le jour de Fahrgemeinschaft sont des états internes des vues : les faire piloter depuis la coque demande de remonter l'état dans App.jsx (setters, URL N1) pour chaque vue — « moyen » est sous-estimé, et le double montage (sélecteur interne masqué + puce) crée deux sources de vérité. Unifier la FORME (même puce CSS) oui ; unifier le lieu, non pour l'instant.

### [4]
**idee**: « Ein Wort, ein Ort » : faire parler au fil d'Ariane le mot du Ressort au lieu du groupe NAVG
**pourquoi**: faden.js lit NAVG par conception (clause 407/417 : « les mots sont ceux du MENU, pas de groupe inventé ») et 24 fichiers de test affirment « PLANUNG › … ». Changer la source du fil rougit ces bancs et contredit une clause écrite. Voie acceptable : préfixer le fil par le Ressort (puce) en gardant le groupe en segment — ajout, pas remplacement.

### [5]
**idee**: P11 · Chaque Kennzahl devient un filtre de la liste (« petit »)
**pourquoi**: Le composant KpiKachel est partagé mais les listes et leurs filtres sont propres à chaque vue (Cockpit, Bilanz, Monat, LN, Aufgaben) : le câblage clic→filtre est du JS par écran, donc un lot par écran, pas « petit ». Garder la forme Leiste 56 px (CSS) ; le geste filtre en phase 2, écran par écran, là où un filtre existe déjà (LN « Ohne LN », Aufgaben).

### [6]
**idee**: P7 · 102 bandeaux hint → « i » dépliable
**pourquoi**: Un bouton qui déplie est un état : pas de CSS seul possible sur 102 className="hint" dispersés dans App.jsx (13 tests les citent). Soit un codemod qui enveloppe chaque hint dans un <details> (lot App.jsx massif, non zeilenneutral), soit on ne le fait que là où un composant partagé existe (Sec sub). Garder le tri en trois sorts comme règle ; rejeter la généralisation immédiate.

### [7]
**idee**: P16 · Fahrzeugliste et consorts en Zeilenliste 56 px avec fiche en tiroir
**pourquoi**: Ce n'est pas une feuille : les cartes sont du JSX dans App.jsx (champs, Bearbeiten/Löschen avec confirmation) ; une ligne + un tiroir latéral = réécriture de la vue + nouveau composant Tiroir dans la coque. Juste sur le fond (3 lignes « nicht gemessen » répétées × 4), mais c'est un lot de module (sortie du monolithe), pas de refonte de coque.

### [8]
**idee**: Sticky dans les modules (P17 têtes de section, P10 thead, P9 tête de grille, P23 Deine Woche) tout en affirmant « aucune position sticky dans les modules »
**pourquoi**: Contradiction interne : zentraleV2.js l.24 et modulPremium.js l.10 rappellent le banc ln-navigation-bleibt-fest (la tête bleue reste au-dessus de tout) ; sticky + z-index posés dans .sec ou .tbl de 48 modules recréent exactement les recadrages de modales (n°301, n°438). Autoriser au plus UNE tête collante par vue, posée par la coque (jeton --kopf-stack), et rien dans les sections.

## angles_morts
- Le Kompass (App.jsx l.5620-5680) : une section entière rendue AVANT ZentraleBand sur l'écran d'accueil de chaque profil (KOMPASS_HEIMAT) — jamais mesurée dans le diagnostic, alors que les 15 accueils par profil (p-*.png) sont ce que le propriétaire ouvre en premier.
- Rien sur l'émotion ni la beauté : le propriétaire demande « addictif, toucher le subconscient, très beau, chaleureux, spectaculaire, micro-interactions premium » ; cette esquisse ne parle que de pixels rendus. Plus compact sans plus chaleureux risque exactement le « trop morose » du 01.11. Elle doit être greffée sur une direction qui traite la matière (lumière, rythme, transitions) et non la remplacer.
- Les langues : l'invariant dit « allemand seul » mais le code passe tout par tt() et un banc sim5-o8-feuille-six-langues existe ; chaque mot neuf (« Mehr laden », « Ressort öffnen », « Dichte », « n Module ▾ », « Filter: ohne LN ») doit entrer dans la feuille des langues sinon le banc rougit. Aucune ligne de l'esquisse n'en parle.
- Performance : boot Mitarbeiter 14 s à froid, chunk « geteilt » 1,2 Mo, chunks manuels de vite.config — non mentionnés. Une Ressort-Karte au survol (P3a), un IntersectionObserver par section (P22), une liste virtuelle (P10) ajoutent du code dans la coque chargée par tous ; il faut un budget de poids par lot et un chargement paresseux de la Ressort-Startseite.
- Le coût en tests est absent : 4 332 fichiers de test ; ~30 citent max-height/457, 24 le fil « PLANUNG », 15 la mobbar, 13 les hints, 1 la bande (ui-bilanz-qm-breite). Chaque lot doit livrer ses tests réécrits ; l'esquisse dit « cout: petit » en ignorant cette moitié du travail.
- Le propriétaire a REJETÉ le 05.11 une couche « éclatante » et avant cela « trop plat » : l'esquisse ne dit pas comment elle évite le second écueil (une Kopfzeile blanche de 100 px + une Kennzahlenleiste blanche = un écran encore plus plat que la scène bleu nuit qu'elle remplace). Il faut dire où le bleu nuit reste visible sur CHAQUE écran (puce seule = trop peu).
- « Zeilenneutral » est surestimé : P1 (wrapper), P18 (data-fluegel), P20 (data-inhalt sur 69 écrans), P8 (order exige des classes stables par section), P16, P19 touchent App.jsx. Il faut distinguer les lots « coque + styles seuls » (P2, P4, P5, P12, P13, P14, P21, P23, P24 : réellement disjoints) des lots « monolithe » à sérier.
- Impression et export (Drucken, Plan als PDF) : les têtes collantes, les blocs repliés (max-height:0) et le rail de pastilles doivent être neutralisés en @media print ; l'esquisse le dit pour P6/P9 mais n'a pas de banc d'impression — une page PDF qui sort avec un plan replié serait une régression métier.
**verdict**: Le diagnostic est le meilleur matériau de tout le panel : chiffré, vérifiable, et les trois découvertes centrales (data-kompakt déjà écrit pour 7 vues, chips d'analyse au-dessus du Wochenplan qui respectent les clauses 338/343/344, bordeaux détourné sur la carte Mitarbeiter) sont confirmées dans le code et sur les captures. Le socle P2 + P1 (sans display:contents) + P4/P5 + P12/P13/P14 + P20 + P23/P24 est réalisable en 5-6 lots sur fichiers disjoints (zentralen.js/ZentraleBand.jsx, ModulKopf/ModulBereiche, styles/*, coque l.5500-5600 et l.6201-6210, scripts/design-haut, feuille MA) sans réécrire App.jsx. En revanche P10 (réinterpréter la règle 457), P18, P19, P11, P7 et P16 sont annoncés « CSS seul / petit » alors qu'ils exigent soit des annotations partout dans le monolithe, soit une remontée d'état, soit la réécriture de 30 à 100 bancs — ils vont en phase 2, module par module, quand le strangler fig les sort d'App.jsx. Le vrai risque n'est pas technique mais de lecture : une app plus compacte mais blanche et plate peut être reçue comme « on m'a enlevé ma bande » et « trop morose », donc ce concept de densité doit être greffé sur une direction qui traite la matière et la chaleur, et livrer d'abord la mesure (P20) puis une maquette avant/après avec les ordonnées, jamais le repli des scènes sans leur contrepartie visible. Verdict : garder comme colonne vertébrale de la hiérarchie et du chrome, pas comme concept complet.