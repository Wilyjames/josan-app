**lentille**: Les utilisateurs : planificateur (1440 px, 8 h/jour), Mitarbeiter sur chantier (390 px, gants, 4G), Lohn/LN-Management (listes longues), Geschäftsführung (chiffres et alertes) — gestes comptés, lisibilité, erreurs, accessibilité, hors-ligne. Vérifié sur D01, D06, M05, MA1 et par grep dans src/styles*.
**esquisse**: « La chaleur et la lumière — l'émotion maîtrisée » : une seule scène bleu nuit par écran (Leiste 56 px repliable), l'or réservé à trois emplois, le rouge réservé au danger réel, moments du jour, matière, mouvement, squelettes, messages, sombre dessiné, banc « 1 scène, 1 or, 1 rouge ».

## notes
**fidelite_proprietaire**: 7
**non_regression**: 8
**impact**: 8
**faisabilite**: 6
**coherence**: 8

## a_garder

### [1]
**idee**: La Leiste qui respire (scène bleu nuit à l'entrée du ressort, Leiste ivoire 56 px avec pilules TEXTE dès qu'on travaille, clic sur le titre pour rouvrir)
**pourquoi**: Vérifié sur D06 : sur d-datencenter, d-notation la bande Disposition (7 tuiles sur 2 rangées) + la sidebar sont deux masses navy ; sur M05 (m-plan 390 px) bande + 4 boutons + compteur avant le moindre jour du plan : la première donnée du Wochenplan tombe sous le pli. Planificateur, tâche « voir KW 45 » : aujourd'hui 1 défilement obligatoire, après 0 ; changement de module dans le ressort : 1 clic avant, 1 clic après (la pilule remplace la tuile), rien retiré. C'est la mesure la plus rentable de toute l'esquisse ; condition : pilules texte complètes, jamais un « 7 Module » muet (07.10).

### [2]
**idee**: Pastilles de présence vs pastilles de danger (fonction pure lib/zaehler-ton.js)
**pourquoi**: Vérifié sur D01 : 8 pastilles rouges dans la sidebar + 2 mainbar + J « 24 » sur la Lage ; .side-nav .badge{background:C.red} (styles.js:274). Pour la Geschäftsführung une alerte réelle (Frist dépassée) est aujourd'hui indiscernable de « 21 éléments en Disposition ». Chiffres, places et titles inchangés : non-régression sûre, coût petit. Garde-fou obligatoire : si la source se tait, rester en présence et le dire dans le title (jamais inventer ni cacher un danger).

### [3]
**idee**: Une salutation, puis la carte-geste « Zuerst » ; bannière Push et toast après le premier fait
**pourquoi**: Vérifié : MA1 ma-heute dit « GUTEN MORGEN / Fabian Nack » dans le bandeau et « Guten Morgen, Fabian » 48 px plus bas ; D01 d-lage : bannière « Nichts mehr verpassen » + toast « 8 neue Benachrichtigungen » avant « Heute im Einsatz ». Planificateur le matin, tâche « commencer par ce qui presse » : aujourd'hui lire 3 blocs puis cliquer la 1re ligne de « Jetzt erledigen » (1 clic après ~2 s de repérage), après : 1 clic sur un bouton or visible sans défiler. PushEinladung garde composant, boutons, repos 14 jours.

### [4]
**idee**: Trois emplois de l'or (filet, UN btn-prim, chiffre/tuile active en or-doux) + banc ≤ 2 aplats or plein par capture
**pourquoi**: Vérifié D01 d-gfcockpit : 4 « Öffnen » or empilés + tuile or + « Benachrichtigungen aktivieren » or ; D06 d-ln : « 4 Rückgaben prüfen » or + tuile « Zuordnung » navy, « Fehlende anmahnen » ghost — le geste principal change de couleur d'un écran à l'autre. Lohn/LN-Management : la ligne entière cliquable 44 px remplace un petit bouton par ligne : même nombre de clics, cible 3× plus grande, moins d'erreurs. Cohérent avec le rejet des rails d'or du 05.11.

### [5]
**idee**: Le thème sombre dessiné par jetons : trois paliers de surface, or de nuit #D4BC85 + encre #221A08 pour btn-prim, Leiste #232C39 qui sépare coque et contenu, fin du halo-cercle
**pourquoi**: Mot direct du propriétaire 03.11 (« tout doit vraiment être en dark mode, raffiné et premium ») ; contrastes déjà prouvés dans DESIGN-PREMIUM §4 ; une règle sert les deux thèmes, le clair ne bouge pas. Le planificateur en fin de journée et le Mitarbeiter la nuit (chantier de nuit, écran en main) y gagnent directement.

### [6]
**idee**: Squelettes de même géométrie (règle 457) et « nicht gemessen » au lieu de zéro
**pourquoi**: Vérifié : 0 règle skelett/skeleton dans src/styles*. Mitarbeiter en 4G faible : aujourd'hui la carte « Nächste Schicht » peut afficher vide ou 0 pendant 2-3 s, ce qui se lit comme « pas de Schicht » — erreur grave sur chantier ; le squelette à hauteur fixe évite le saut de page et le faux zéro. Coût petit, aucune ancre déplacée.

### [7]
**idee**: Messages de la maison : quatre gabarits, refus expliqué avec geste de sortie, title du bouton désactivé = même phrase, pile ≤ 3
**pourquoi**: « Le refus s'explique », « messages bien rédigés » (charte 08.10). Note : .toasts est déjà bas-droite (styles.js:171) et au-dessus de la tabbar MA ; le bandeau « 8 neue Benachrichtigungen » vu en haut sur D01 vient de NotificationBell.jsx:265, pas de .toasts — à corriger dans la description, mais la mesure (ne jamais couvrir mainbar ni J, gabarits de ton) reste juste.

### [8]
**idee**: Le J quitte le flottant : cible 44 px dans la barre du bas (Dispo téléphone) ou dans le bandeau droit (MA)
**pourquoi**: Vérifié MA1 : le J flottant mord sur l'onglet « Profil » sur les 4 captures ; D01 : il couvre le coin des cartes (« Lage öffnen »). Mitarbeiter avec gants : aujourd'hui taper « Profil » touche le J une fois sur deux ; après, deux cibles distinctes de 44 px. Zéro geste perdu, badge conservé.

### [9]
**idee**: Le banc « 1 scène, 1 or, 1 rouge, 1 prénom » sur les captures (scripts/design-haut/messen.cjs existe)
**pourquoi**: Sans banc, la prochaine session ré-ajoute de l'or (kopfPremium du 05.11 en est la preuve). Rend la sobriété mesurable ; aucun effet sur l'app.

### [10]
**idee**: Transitions d'écran : Leiste immobile dans la même Zentrale, redessinée entre Zentralen, focus posé sur le h1 ; fallback fondu, jamais de transform sur la coque
**pourquoi**: Répond à « on doit facilement se repérer » ; purement visuel, URL/fil d'Ariane/Ctrl+K intacts ; startViewTransition absent du code aujourd'hui (grep) donc fallback obligatoire, prévu.

## a_rejeter

### [1]
**idee**: Repasser la carte MA « Nächste Schicht » (morgen/heute) en bleu nuit + filet or au nom de ma-start.js ①
**pourquoi**: Faux diagnostic : src/styles/ma-start.js l.358-368 (r363.8) documente l'ordre du propriétaire du 01.11 : « Je préférais la couleur rouge d'avant. La couleur bleue est si monotone. » — HEUTE et MORGEN rouges, 2-3 jours bernstein, plus loin bleu nuit. Le bordeaux vu sur MA1 (ma-plan « MORGEN · NÄCHSTE SCHICHT ») est voulu. Le rebasculer violerait la fidélité au propriétaire. À garder seulement : bordeaux = incomplet dans le Wochenplan Dispo (374), et chez le MA le rouge d'imminence reste.

### [2]
**idee**: QCM verset du jour (tagesvers.js) sous la salutation ou dans le Feierabend-Wort
**pourquoi**: Écarté par la coordination le 03.11 ; en plus le fichier est déjà consommé par src/modules/ma/maVers.js et lib/lohn.js, donc « branché nulle part » est inexact. Ne pas réouvrir sans mot explicite du propriétaire ; le poser dans le QCM final est acceptable, le dessiner ne l'est pas.

### [3]
**idee**: Fil de lumière du jour (filet or qui avance de 05:00 à 18:00 sous la mainbar)
**pourquoi**: C'est exactement la famille d'ornements « éclatants » rejetée le 05.11 (rails d'or) ; il n'aide aucune tâche des quatre profils et consomme une règle animée sur la coque collée (HAUT §1.7).

### [4]
**idee**: Barre du bas Dispo « apprenante » (4 Zentralen les plus ouvertes sur 30 jours)
**pourquoi**: Une barre qui bouge sous le pouce contredit « consistante » et « prédictive » ; le planificateur au téléphone apprend des positions, pas des fréquences. Garder l'idée de 4 Zentralen + Mehr + J, mais 4 Zentralen FIXES par profil (choisies dans Mein Konto, défaut par rôle), jamais calculées.

### [5]
**idee**: Entrée d'écran en cascade (6 cartes × 30 ms) et cellule du Wochenplan qui « s'enfonce » (scale) au clic
**pourquoi**: Le planificateur ouvre 100-200 écrans par jour : une cascade de 220 ms + 150 ms à chaque fois est une latence perçue, pas une récompense ; dans une grille de 7 colonnes un scale sur cellule fait bouger les voisines (clause 374 : alignement Früh/Spät/Nacht). Garder le fondu d'entrée simple 160 ms et le crochet dessiné ; retirer la cascade et le scale dans la grille.

### [6]
**idee**: Deux dégradés neufs (reflet de squelette, lueur radiale de la scène sombre)
**pourquoi**: Mesuré : 177 occurrences de gradient( dans styles.js, plafond 180 (DESIGN-PREMIUM) — il ne reste pas de marge pour 2 règles sans en retirer. Le squelette peut pulser en opacité (aucun dégradé) et la lueur radiale est un ornement ; faire d'abord le ménage (uk-karte, bday-banner) avant d'en ajouter.

## angles_morts
- Le planificateur en écran partagé (1020-1280 px, sidebar 236 px) : la Leiste à 56 px avec 7-11 pilules texte déborde ; prévoir le repli « 3 pilules + ›  » avec la scène complète au clic, sinon on retombe sur un menu contracté.
- Hors-ligne et 4G faible (Mitarbeiter) : l'esquisse traite les squelettes mais pas l'état « données d'hier » : la carte héros doit dire « Stand 07:40, offline » plutôt que paraître à jour ; aucun gabarit de message hors-ligne parmi les quatre.
- Les listes longues de la Lohnbuchhaltung et du LN-Management (D06 d-ln : 4 compteurs + 5 tuiles + 3 onglets + 2 avertissements avant la première ligne) : l'esquisse replie la bande mais pas le ModulKopf (anneau + 2 boutons) ni les tuiles « Bereiche » : sur d-ln ce sont encore ~260 px avant la table. Il faut une règle « ModulKopf 72 px replié après le premier défilement » sinon la promesse « on voit le travail » n'est tenue que pour le Wochenplan.
- Le clavier : rien n'est dit du focus sur la Leiste (roving tabindex entre pilules, ← →), ni du raccourci pour rouvrir la scène ; le planificateur qui vit au clavier (G+lettre) doit pouvoir changer de module sans souris.
- Le rouge « danger » a besoin d'une définition par compteur (Frist < heute ? Schicht incomplète ? Antrag en retard ?) ; la fonction pure est nommée mais sa table de règles par Zentrale n'est pas écrite — c'est le vrai coût du lot.
- L'impression (print : styles.js:896 masque side/mainbar/toasts) : la scène d'entrée et la Leiste doivent aussi disparaître à l'impression du plan, sinon une page navy pleine s'imprime.
- Le mot du moment pour le Mitarbeiter en équipe de nuit (Schicht 22:00-06:00) : « Guten Abend » à 21 h puis « Feierabend » à 17 h n'a pas de sens pour lui ; le moment doit se calculer sur la Schicht, pas sur l'horloge.
- Le téléphone Dispo (M05) : la mainbar porte déjà 5 icônes + titre tronqué (« Wochen… ») ; ajouter prénom-initiale 44 px la surcharge ; à arbitrer avec la Leiste 48 px dessous (104 px de barres collées avant le fil d'Ariane).
**verdict**: L'esquisse est la plus fidèle à l'esprit du propriétaire parmi celles qui touchent au look : elle ne change ni palette ni police ni Zentralen, elle redistribue la lumière, et les planches D01, D06, M05 et MA1 confirment ses mesures (deux masses navy par écran, 11 pastilles rouges, salutation doublée, J qui mord sur « Profil », or dispersé). La Leiste qui respire, les pastilles présence/danger, la carte « Zuerst », les trois emplois de l'or, le sombre par jetons et les squelettes sont à greffer tels quels dans le concept final : gain concret pour le planificateur (le Wochenplan revient dans le premier écran) et pour le Mitarbeiter (cibles 44 px distinctes, jamais un faux zéro). Elle se trompe en revanche sur la carte rouge du MA, qui est un ordre écrit du 01.11 (ma-start.js r363.8), et ressuscite le verset du jour écarté le 03.11 : ces deux points sont à retirer sans discussion. Les ornements de mouvement (cascade, scale dans la grille, fil de lumière, lueur radiale) et la barre du bas apprenante vont contre « consistante » et contre le plafond de dégradés déjà atteint (177/180). Faisabilité moyenne : le lot réel est la table des dangers par compteur et le repli du ModulKopf sur les écrans de listes, que l'esquisse n'a pas écrits.