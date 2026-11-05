**lentille**: Ingénieur de la maison — faisabilité réelle dans josan-app (App.jsx 22 520 l., styles.js 1,49 Mo / 21 440 l., 775 fichiers de bancs dont 104 qui citent styles.js et 16 qui le lisent par readFileSync, chunk-plan.mjs, ancres data-anker 216 dans App.jsx + 3 092 dans les modules, strangler fig de PLAN-V2.md §4.1 à la racine du dépôt), risque de régression, coût en lots parallèles sur fichiers disjoints, performance.
**esquisse**: LE SYSTÈME — cohérence par construction : 18 Bausteine nommés, jetons complétés, CSS en vrais fichiers @layer par Zentrale, migration strangler-fig mesurée par un banc « design-2026 » à cliquet (P1–P20).

## notes
**fidelite_proprietaire**: 6
**non_regression**: 8
**impact**: 7
**faisabilite**: 6
**coherence**: 9

## a_garder

### [1]
**idee**: P13 · Coque src/schale/ hors App.jsx, 3 points d'insertion avant `return(<div className="shell">` (App.jsx l.5219, vérifié), drapeau par appareil localStorage + ?schale=2026 + réglage Konto, bancs Q sur les deux coques
**pourquoi**: C'est exactement le strangler fig de PLAN-V2.md (racine, §4.1 et « démontage s'étale sur P1–P8 »). La bande est déjà montée en un seul point (l.5683 `<ZentraleBand view nav={NAV} go={go}/>`) et le NAVG l.3426-3500 est une donnée : la nouvelle Schale peut le relire sans copier le menu. Zéro changement de droits, retour arrière en un clic — c'est la seule architecture crédible pour une refonte « non régressive » dans ce dépôt.

### [2]
**idee**: P1 · Kopf à trois stufen qui se CONTRACTE en Leiste collante 56 px au défilement (et contracté d'emblée au téléphone)
**pourquoi**: Vérifié sur D06 : à Datencenter la première donnée tombe vers y≈560/900 ; sur M05 (m-plan) le Wochenplan n'est pas dans le premier écran (bande + 5 boutons + état + date + recherche + KW + seg). C'est la réponse directe à « voir tout son plan d'un coup d'œil » et « trop de menus à cliquer » sans retirer une tuile de zentralen.js. À condition que les data-anker des tuiles (kopf-glied-<view>) existent dans les DEUX états et que le réglage Konto « immer offen » soit livré dans le même lot.

### [3]
**idee**: P11 · tokens.css seul fichier avec des hexadécimaux + 7 jetons --buehne* + graisses/mouvement/z/icônes, et P20 (bord de la Bühne en sombre)
**pourquoi**: Vérifié : 468 hex uniques dans styles.js, 977 règles [data-theme=dark], 0 prefers-color-scheme, 384 font-weight 800/900, 0 @layer. Les jetons manquants sont réels et petits à écrire ; P20 ne prend que des couleurs déjà nommées (shell2/shell3/linie-stark). Aucun ancien jeton renommé : compatible avec les épingles p0.

### [4]
**idee**: P2 · Kennzahl unique avec état « nicht gemessen » et P7 · Leer à trois vérités (grund obligatoire)
**pourquoi**: Vérifié : 7 Kpi (App.jsx:915, RechnungAbgleich:29, LeitstandBericht:15, DiagnoseView:1522 + 3 alias KpiKachel) et Empty/LeerOderFehler (App.jsx:922, déjà « quelle » depuis G6 30.10). Façades conservées (l,v,c,ic,onOpen) : lot petit, fichiers disjoints, gain visible sur D01/D06 (quatre dessins du même chiffre). La règle « jamais un zéro inventé » devient structurelle.

### [5]
**idee**: P3 · Knopf 4 rôles × 3 tailles + table de correspondance classe→rôle, et P4 Marke/Filterchip séparés par présence d'onClick
**pourquoi**: Le codemod ne touche que la classe, jamais onClick/libellé ; les anciens sélecteurs restent en couche legacy. C'est le « grossier » le plus visible (D05, M05 : boutons de trois hauteurs) et le plus mécanique à corriger. À faire écran par écran (lot = Zentrale), pas en un codemod global.

### [6]
**idee**: P6 · Tafel à hauteur fixe (--tafel-h) avec défilement interne, première colonne collante, ligne Summe collante, cartes au téléphone
**pourquoi**: Règle 457 du propriétaire mot pour mot. Q1 de qualitaet.js prouve que la colonne collante est déjà un besoin rattrapé à la main. KONZEPT-TABELLEN-MIGRATION-2026-10-10 existe déjà dans docs : le Baustein doit s'y rattacher, pas repartir de zéro.

### [7]
**idee**: Banc d26 à CLIQUET sur la feuille CONSTRUITE (hex hors tokens.css, !important, @media, rayons/ombres littéraux, emoji-icônes ne peuvent que baisser) + chaque Baustein avec ses deux thèmes et :focus-visible
**pourquoi**: Remplace l'épinglage par numéro de ligne (p0 l.997 lit styles.js en entier et marche dessus avec postcss : l'outillage existe déjà). Un cliquet ne casse pas quand une ligne bouge, et donne au propriétaire une courbe par train. C'est la seule façon de rendre « cohérence absolue » vérifiable.

### [8]
**idee**: @container plutôt que @media dans les Bausteine (avec @supports et repli @media), 3 seuils de coque 620/1020/1280
**pourquoi**: 467 @media dans styles.js ; 2 @container déjà présents (le terrain est prêt). Une Kennzahl dans un Seitenblatt 480 px ou une carte 1/3 doit se régler sur sa colonne. Repli indispensable pour les tablettes de chantier (tablet.js existe).

### [9]
**idee**: Musterbuch photographié par Playwright (deux thèmes × deux largeurs, seuil 0,2 %) comme fixture de validation du propriétaire
**pourquoi**: Le propriétaire valide un Baustein une fois ; Playwright a servi ce matin pour les planches. MAIS à livrer comme NOUVEL écran « Musterbuch » (entrée ajoutée, aucune retirée), pas en détournant « Showroom » — voir a_rejeter.

## a_rejeter

### [1]
**idee**: P19 · « le showroom (D17) devient le catalogue vivant des Bausteine »
**pourquoi**: Erreur de lecture du dépôt : « Showroom » (NAVG l.3500, groupe TEAM, icône I.chat ; App.jsx l.1173/2209/6136 `showroom` = fil d'échange commun de la Disposition, écrit par spiegelSchreiben("state:showroom")) est une fonctionnalité métier, pas un catalogue de composants. Le détourner retire un écran au sens du groupe sacré n°60. Le Musterbuch est une entrée NOUVELLE (src/modules/musterbuch/), le Showroom reste.

### [2]
**idee**: P12 · « −1,4 Mo dans le bundle JS » et legacy.css GÉNÉRÉ au build servi par <link> comme gain de performance
**pourquoi**: Vérifié dans scripts/lib/chunk-plan.mjs : depuis le 30.10 (K4-GPT-PERF-BUNDLE) styles.js (+ tablet.js) est déjà le chunk `stil` à hash propre, mis en cache par le SW ; le gain HTTP annoncé existe déjà. Le vrai gain (pas d'évaluation JS de 1,49 Mo au boot MA 14 s) est réel mais modeste et coûte : cssKommentarePlugin (vite.config.js) et 104 bancs citant styles.js à réconcilier, un script de build de plus, un <link> hors du SW. À reporter APRÈS L5, et seulement l'enveloppe `@layer legacy { }` (qui, elle, est nécessaire à la cascade) — on peut l'obtenir en enveloppant la chaîne existante dans useAppStil.js (l.14 `import { css as APP_CSS }`) sans changer le pipeline.

### [3]
**idee**: P10 · codemod EMOJI_ZU_SYMBOL sur 3 335 occurrences, et « les 12 Zentralen sont définies par un emoji »
**pourquoi**: zentralen.js porte déjà `ic` (emoji) ET `linie` (nom LinienIcon : fuel, truck, bett, plan…) — la barre au trait lit `linie` ; le constat est à moitié faux. Un codemod global sur 2 748 emoji dans 48 modules croise tous les lots Zentrale (fichiers non disjoints) et risque les textes métier (chat, Schwarzes Brett, Hinweise rédigés). À garder uniquement comme règle par lot : chaque Zentrale migrée remplace ses propres empty-ic/ic:/titres, et le cliquet d26 compte. Pas de lot « Symbol » transversal.

### [4]
**idee**: P15 · Werkzeugleiste : au-delà de 3 ghost, tout passe dans « Mehr ⋯ »
**pourquoi**: Conflit frontal avec le 07.10 : « menus ultra détaillés, pas contractés en un petit menu ». Sur d-plan, « Plan als PDF » et « Excel (Baukasten) » sont des gestes quotidiens de l'Einsatzleiter. Au bureau 1440 il y a la place pour 5 ghost sur une ligne de 48 px ; le repli « Mehr » n'est légitime qu'au téléphone, et là encore le propriétaire doit le voir sur maquette avant. Garder la barre collante et la hauteur unique, rejeter le seuil de 3.

### [5]
**idee**: P13 · séquence L0…L19 = 20 lots en file, et « Bausteine partagés » sans plan de chunk
**pourquoi**: Chaque Baustein partagé par ≥ 2 chunks tombe mécaniquement dans `geteilt` (déjà 1,2 Mo) ou `geteilt-spaet` selon chunk-plan.mjs ; sans un groupe `bausteine` déclaré dans scripts/lib/chunk-plan.mjs (L0 doit le toucher, l'esquisse l'oublie), le boot MA s'alourdit — l'inverse de ce que le propriétaire a payé le 30.10. Et 14 lots Zentrale en série = 14 trains : irréaliste ; viser 3 vagues de 4-5 Zentralen parallèles (fichiers disjoints par src/modules/<zentrale>/), avec la Disposition (plan) et le Mitarbeiter en premier, pas en L6/L18.

### [6]
**idee**: Chiffres non vérifiés présentés comme mesurés : « 153 !important », « p0 l.122-131 épingle des lignes de styles.js », « bancs qui lisent styles.js = p0, k1843, u5 »
**pourquoi**: Mesuré : 126 !important ; p0 l.120-131 vérifie une longueur et un bloc par ancres, pas des numéros de ligne ; 104 fichiers de bancs citent styles.js et 16 le lisent par readFileSync. Les ordres de grandeur sont bons, mais un banc à cliquet doit démarrer sur des compteurs justes — le lot L0 commence par les remesurer.

## angles_morts
- Rien sur le « chaleureux », l'« addictif au bon sens », l'accueil « trop morose » (01.11) : l'esquisse aligne, elle n'enchante pas. Le propriétaire a rejeté Geist « ça ne vaut pas la peine » et kopfPremium « éclatant » : entre les deux il attend un changement SPECTACULAIRE visible ; une Lage identique mais alignée au pixel risque le même verdict. Il manque une proposition sur la Lage/Heute (lumière, rythme, salutation, « Jetzt erledigen ») qui serve de vitrine du système.
- Barre basse téléphone : le propriétaire l'a dite « moche et surchargée » ; l'esquisse la reconduit (4 + Mehr, mêmes Marke rouges en coin, cf. M05 : trois pastilles rouges + un bouton J à 18). Aucune règle sur le nombre de compteurs rouges visibles en même temps.
- Performance Mitarbeiter (boot 14 s à froid mesuré) : aucun chiffre cible, aucun groupe de chunk pour src/bausteine/, aucune mesure du coût d'évaluation JS de styles.js remplacé. P12 parle de « poids affiché dans le banc » sans seuil qui fasse échouer le train.
- Showroom pris pour un catalogue de composants (c'est un fil d'échange métier) : révèle que l'esquisse a lu les classes CSS, pas les écrans. Le Musterbuch doit être une entrée nouvelle.
- Les recettes LAUF 4 et les szenario.27b-*.test.js cliquent sur des data-anker existants (3 092 dans les modules, 216 dans App.jsx) : la nouvelle Schale doit reproduire les ancres de la coque actuelle (lage.tor, konto.schirm, zentrale-glied…) à l'identique, pas en inventer (kopf-glied-<view>) — sinon les bancs Q « sur les deux coques » rougissent dès L4.
- Le Kopf contracté sur scroll ajoute un IntersectionObserver/scroll-listener par écran et un saut de hauteur 148→56 px (layout shift) ; rien sur scroll-padding-top pour les ancres de section ni sur le comportement avec le sélecteur de période KW de la Kopfleiste (d-ln, d-material : il est DANS la barre du haut, pas dans le Kopf).
- Seitenblatt ?blatt=<id> (P9) touche le routeur N1 (adresses URL, favoris N4, « Link kopieren ») : qui possède l'URL quand un Seitenblatt est ouvert sur un écran déjà paramétré (plan?kw=45&blatt=…) ? Non traité, et c'est App.jsx qui parse l'URL aujourd'hui.
- Thème « Standard = système » via prefers-color-scheme : 0 occurrence aujourd'hui ; si « Standard » est déjà résolu en JS (pied de barre latérale), doubler par une media query crée deux sources de vérité — à vérifier avant L0.
- Impression/PDF (Drucken, Plan als PDF, LN, Lohn DATEV) : 471 @media incluent des @media print ; ni P6 ni P12 ne disent comment les Bausteine s'impriment (Tafel à hauteur fixe + défilement interne = tableau tronqué à l'impression si non géré).
- Droits : chaque tuile du Kopf lit DISPO_ALLOW ; les Bausteine Werkzeugleiste/Seitenblatt rendent des actions — rien ne dit que le Baustein ne doit JAMAIS décider d'un droit (règle à inscrire au banc : aucun import de roles.js dans src/bausteine/).
**verdict**: C'est l'esquisse la plus solide sur le plan de l'ingénierie : diagnostic largement vérifié dans le dépôt (7 Kpi, 7 Sec, 468 hex, 977 règles sombres, 0 @layer), strangler fig conforme à PLAN-V2 §4.1 avec un seul point d'insertion réel dans App.jsx (l.5219) et un drapeau par appareil qui rend le retour arrière trivial. Ses idées à greffer sans discussion sont la coque hors App.jsx, le Kopf qui se contracte, les jetons --buehne*/graisses/mouvement, Kennzahl/Leer/Knopf/Tafel et surtout le banc à cliquet sur la feuille construite, qui remplace les épingles de lignes. Elle se trompe sur trois faits (Showroom est un écran métier, styles.js est déjà un chunk à part, les Zentralen portent déjà `linie`) et sous-estime deux coûts (104 bancs citant styles.js, chunk-plan.mjs à étendre pour que les Bausteine ne gonflent pas le boot MA) ; la séquence de 20 lots doit devenir 3 vagues parallèles avec Disposition et Mitarbeiter en tête. Son angle mort principal est le propriétaire lui-même : « rien de visible ne change de langage » est un argument d'ingénieur, pas la réponse à « changement spectaculaire, chaleureux, qu'on ait envie d'y rester » — sans une Lage et un Heute qui montrent le gain, Wilfrid dira de nouveau « ça ne vaut pas la peine ». À retenir donc comme SOCLE du concept final (jetons, Bausteine, cascade, banc, migration), à marier avec une esquisse d'expérience qui porte l'émotion, et avec P15 ramené au téléphone seulement.