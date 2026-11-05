**lentille**: L'œil du propriétaire (Wilfrid) : identité navy/or/ivoire/Inter conservée et perfectionnée, rien de retiré, « premium, raffiné, chaleureux, spectaculaire mais sobre », se repérer sans cliquer, dark mode parfait, le plan d'un coup d'œil. Jugé sur pièces : planches MA1 (app Mitarbeiter), M05 (Dispo téléphone), D01 et D06 (bureau), plus vérification dans le code (App.jsx l.4258 mobbarSchmal, l.19914 ma-tabbar, l.21173 notfall ; wochenplan.js l.101 : aucun sticky, scroll-snap-type:none) et docs/KONZEPT-ERLEBNIS-453.md (20 principes mesurables, garde n°301 « fondu par l'opacité seule, aucun transform figé », principe 5 « au plus deux couleurs d'état visibles à la fois, jamais un aplat plein »).
**esquisse**: Angle « Le téléphone d'abord — Billet » : une coque unique MA/Dispo au téléphone (en-tête 56 px, barre du bas 64 px avec Josan dedans), un objet « Billet » (tête navy, corps blanc, liseré d'état) pour la Schicht partout, le Plan du salarié en un écran (mini-semaine en barres + 7 billets repliés), billet à phases selon l'heure, feuilles d'action du bas, Anträge/Profil/Stunden/Material nettoyés, Dispo téléphone avec ressort en chips et Wochenplan 7 colonnes à colonne collante, tableaux en cartes par une règle, tiroir à Zentralen dépliables, MA « Breit » au bureau, 5 micro-interactions. 20 propositions, 8 risques déclarés.

## notes
**fidelite_proprietaire**: 8
**non_regression**: 8
**impact**: 7
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: Le Billet comme objet unique de la Schicht (prop. 2), livré par enveloppement (classes mcard/wm-card conservées), bordeaux réservé à l'incomplet
**pourquoi**: C'est l'idée du propriétaire lui-même (hotfix 01.11 « Premium Billet — Nachtblau-Kopf, Goldpille ») poussée jusqu'au bout ; « cohérence absolue » ; sur MA1 la carte rouge « Morgen · nächste Schicht » est un aplat bordeaux pour une Schicht pourtant bestätigt — exactement ce que le principe 5 interdit (« jamais un aplat plein »). Le billet tête navy / corps blanc / liseré d'état est « dans le même sens » et calme.

### [2]
**idee**: Plan du salarié en un écran : mini-semaine en barres 06-22 h + sept billets repliés de 72 px, le prochain ouvert, jours libres en 36 px (prop. 3)
**pourquoi**: Mots du propriétaire : « voir tout son plan d'un coup d'œil, ne pas trop scroller », « en vertical c'était mieux ». Sur MA1 la semaine demande trois écrans et le Hero rouge + Wecker or + Push précèdent les jours. Les barres de temps par statut disent tôt/tard/nuit/trous avant la lecture : premium et sobre. À limiter à DEUX couleurs d'état visibles à la fois (vert + or ; bordeaux seulement si incomplet) pour respecter le principe 5.

### [3]
**idee**: Josan DANS la barre du bas (dernière case) au lieu de flotter (prop. 1)
**pourquoi**: Sur MA1 et M05 le bouton « J » flottant chevauche le contenu et le coin de la barre : c'est « grossier et mal aligné ». Il reste à portée, garde cloche et badge, et n'est jamais en début de page (règle du propriétaire). À condition de vérifier qu'à 390 px huit cases de 48,75 px gardent des libellés lisibles (Material, Anträge) ; sinon libellé à 10 px/600 ou icône seule pour Josan.

### [4]
**idee**: En-tête téléphone d'une ligne qui ne casse jamais un mot + ligne Ressort en chips sous l'en-tête + plan sous le pli à ≤ 200 px (prop. 13)
**pourquoi**: M05 montre « Wochen… », « Wochenbil/anz », « Baustellen-/Postfach » et ≈645 px de chrome avant la grille : « on doit facilement se repérer », « il ne doit plus y avoir trop de menus à cliquer ». La bande Zentrale réécrite en chips au téléphone garde les mêmes données zentralen.js et la bande bleu nuit au bureau (D06) ne change pas : les Zentralen restent le principe.

### [5]
**idee**: Aktionsleiste collante au-dessus de la barre quand un Billet est ouvert (prop. 4) — les boutons, pas le balayage
**pourquoi**: « Schichtkarte lädt zum Bestätigen ein » (hotfix 01.11), « micro-interactions premium », « efficace » ; tri-état en texte sur trois boutons de 44 px avec un seul plein (vert) respecte « au plus un bouton plein par carte ». Les mêmes handlers portés par portal = non régressif.

### [6]
**idee**: Billet à phases Vorher / Anreise / Im Einsatz / Danach (prop. 5), pur et testable, « nicht gemessen » si start/ende manquent
**pourquoi**: « prédictive, contextuelle, smart » (charte) et « toucher le subconscient » : l'action utile en premier sans rien retirer. Coût petit, aucune donnée nouvelle, et la règle « jamais un zéro inventé » est respectée.

### [7]
**idee**: Notfall à portée de main : bouclier en trait dans l'en-tête, feuille bordeaux (prop. 12), bloc actuel conservé en pied
**pourquoi**: Sur MA1 le bloc Notfall est au fond de l'onglet Plan (App.jsx l.21173) : l'urgence après trois écrans. « Rassurante », sécurité ferroviaire. Bouclier ivoire au repos = calme, pas d'éclat.

### [8]
**idee**: Feuilles d'action (Blatt) à la place des modales sous 820 px, mêmes composants « frage » enveloppés (prop. 6), Push demandé après le premier geste (prop. 11)
**pourquoi**: Sur D01 et MA1 la carte « Nichts mehr verpassen » occupe la hauteur avant le prénom (sur D01 la Lage bureau aussi : toast + bandeau avant « Guten Morgen, Wilfrid ») : « Josan ne doit jamais être en début de page », « l'accueil doit être chaleureux ». La feuille du bas, poignée or, est premium et sobre ; cibles 44 px au pouce.

### [9]
**idee**: Un seul langage d'icônes : emoji des Anträge → MaIcon trait ; « Josan folgen » monochrome navy (prop. 7-8) ; Stunden chiffre d'abord, explication derrière « i » ; Material « Nichts bei dir » en un mot (prop. 9)
**pourquoi**: « très peu de couleurs », « les finitions ne sont pas raffinées », « messages bien rédigés ». Sur MA1 (ma-stunden) un paragraphe de 5 lignes précède la première donnée. Petits coûts, finition visible.

### [10]
**idee**: Tableaux → cartes par une règle générique data-label avec hauteur fixe + défilement interne et « 12 von 48 » (prop. 15) ; tiroir « Mehr » avec Zentralen dépliables en place, recherche et favoris en tête (prop. 17)
**pourquoi**: Règle 457 (taille fixe + scroll), « responsive parfaite », et la double exigence « pas trop de menus à cliquer » / « menus ultra détaillés, pas contractés » : deux appuis vers n'importe quel écran sans retirer une entrée (n°60, data-zentrale conservés).

## a_rejeter

### [1]
**idee**: Balayage droite = Bestätigen (prop. 4, geste optionnel)
**pourquoi**: Geste irréversible facile sur une réponse qui engage la sécurité (une Schicht confirmée par erreur = un poste non tenu). « Rassurante », principe 13 : « avant un geste irréversible, une question ». L'esquisse elle-même le classe en risque ; les trois boutons suffisent. À retirer, ou au mieux à garder désactivé par défaut avec « Rückgängig » 5 s.

### [2]
**idee**: Pincer pour changer de densité dans le Wochenplan téléphone (prop. 14)
**pourquoi**: Entre en conflit avec le zoom natif du navigateur (accessibilité : le propriétaire exige contraste 4,5 et cibles 44 px, pas des gestes cachés), fragile sur iOS Safari, invisible à qui ne le connaît pas (« intuitive : sans devoir apprendre »). Le bouton ⊕/⊖ et le segment Übersicht/Normal/Detail existant (visible sur m-plan) suffisent.

### [3]
**idee**: Déplacer Tutorial, Team online, Suche, Favoris ★, Lien 🔗 et Abmelden dans une feuille « ⋯ » (prop. 1 et 13)
**pourquoi**: Le propriétaire a dit « barre mobile surchargée » mais aussi « menus ultra détaillés, pas contractés en un petit menu » ; la Loupe (N3) et le Team online sont des gestes quotidiens de la Dispo. Garder la Loupe visible dans l'en-tête (grille [44 | 1fr | 44 44 44]) ; ne descendre dans « ⋯ » que Tutorial, Lien et Abmelden. À soumettre en QCM au propriétaire plutôt que décidé.

### [4]
**idee**: Retour haptique navigator.vibrate (prop. 19)
**pourquoi**: Non pris en charge sur iOS Safari (la moitié des 86 téléphones), donc une « micro-interaction premium » qui existe sur un téléphone sur deux : contraire à « cohérence absolue ». Sans valeur visible, à retirer.

### [5]
**idee**: Pastille or active « qui glisse » par transform (prop. 19, n°4) et ouverture du Billet par animation de hauteur
**pourquoi**: Garde n°301 de la charte 453 : entrées « par l'opacité seule (aucun transform figé) », pressé = scale(.98) en 120 ms, fondu 200 ms. L'esquisse invente un cinquième vocabulaire d'animation alors que la maison en a déjà un mesuré. À remplacer par les jetons --tr-fix / --tr-ein existants (le ✓ tracé sur Bestätigen peut rester : c'est la « respiration » prévue par le principe 4).

### [6]
**idee**: Replier les 5 volets d'analyse du Wochenplan bureau (Frage an Josan, Planungsassistent, Optimierbar, Zwilling, Plan senden) en chips par défaut
**pourquoi**: Bonne cible (grille à ≤ 420 px au lieu de ≈2 100) mais la Disposition lit Planungsassistent en premier ; le principe 8 (« la proposition est armée, visible là où elle se prend ») plaide pour un volet ouvert mémorisé par appareil (principe 11). À garder comme QCM (replié / ouvert / mémorisé), pas comme décision.

### [7]
**idee**: Un Billet « Hero » de 56 px de tête avec compte à rebours en or en tête de Heute ET un Billet de 72 px dans la liste du Plan pour la même Schicht
**pourquoi**: Acceptable en soi, mais la même Schicht affichée deux fois (Heute puis Plan) sous deux variantes est exactement la redite que l'esquisse reproche au double « Guten Morgen ». Heute = Hero ; Plan = liste, le prochain ouvert : d'accord, mais Heute ne doit pas aussi répéter la mini-semaine complète ET la liste des 7 jours (prop. 20 « Deine nächsten 7 Tage » = mini-semaine seule, pas de cartes).

## angles_morts
- Le BUREAU est presque absent : 17 des 20 propositions sont téléphone ; or les mots les plus durs du propriétaire (« Regarde comment tout est grossier et mal aligné », « dans chaque module, chaque écran », « changement spectaculaire ») visent les 69 écrans Dispo à 1440. D01/D06 montrent des bandes bleu nuit correctes mais des corps d'écran hétérogènes (Entscheidungen : cadre dans la carte, gestes gris ; Datencenter : chips à trois styles ; LN : tuiles de 5 formes) : l'esquisse ne propose rien pour le bureau hors Wochenplan et MA « Breit ».
- Le DARK MODE Dispo n'a pas été regardé (K01 non ouverte, avoué par l'esquisse) alors que « tout doit vraiment être en dark mode, raffiné et premium » est une exigence de premier rang ; les valeurs --nacht-* citées sont des jetons, pas un jugement sur pièces.
- La chaleur de l'accueil : l'esquisse retire ce qui est morose (bandeau Push, double salut) mais n'ajoute rien de chaleureux — pas de phrase de tête vivante, pas de rituel du matin, pas de « semaine qui se remplit » au bureau (Lage Wilfrid). « L'accueil doit être chaleureux … c'est trop morose » n'est traité que par soustraction.
- Le Josan-Assistent (règle « jamais en début de page », mais bien présent) : la case Josan dans la barre ouvre quoi, en quelle forme (Blatt ? écran ?) ; le badge rouge 18/24 sur M05 signifie quoi au salarié ? Non dessiné.
- Les 15 profils : la coque téléphone Dispo est décrite pour le Wochenplan ; rien sur Lohn, Fuhrpark, Kraftstoff, QM au téléphone au-delà de la règle tableaux→cartes (prop. 15) ; les pages P01…P04 (accueil par profil) n'ont pas été considérées.
- Le Chat du salarié (MA1 ma-chat : Schwarzes Brett avec « gelesen & verstanden ») est à peine évoqué alors que c'est l'écran de sécurité documentaire (preuve de lecture) ; le passage en « Billets » ne dit pas comment la preuve de lecture reste visible et datée.
- La barre du bas MA à 8 cases de 48,75 px avec libellés 11 px : non mesurée contre « Material » et « Anträge » ; le risque de libellé tronqué ou de cible sous 44 px de large à 360 px (Android petits) n'est pas traité.
- Les ancres data-anker et les bancs (r3637-ma-plan-schirm, hotfix-0311-ma-woche) sont nommés mais aucune liste de bancs à réécrire n'est donnée : la non-régression est affirmée, pas instrumentée (la charte 453 veut des règles mesurables).
**verdict**: L'esquisse est fidèle au sens du propriétaire : elle ne touche ni à la palette ni à la police, elle part de SON idée (le « Premium Billet » du 01.11) et elle corrige des défauts visibles sur pièces — double « Guten Morgen », bouton J qui chevauche, titres cassés « Wochenbil/anz », 645 px de chrome avant la grille, Notfall au fond, Hero rouge pour une Schicht confirmée. Le Billet, le Plan en un écran avec la semaine en barres, Josan dans la barre, l'en-tête d'une ligne avec le ressort en chips, le Billet à phases et le Notfall en en-tête sont à greffer tels quels dans le concept final ; ce sont des gains « spectaculaires mais sobres », livrables en strangler fig. À rejeter : le balayage-bestätigen, le pincement, l'haptique, les animations par transform (garde n°301) et la descente de la Loupe dans « ⋯ » — autant de gestes cachés ou irréversibles contraires à « intuitive », « rassurante », « cohérence absolue ». Sa faiblesse majeure est l'angle lui-même : le propriétaire regarde d'abord ses 69 écrans de bureau et son dark mode, et l'esquisse ne leur propose presque rien (ni corps d'écran, ni sombre vu, ni chaleur ajoutée à l'accueil). Verdict : excellente moitié téléphone du concept final, à marier avec une esquisse bureau/sombre ; faisabilité moyenne (20 propositions, sticky/snap iOS à mesurer, bancs à relister), à découper en trois lots (coque + Billet + Plan MA ; Dispo téléphone ; finitions).