**lentille**: L'œil du propriétaire (Wilfrid) : identité navy/or/ivoire/Inter conservée et perfectionnée, rien de grossier ni de morose ni de plat, aucun menu ni geste retiré, « Josan » jamais en début de page, premium/raffiné/chaleureux, se repérer facilement, peu de clics, dark mode parfait, le plan d'un coup d'œil.
**esquisse**: LE SYSTÈME — la cohérence par construction : 18 Bausteine nommés, jeu de jetons complet (Bühne, graisses, mouvement, z), architecture CSS en vrais fichiers @layer par Zentrale, feuille legacy générée au build, migration strangler-fig en 20 lots mesurée par un banc « design-2026 » à cliquet, Musterbuch photographié.

## notes
**fidelite_proprietaire**: 7
**non_regression**: 9
**impact**: 7
**faisabilite**: 6
**coherence**: 9

## a_garder

### [1]
**idee**: P1 — un seul Kopf à trois stufen (ressort / modul / abschnitt) qui se CONTRACTE en Leiste collante de 56 px au défilement, avec réglage Konto « immer offen | einklappen » et contraction immédiate au téléphone.
**pourquoi**: C'est la réponse la plus directe à « voir tout son plan d'un coup d'œil, ne pas trop scroller » et « il ne doit plus y avoir trop de menus à cliquer » : sur D06 la première donnée du Datencenter tombe vers 60 % de l'écran, sur M05 le Wochenplan n'est pas dans le premier écran. Les tuiles du ressort restent à portée (les Zentralen restent le principe d'organisation) et la bande qu'il a construite ne disparaît pas, elle se replie. Garder le défaut « immer offen » au bureau tant qu'il n'a pas tranché dans le Musterbuch.

### [2]
**idee**: P11 + P20 — jetons complétés et surface « Bühne » à 7 jetons, thème sombre défini UNIQUEMENT dans tokens.css, aucune couleur nouvelle.
**pourquoi**: « Tout doit vraiment être en dark mode, raffiné et premium » : K01 montre la bande qui se noie dans le fond ; une scène navy commune (barre #0C1826, Kopf #13233A, liseré #3A4656, or de nuit #D4BC85) rétablit la hiérarchie gauche→contenu avec les valeurs déjà dans sa palette. « Très peu de couleurs » et l'épingle « aucun jeton renommé » sont respectées.

### [3]
**idee**: P5 — règle des trois niveaux (Kopf / Bereiche / Reiter) + Schalter réservé aux modes d'affichage, et l'actif TOUJOURS de la même couleur (or sur navy en Bühne, ivoire doré + liseré or + texte or sur surface claire).
**pourquoi**: « On doit facilement se repérer » : sur D06 (LN) la tuile Bereich active est navy plein alors que la tuile de bande active est or plein, à 40 px d'écart. Aucun onglet n'est retiré ni renommé (« menus ultra détaillés, pas contractés »).

### [4]
**idee**: P15 — Werkzeugleiste 48 px collante : un seul Knopf prim, jusqu'à 3 ghost, débordement « Mehr » qui garde TOUTES les actions avec leur raccourci.
**pourquoi**: M05 montre 5 boutons en 2×2 + pleine largeur qui chassent le plan ; D05 montre des hauteurs divergentes. Le propriétaire gagne le plan visible sans perdre un seul geste (« aucune action retirée »).

### [5]
**idee**: P6 — Tafel avec hauteur fixe par jeton --tafel-h, en-tête collant, chiffres tabulaires à droite, ligne Summe collante, cartes au téléphone sans colonne cachée.
**pourquoi**: Règle 457 mot pour mot : « taille fixe + scroll ». Clause 348 (7 colonnes horizontales au téléphone) et 374 (une Baustelle par ligne, Früh/Spät/Nacht alignés) sont explicitement reprises dans la section wochenplan.

### [6]
**idee**: P2 + P7 — Kennzahl unique avec état « nicht gemessen » (valeur « — », source nommée) et Leer unique dont le « grund » est obligatoire (le banc refuse un vide sans motif).
**pourquoi**: « Jamais un zéro inventé », « le refus s'explique », « messages bien rédigés ». D01 (Lage, chiffres nus) et D06 (cartes) montrent cinq rendus du même chiffre ; la variante « nackt » conserve l'aspect de la Lage qu'il a validé.

### [7]
**idee**: P9 — famille Dialog avec Blatt (feuille du bas) au téléphone et Seitenblatt 480 px au bureau choisis PAR APPAREIL, hôte unique, URL ?blatt=<id>.
**pourquoi**: « Responsive parfaite », « en vertical c'était mieux » : une modale centrée à 390 px coupe le clavier ; le Seitenblatt garde la liste visible derrière le détail (D09 « Keine Aufgabe gewählt »). lib/frage.js garde son API.

### [8]
**idee**: P12 + P13 — @layer tokens/grund/legacy/bausteine/zentralen/korrektur, feuille legacy GÉNÉRÉE au build dans @layer legacy, nouvelle coque src/schale/ hors App.jsx (3 lignes d'insertion), drapeau par appareil, lots à fichiers disjoints, banc d26 à cliquet sur la feuille construite.
**pourquoi**: C'est la garantie « non régressive » et « évolutive » : toute règle Baustein bat toute règle legacy sans guerre de spécificité, App.jsx reste zeilenneutral, l'ancienne coque reste à un clic, et deux fenêtres ne se détruisent plus. Le cliquet remplace les épingles de lignes de styles.js qui bloquent aujourd'hui toute refonte.

### [9]
**idee**: P18 — six mouvements nommés, un seul anneau de focus, aucun dégradé ni halo ni ombre hors --sh-1..3 (compté par le banc).
**pourquoi**: Exactement le rejet du 05.11 (kopfPremium : rails d'or, soleils, halos) traduit en règle : « micro-interactions premium » oui, éclat non. Reduced-motion coupe tout.

### [10]
**idee**: P19 — Musterbuch : le showroom (entrée n°60 conservée) rend chaque Baustein × variantes × états × clair/sombre × bureau/390, avec data-anker par muster, et le propriétaire valide un Baustein UNE fois.
**pourquoi**: « Cohérence absolue », « très beau dans chaque écran » : c'est le seul endroit où Wilfrid peut juger le raffinement sans parcourir 69 écrans, et où une dérive devient visible avant d'être copiée 14 fois.

## a_rejeter

### [1]
**idee**: P1 appliqué à la LAGE : remplacer les pilules SMART de l'accueil par le Kopf ressort étendu de 148 px (« RESSORT · 3 MODULE Assistenz » avec la tuile Josan-Assistent) au-dessus de « Guten Morgen, Wilfrid ».
**pourquoi**: « L'accueil doit être chaleureux … ça, c'est trop morose » et « Josan ne doit jamais être en début de page » : une bande administrative bleu nuit portant une tuile « Josan-Assistent » en tête de l'accueil pousse la salutation sous le pli et refroidit l'écran qu'il a précisément demandé chaleureux. Sur la Lage, ne garder que la Leiste contractée (56 px, ou les pilules actuelles) sous la salutation, jamais la stufe étendue.

### [2]
**idee**: Section mitarbeiter : la carte « Morgen » bordeaux et la Wecker-Karte or passent sur --st-gefahr-fl / --buehne-gold (« plus d'aplat #7F1D1D hors jeton »).
**pourquoi**: MA1 montre que ces deux aplats pleins sont une signature validée par le propriétaire (« une Schicht incomplète en rouge foncé », la Wecker-Karte or) : les remplacer par un fond pâle « -fl » affadit ce qu'il aime. Tokeniser l'aplat (--bordeaux, --gold-flaeche) oui ; changer sa valeur ou sa densité non.

### [3]
**idee**: P10 : codemod emoji→Symbol sur les 3 335 occurrences en un lot, avec détection « mécanique » des positions structurelles.
**pourquoi**: Trop large pour une revue par diff fiable : les titres de sec-h, chips et libellés mêlent icône et texte (D06 : « 🏠 Ganzes Haus », « 📦 8 Positionen »). Le réduire à : zentralen.js (12 icônes, déjà mappées par « linie »), empty-ic, tuiles de Kopf, puis une Zentrale par lot (L6+), jamais le chat ni le Schwarzes Brett.

### [4]
**idee**: P19 (b) : comparaison pixel au cliché de référence avec seuil 0,2 % par muster, dans le banc de train.
**pourquoi**: Fragile (rendu des polices, antialiasing, Playwright headless) : un train rouge pour 0,3 % de pixels sur 18 Bausteine × variantes × 2 thèmes × 2 largeurs, c'est le contraire de « sécurisée sans être pénible ». Garder les captures comme PLANCHES de revue pour le propriétaire et les mesures (contraste, 44 px, focus) comme banc bloquant.

### [5]
**idee**: P11 (a) : graisses 400/500/600/700 avec --fw-ziffer 700 et interdiction de 800/900.
**pourquoi**: Contredit la charte 453 §3 que le propriétaire a fait écrire (« deux graisses de texte 600 et 800, 900 réservé aux chiffres », jetons --fw-text/--fw-stark/--fw-zahl existants). Les titres 22 px/600 et chiffres 26 px/600 de l'esquisse seraient plus légers que ce qu'il voit aujourd'hui (MA1 : « Guten Morgen, Fabian », « 27:00 h » en gras fort) : risque « trop plat ». Garder les jetons 453, interdire seulement les 650/750/850 et les valeurs écrites en dur.

### [6]
**idee**: P12 : seuils de coque 620 / 1020 / 1280 et P17 retombée 12→6 sous 1020, →1 sous 430.
**pourquoi**: La charte 453 §2 fixe trois largeurs de référence 1280 / 768 / 375 et la tablette de chantier à 768 n'est traitée nulle part dans l'esquisse. Aligner les seuils sur la charte (ou justifier l'écart dans le Musterbuch) avant L0.

## angles_morts
- La CHALEUR et le « spectaculaire » : l'esquisse dit elle-même « rien de visible ne change de langage ». Wilfrid a rejeté une proposition parce que « ça ne vaut pas la peine » ; une refonte qu'il ne VOIT pas à l'ouverture de la Lage ou du Wochenplan subira le même sort. Il manque une couche d'expérience (salutation, lumière du jour, respiration typographique, photographie ou matière de la Bühne, accueil « chaleureux ») à greffer sur ce système : le système est le squelette, pas la peau.
- La Lage / l'accueil par profil (P01-P04) n'est traitée que comme un problème de Kopf ; aucune proposition sur ce qui rend l'écran d'entrée « agréable, qu'on ait envie d'y rester ».
- Le Wochenplan BUREAU lui-même (df-plan) n'est pas examiné : densité des cellules, lisibilité Früh/Spät/Nacht, glisser-déposer, menu contextuel ; seule l'enveloppe (Kopf, Werkzeugleiste, Tafel) est dessinée.
- La barre du bas téléphone, jugée « moche et surchargée », est reconduite telle quelle (4 + Mehr) sans retravail visuel ; de même la loupe Ctrl+K, les favoris et G+lettre sont « inchangés » alors qu'il veut une « navigation très moderne et très poussée ».
- Échelle typographique globale : l'esquisse donne des tailles par Baustein (11/13/15/22/26) sans s'arrimer aux jetons --t-display…--t-mikro de la charte 453 ; risque de 6e grammaire.
- Rythme de validation du propriétaire : avec 20 lots, il ne voit un écran complet qu'au L6. Il faut un lot « vitrine » précoce (Lage + Wochenplan dans la nouvelle Schale, drapeau 2026) pour qu'il juge sur pièces avant d'industrialiser.
- Impression et PDF (Drucken, Plan als PDF, DATEV) : @layer, legacy.css externe et cssCodeSplit changent l'ordre de chargement des règles @media print ; aucun banc ni mitigation.
- Performance réelle : legacy.css de 1,4 Mo reste chargé pendant toute la migration ; pas de mesure du premier rendu ni de CSS critique pour la coque.
- Le bouton flottant « J » (Josan-Assistent) et la bande « Josan denkt mit » : la règle « Josan jamais en début de page » n'est pas inscrite dans le banc d26 alors qu'elle est mesurable (ancre data-anker=josan-* sous le premier Abschnitt).
**verdict**: C'est l'esquisse la plus sûre et la plus cohérente que Wilfrid puisse recevoir : elle ne change rien à son identité, elle la rend enfin identique au pixel partout, et sa mécanique (jetons Bühne, @layer avec feuille legacy générée, coque hors App.jsx, drapeau par appareil, banc à cliquet, Musterbuch) est exactement ce qu'il faut pour que « cohérence absolue » et « non régressive » cessent d'être des intentions. Elle répond sur pièces à ses reproches concrets : « grossier et mal aligné » (D05/D06), « trop scroller » (M05, le plan hors écran), « dark mode » (K01, la bande noyée), « taille fixe + scroll » (457). Mais elle est un squelette sans peau : rien n'y est « chaleureux », « spectaculaire » ni « addictif », et un propriétaire qui ouvre la Lage le lendemain d'un train L6 risque de dire à nouveau « ça ne vaut pas la peine » parce qu'il ne verra que de l'alignement. Trois corrections sont obligatoires avant greffe : ne jamais poser le Kopf étendu sur l'accueil (Guten Morgen reste en tête, Josan jamais en haut), garder les aplats bordeaux/or de l'app MA qu'il a validés, et réaligner graisses et seuils sur la charte 453 plutôt que de les réinventer. Verdict : GARDER comme ossature du concept final (P1 contracté, P5, P6, P9, P11/P20, P12/P13, P15, P18, P19), et l'obliger à recevoir une couche d'expérience visible dès un lot vitrine Lage + Wochenplan, sinon le système sera parfait et rejeté.