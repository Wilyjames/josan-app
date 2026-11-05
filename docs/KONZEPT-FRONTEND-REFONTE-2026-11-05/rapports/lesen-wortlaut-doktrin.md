**dimension**: Doctrine et ordres du propriétaire (Wilfrid / Inhaber) touchant le FRONT : visuel, navigation, mobile, modules, app Mitarbeiter, performance
**resume**: FAIT MESURÉ : le registre docs/ANFORDERUNGEN-WORTLAUT.md (9 639 lignes) porte 549 clauses numérotées [→ (n)] et 649 lignes « citation » ; la dernière clause est la 557 (01.11.2026) ; tout ce que le propriétaire a dit du 02 au 05.11 ne vit QUE dans les commentaires de source (278 citations « Inhaber/Wilfrid « … » » uniques dans src), les en-têtes de bancs (r3638-startseite-warm, wortlaut-556, hotfix-0211-*) et docs/deploy-uebergabe/*. Le vocabulaire du propriétaire est constant depuis le 17.07.2026 (« le site doit etre aussi professionel et aussi beau comme un site tres moderne ») : premium (48 occurrences), raffiné (31), chic, haut de gamme, « divinement beau », « addictive » (03.11) ; ses rejets sont tout aussi constants : moche/laid/grossier/touffu (28 occurrences), « trop serré », « figé », « monotone », « morose », « plat », « affreux ». Il AIME ce qui existe déjà et qu'il a validé : la nuit navy + or + ivoire (« la selection doit etre dans le meme theme de la nav..bleu nuit or », 12.09 ; « Nachtblau/Gold/Elfenbein », 01.11), l'effet cockpit incurvé (489 : « super genau muss es sein et ca ne doit plus changer », banc wortlaut-489), la grille Wochenplan raffinée (426 : « j aime bcp le wochen plan c est top c est chic »), les émojis du Wochenplan (422), la respiration du menu (476 « c est bien comme ca laisse »), l'écran Mitarbeiter aéré (495 « C est top »), les couleurs d'état « vert, jaune, or, rouge » et les « jours en noir » (01.11), la carte héros rouge (« où est le rouge »), le 26.10 (« c'était très beau »). Il REJETTE : la liste native Android (459 « C trop moche ca »), les panneaux sans borne (437/442/457), le Josan denkt mit en tête de page (556 « Jamais »), l'accueil mur de tâches (557 « trop morose »), les tableaux de bord « déconnectés de la réalité avec des chiffres qui ne veulent rien dire dans le concret » (03.11), le pied de barre « affreux » (03.11), les semaines en colonnes (« en vertical c'était mieux », 01.11), les « cadres dans des cadres », les pastilles en aplat et le rouge qui crie (412/421/423), et le 05.11 les deux couches maximalistes kopfPremium (« éclatant ») et wochenplanPremium, débranchées « non retenues par le propriétaire » (60171c93). Ses invariants : menus sacrés (n°60 : aucune entrée retirée/renommée, nés de « restaure les menu d avant » du 05.08), droits intouchables (« tu n'as pas le droit de modifier un accès », « ne change aucun droit d'accès », admin seul), allemand (« Allemand d'office »), Inter unique (118), taille fixe + scroll (187 du 22.07 → 457), « un refus exige son motif » (09.08), jamais de zéro inventé (DESIGN-PREMIUM §8.9), cibles 44 px, rien de religieux visible (446), staging = production (428/429), captures avant/après montrées AVANT la pose (418/443), et « quand il dit qu'une chose était belle, on y revient à l'identique » (205). Trois tensions documentées à trancher pour une refonte : émojis aimés (422) contre « tout est grossier » → icônes au trait (03.11) ; taille fixe + défilement intérieur (457/469) contre « la page doit défiler directement » / « UN seul défilement » (03-04.11) ; onglet de départ du Mitarbeiter plan (30.10) → heute (02.11) → plan (03.11, état actuel, bancs réalignés). Le concept de navigation (417 : 1A…8A) et la charte des vingt principes (453) sont acceptés mot pour mot et restent le cadre ; les Zentralen du 03.11 (« tout ce qui est sur la barre de navigation doit être soit inclus dans une Zentrale soit être une Zentrale lui-même ») sont le dernier ordre de structure. HYPOTHÈSE : la proposition rejetée (police Geist, gris froid) n'a laissé aucune trace dans le dépôt (0 occurrence de « Geist » comme police dans docs/ et src/ ; la branche origin/claude/refonte-frontend-2026 ne porte que breiteFein.js) — elle vit dans la conversation, pas dans le code.

## inventaire

### [1]
**element**: Registre des ordres (document d'autorité)
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:1-9639 (dernière clause 557 à la ligne 9637)
**fait**: 549 clauses numérotées, 649 citations ; les ordres du 02-05.11 n'y sont pas encore inscrits

### [2]
**element**: Charte des vingt principes (453) + règle 457 taille fixe/scroll
**ou**: docs/KONZEPT-ERLEBNIS-453.md:9-33 (tableau), :34-52 (audit écran par écran), :53-60 (lots restants)
**fait**: chaque principe traduit en règle mesurable (jetons --t-*, --fw-text 600/--fw-stark 800, 900 réservé aux chiffres, --tap 44, max-height:min(52vh,460px) + sticky)

### [3]
**element**: Charte du menu de gauche
**ou**: docs/KONZEPT-ERLEBNIS-453-MENUE.md:1-76
**fait**: 193 règles/125 sélecteurs du menu dans styles.js, 27 écritures en trop ; largeur suit la police (SEITE_SKALA 280/236/320) ; respiration 4 px intra-groupe / 12 px inter-groupe acceptée (476)

### [4]
**element**: Concept navigation, réponses 1A-8A
**ou**: docs/KONZEPT-NAVIGATION-2026-10-07.md:110-166
**fait**: adresse dans le chemin, écran + chose ouverte, loupe = palette Ctrl+K, favoris sur l'appareil, groupe Favoriten en tête du menu, fil d'Ariane toujours visible, raccourcis courts, barre du bas inchangée

### [5]
**element**: Langage de design (principes, interdits)
**ou**: docs/DESIGN-PREMIUM.md:28-36 (§1), :214-219 (navigation : mobbar 4+Mehr, n°60), :237-249 (téléphone), :258-270 (§8 neuf interdits, plafonds 1 742 couleurs en dur / 99 !important / 178 dégradés)
**fait**: six principes : calme, dense sans être serré, hiérarchie d'un coup, fait avant ornement, le refus s'explique, le téléphone n'est pas une réduction

### [6]
**element**: Concept « haut de gamme » novembre (Dispo)
**ou**: docs/DESIGN-KONZEPT-HAUT-2026-11.md:1-60 ; couche src/styles/hautDeGamme.js (préfixe .shell)
**fait**: neuf Grundsätze (Ruhe, une action par écran, typo 400/600/650/700, chiffres héros, récompense, rythme du jour, micro-interactions sans transform, navy+or, identité spirituelle discrète) ; « Vers des Tages » écrit mais NON branché (décision coordination 03.11)

### [7]
**element**: Concept professionnalisation §4A/4B/4C
**ou**: docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md:209-272
**fait**: 62 entrées/15 groupes ; sept règles de menu (compteurs, repli mémorisé, ordre par usage, adresse par écran, barre mobile 4+Mehr, libellés allemands, recherche globale) ; charte 4B en dix points ; 4C = clause 228

### [8]
**element**: Concept Wochenplan en lignes §0/§11
**ou**: docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md:5-16, :170-183
**fait**: Wortlaut 374/375 : une Baustelle = une ligne, trois Spuren dans la ligne, duplication 100 %, rouge foncé pour l'incomplet, le vide ne vaut jamais réponse

### [9]
**element**: Concept tutoriel intégré §0
**ou**: docs/KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md:5-16 ; couche src/styles/tutorialSeite.js:1-30
**fait**: 12.10 : pages supprimées, tutoriel interactif par écran, animé, « moderne » ; 05.11 phase 2 : amorce icône 44 px dans la barre, remplace le 🎓

### [10]
**element**: Inspection responsive du 07.09
**ou**: docs/RESPONSIVE-INSPECTION-2026-09-07.md:1-79
**fait**: 61 entrées à 390 et 1440 px, champs de date à 44 px, tableau Stammdaten défile dans le tableau

### [11]
**element**: Jetons de la maison (palette Atelier, Inter, échelle)
**ou**: src/styles/tokens.js:1-60 ; bloc P0 src/styles.js:9311-9842 (== ANKER-P0-SPRACHE ==)
**fait**: navy shell #0C1826/#13233A/#1B324E, or prim #B0893C, ivoire paper #FAF8F4, FONT_STACK Inter, FS_SKALA 9-30 px, SEITE_SKALA 280/236/320

### [12]
**element**: Chaîne des couches de style
**ou**: src/styles/qualitaet.js (ligne finale : + WOCHENPLAN_CSS + … + BREITE_FEIN_CSS) ; src/styles/breiteFein.js:43-46
**fait**: 31 fichiers src/styles/*.js, 21 importés dans qualitaet.js, concaténés APRÈS styles.js (la dernière gagne) ; KOPF_PREMIUM_CSS et WOCHENPLAN_PREMIUM_CSS débranchés le 05.11 (« le propriétaire ne l'a pas retenu »)

### [13]
**element**: Bloc cockpit incurvé (489), FIGÉ
**ou**: src/styles.js (bloc « WORTLAUT 489 » en fin de feuille) ; banc src/__tests__/wortlaut-489-der-cockpit.test.js
**fait**: jetons --kurve-*, couche fixe z-index 40, paliers 1021/1900/2400 px ; « toute retouche future passe par un nouveau Wortlaut »

### [14]
**element**: Josan denkt mit en fin de page (556)
**ou**: src/legacy/App.jsx:5634, :6140, :19936 ; src/lib/planung/dispoReihenfolge.js (JOSAN_IN_DER_REIHE=false) ; banc src/__tests__/wortlaut-556-josan-nie-oben.test.jsx
**fait**: bande repliée en une ligne à la FIN de chaque écran, bouton J gardé

### [15]
**element**: Accueil chaleureux (557) et réel (03.11)
**ou**: src/styles/startseite.js:117 (hotfix 02.11 « plus imposant »), src/styles/startseiteFein.js:1-14, src/styles/startseiteReal.js:1-26, src/lib/smart/startTag.js:1-12 ; banc src/__tests__/r3638-startseite-warm.test.jsx:1-17
**fait**: salutation + tuiles + trois tâches + Kompass replié ; puis « plus raffiné, plus soft » ; puis faits du jour au lieu de compteurs de file

### [16]
**element**: Plan du Mitarbeiter (hotfixes 01.11, DESIGN PLAN 03.11)
**ou**: src/styles/ma-start.js:447-500 ; src/styles/maPlanFein.js:1-28 ; src/modules/ma/maWocheKalender.jsx:1-15 ; src/modules/ma/maPlanSchirm.jsx:74 ; src/styles/maWoche.js:64-72
**fait**: 10 commits hotfix le 01.11 entre 06:02 et 11:57 (origin/main a128bd9d…971380f7) ; carte héros rouge, kacheln comme au 26.10, Woche quer tentée puis retirée ; 03.11 : grille deux zones ≥1100 px, icônes au trait, trois réponses égales

### [17]
**element**: Onglet de départ du Mitarbeiter
**ou**: src/lib/maStartPlan.js:39 (MA_START_REITER = "plan", 03.11) ; src/ma/maSchale.js:11 ; src/__tests__/hotfix-0211-empfang-fuer-alle.test.js:56-60 ; docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-02.md:5-8 ; origin/main 6abec61c→91f36a26 (revert onglet Start)
**fait**: 30.10 plan → 02.11 heute (hotfix) → 03.11 plan ; bancs réalignés sur « plan » ; l'onglet « Start » de 6abec61c reverté le 02.11 sur main

### [18]
**element**: Zentralen (regroupement des modules)
**ou**: src/modules/gemeinsam/zentralen.js:1-20, :22-27, :61, :136, :140-141, :241, :250 ; src/modules/gemeinsam/ZentraleBand.jsx:1-9 ; src/modules/gemeinsam/LinienIcon.jsx:1-8 ; src/styles/menueZentralen.js:1-23 ; src/styles/zentraleV2.js:1-26
**fait**: AUCUN écran retiré/renommé (n°60), les entrées restent dans le DOM, la bande montre les modules en cartes ; scène bleu nuit + or (--navy, --nacht-*) identique dans les deux thèmes

### [19]
**element**: Thème sombre relu écran par écran
**ou**: src/styles/dunkel.js:1-10 (67 écrans Geschäftsführung mesurés)
**fait**: UNIQUEMENT sous [data-theme=dark], UNIQUEMENT des jetons

### [20]
**element**: Défilement : couches 03-04.11
**ou**: src/styles/scrollFein.js:88-96 (Josan-Assistent : la page défile) ; src/styles/breiteFein.js:1-40 (Wochenbilanz bornes min(70vh,720px), QM pleine largeur, BREITE_SCHIRME) ; src/styles/baustellenChat.js:1-14 (UN seul défilement) ; src/styles/cssSweep0411.js:1-20
**fait**: doctrine 442/457 (borne + en-tête fixe) appliquée au Wochenbilanz ; mais Assistent, Baustellen-Chat et QM-Übersicht sortent de leur lucarne pour laisser défiler la page

### [21]
**element**: Pied du tiroir (205 trois lignes, 03.11 affreux)
**ou**: src/legacy/App.jsx:5480-5492 ; src/styles.js:4298-4310 ; src/styles/menueZentralen.js:17-23
**fait**: trois lignes : réglages (thème·taille·clé) / police / Profil wechseln | Abmelden ; « Lokal » et « Aa » retirés sur ordre

### [22]
**element**: Barre du bas du Mitarbeiter
**ou**: src/legacy/App.jsx (sept onglets Heute·Plan·Stunden·Chat·Material·Anträge·Profil) ; register 8238 (447), 8880 (494), 8965 (495 « C est top »)
**fait**: sept onglets gardés, aérés ; DESIGN-PREMIUM §5 prévoit .mobbar 4+Mehr côté Dispo

### [23]
**element**: Police et taille réglables (202)
**ou**: register 4574 ; src/styles.js:60-75 (SEITE_SKALA) ; register 8155 (441)
**fait**: neuf crans 80-200 %, six polices ; largeur de colonne du menu suit la police ; au cran 100 « UNTERKUNFT & FAHRTEN » encore coupé, décision laissée à Wilfrid

### [24]
**element**: Listes de choix de la maison (459, 512)
**ou**: register 8439-8450, 9110-9120 ; composant JosanWahl
**fait**: aucune liste native ; la feuille mesure sa largeur sur son contenu

### [25]
**element**: Doctrine « un refus exige son motif » (09.08)
**ou**: src/lib/befehle.metier.js:240, src/modules/einsatzsteuerung/logic.js:431, src/legacy/App.jsx:11566, +40 autres
**fait**: citée dans ≥ 45 fichiers ; DESIGN-PREMIUM §1.5 : title sur tout contrôle désactivé

### [26]
**element**: Débranchements du 05.11
**ou**: commit 60171c93 (src/styles/breiteFein.js, 3 lignes) ; src/styles/kopfPremium.js:1-30 ; src/styles/wochenplanPremium.js:1-30
**fait**: les fichiers restent, non importés ; kopfPremium répondait à « trop plat, poussez au maximum » ; wochenplanPremium levait la hauteur fixe 469 en Detail/Normal

### [27]
**element**: Handover deploy 01-02.11
**ou**: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md:24-34 ; DEPLOY-UEBERGABE-2026-11-02.md:5-8
**fait**: Wortlaut relayés : « où est le rouge », « enlève les frei », « l'aperçu de la semaine c'est sur les cartes où on doit bestätigen » ; 02.11 « ouvrir l app sur l acceuil..deploie ca en hotfix »

## mesures

### [1]
**quoi**: Clauses numérotées du registre
**valeur**: 549 (numéro max 557)
**commande**: grep -cE '^\[→ \([0-9]+' docs/ANFORDERUNGEN-WORTLAUT.md ; grep -oE '^\[→ \([0-9]+' … | sort -n | tail -1

### [2]
**quoi**: Lignes de citation mot pour mot du registre
**valeur**: 649
**commande**: grep -cE '^« ' docs/ANFORDERUNGEN-WORTLAUT.md

### [3]
**quoi**: Taille du registre
**valeur**: 9 639 lignes
**commande**: wc -l docs/ANFORDERUNGEN-WORTLAUT.md

### [4]
**quoi**: Citations « Inhaber|Wilfrid « … » » uniques dans la source
**valeur**: 278
**commande**: grep -rhoE '(Inhaber|Wilfrid)[^\n]{0,60}« [^»]{10,400} »' src --include=*.js --include=*.jsx | sort -u | wc -l

### [5]
**quoi**: Références Wortlaut/clause 440-599 dans src hors tests
**valeur**: 473 lignes
**commande**: grep -rn 'Wortlaut 4[4-9][0-9]\|Wortlaut 5[0-9][0-9]\|clause 4[4-9][0-9]\|clause 5[0-9][0-9]' src --include=*.js --include=*.jsx | grep -v __tests__ | wc -l

### [6]
**quoi**: Occurrences « premium » / « raffin|rafin » dans le registre
**valeur**: 48 / 31
**commande**: grep -ci 'premium' … ; grep -ciE 'raffin|rafin' …

### [7]
**quoi**: Occurrences moche|laid|grossier|touffu dans le registre
**valeur**: 28
**commande**: grep -ciE 'moche|laid|grossier|touffu' docs/ANFORDERUNGEN-WORTLAUT.md

### [8]
**quoi**: Occurrences responsive|mobile|téléphone / scroll|défil
**valeur**: 52 / 18
**commande**: grep -ciE 'responsive|mobile|t[eé]l[eé]phone' … ; grep -ciE 'scroll|schroll|d[eé]fil' …

### [9]
**quoi**: Blocs « WORTLAUT n » dans styles.js
**valeur**: 51
**commande**: grep -c 'WORTLAUT [0-9]' src/styles.js

### [10]
**quoi**: Couches src/styles/*.js / importées par qualitaet.js
**valeur**: 31 / 21 (+2 débranchées : kopfPremium, wochenplanPremium)
**commande**: ls src/styles/*.js | wc -l ; grep -oE 'import \{ [A-Z_]+ \} from' src/styles/qualitaet.js | wc -l

### [11]
**quoi**: Bancs wortlaut-4xx/5xx dans src/__tests__
**valeur**: 17
**commande**: ls src/__tests__ | grep -cE 'wortlaut-(4[4-9][0-9]|5[0-9][0-9])'

### [12]
**quoi**: Hotfixes ma-plan du 01.11 sur origin/main
**valeur**: 10 commits entre 06:02 et 11:57 (a128bd9d → 971380f7)
**commande**: git log --date=short --format='%h %ad %s' -60 origin/main | grep 'hotfix(ma-plan)'

### [13]
**quoi**: Reverts de l'onglet Start du 02.11
**valeur**: 2 (2d50a03e, 91f36a26 : -38 et -114 lignes)
**commande**: git show --stat 2d50a03e 91f36a26

### [14]
**quoi**: Débranchement kopfPremium/wochenplanPremium
**valeur**: commit 60171c93 05.11 05:20, 1 fichier, 3 lignes
**commande**: git show --stat 60171c93

### [15]
**quoi**: Trace de la proposition rejetée (police Geist / gris froid)
**valeur**: 0 occurrence dans docs/*.md et src/styles/*.js (le seul « Geist » est « Geistliche Identität » de DESIGN-KONZEPT-HAUT)
**commande**: grep -rn -iE 'geist|gris froid' docs/*.md src/styles/*.js

### [16]
**quoi**: Taille styles.js / App.jsx
**valeur**: 21 440 / 22 520 lignes
**commande**: wc -l src/styles.js src/legacy/App.jsx

### [17]
**quoi**: Plafonds DESIGN-PREMIUM §8 (couleurs en dur / !important / dégradés)
**valeur**: 1 742 (puis 1 760 et 1 765 selon le lot) / 99 / 178 (183 mesurés)
**commande**: lecture docs/DESIGN-PREMIUM.md:258-270 et :309-313

### [18]
**quoi**: Menu : règles et écritures en trop (08.10)
**valeur**: 193 règles, 125 sélecteurs, 27 écritures hors requête en trop
**commande**: lecture docs/KONZEPT-ERLEBNIS-453-MENUE.md §3 bis

## problemes

### [1]
**titre**: Les ordres du 02 au 05.11 ne sont pas dans le registre
**detail**: FAIT : la clause max est 557 (01.11). Les ordres de structure les plus lourds pour une refonte (Zentralen 03.11, « addictive … toucher le subconscient », « tout est grossier et mal aligné », « ça c'est affreux », dark mode « très très bien fait », « hyper méga mieux designé » 04.11, « trop plat » 05.11) vivent seulement dans des commentaires de source et des en-têtes de bancs. Un concept qui ne les cite pas rate le dernier état de la volonté du propriétaire.
**gravite**: haute
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9637 (fin) ; src/modules/gemeinsam/zentralen.js:1-20 ; src/styles/maPlanFein.js:4-6 ; src/styles/menueZentralen.js:17 ; src/styles/dunkel.js:3 ; src/styles/kopfPremium.js:4

### [2]
**titre**: Tension émojis aimés (422) contre icônes au trait (03.11)
**detail**: 07.10 : « non les emojis sont bien j aime » (🧰 🚗 ⚠ du Wochenplan, banc). 03.11 : « tout est grossier » → Strich-Icons statt Emoji sur la Schichtkarte MA, LinienIcon dans les Zentralen (« ni numéro ni emoji »), 04.11 chat « plus d'emoji ». Le registre tient 422 comme règle ; le code de novembre la contredit hors Wochenplan. Une refonte doit écrire où l'émoji reste (Wochenplan, 552 ⭐🚗) et où il part.
**gravite**: moyenne
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8012-8016 (422) ; src/modules/ma/maPlanSchirm.jsx:74 ; src/modules/gemeinsam/LinienIcon.jsx:4-7 ; src/modules/chat/components/DispoChatFaeden.jsx:247

### [3]
**titre**: Tension taille fixe + défilement intérieur (187/437/442/457/462/469) contre « la page doit défiler directement »
**detail**: Du 22.07 au 08.10 : toute liste dépendante des données a une borne, un en-tête fixe, un défilement intérieur (principe 20 de la charte). 03-04.11 : Josan-Assistent (« oui la page doit défiler directement »), Baustellen-Chat (« UN seul défilement »), QM-Übersicht (grille en hauteur naturelle) et wochenplanPremium (lève 469 pour Detail/Normal, débranché) sortent de la lucarne. Le propriétaire refuse en fait la « barre de défilement dans la barre de défilement », pas la borne. Il manque une doctrine écrite : un seul défilement par écran ; borne seulement quand l'en-tête doit rester.
**gravite**: haute
**ou**: docs/KONZEPT-ERLEBNIS-453.md:30 (principe 20) ; src/styles/scrollFein.js:88-96 ; src/styles/baustellenChat.js:6-8 ; src/styles/breiteFein.js:1-28 ; src/styles/wochenplanPremium.js:8-10

### [4]
**titre**: Oscillation de l'onglet de départ du Mitarbeiter en 4 jours
**detail**: 30.10 « le premier écran est le Plan, KW actuelle » (k3-ma-start-plan) → 02.11 « ouvrir l app sur l acceuil..hotfix » (heute) → 02.11 revert de l'onglet Start sur main → 03.11 « il doit directement tomber sur son planning » (plan). État actuel : MA_START_REITER = "plan", bancs réalignés. Le propriétaire veut en réalité les deux : tomber sur le plan de la semaine ET être accueilli (salutation, prochaine action). Une refonte doit fusionner, pas choisir.
**gravite**: moyenne
**ou**: src/lib/maStartPlan.js:39 ; src/ma/maSchale.js:11 ; src/__tests__/hotfix-0211-empfang-fuer-alle.test.js:56-60 ; docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-02.md:5-8 ; origin/main 91f36a26

### [5]
**titre**: Le seuil du « trop » : les couches maximalistes du 05.11 ont été rejetées
**detail**: kopfPremium (« éclatant » : arête d'or, halo, trois anneaux, gemme de verre) et wochenplanPremium ont été débranchés le 05.11 à 05:20, « non retenus par le propriétaire ». Même quand il dit « poussez au maximum », il refuse l'ornement : le juge est la capture, et DESIGN-PREMIUM §1 (« pas de dégradé décoratif, pas d'ombre lourde, pas de couleur qui crie ») reste la limite haute. HYPOTHÈSE : le motif exact du refus n'est pas écrit ; seul le commit le dit.
**gravite**: haute
**ou**: commit 60171c93 ; src/styles/breiteFein.js:43-46 ; src/styles/kopfPremium.js:1-30

### [6]
**titre**: Dix hotfixes visuels en six heures sur le plan MA (01.11) : un dessin à l'aveugle
**detail**: a128bd9d → 971380f7 : rouge, couleurs, billet nachtblau, « wie am 26.10 », Woche quer, Wochenleiste retirée, « en vertical c'était mieux ». Chaque essai posé en production puis défait. C'est la leçon de la clause 205 (« pourkoi est tu tetu … remets comme c etait ») : montrer avant de poser, et quand il dit « c'était beau », y revenir à l'identique.
**gravite**: moyenne
**ou**: git log origin/main (hotfix(ma-plan) ×10) ; docs/ANFORDERUNGEN-WORTLAUT.md:4642-4658 (205) ; src/styles/ma-start.js:447-452

### [7]
**titre**: Empilement de « mains » sur les mêmes pièces
**detail**: Les Köpfe de module ont trois couches successives (modulPremium 03.11, zentraleV2 « deuxième main » 03.11, kopfPremium « troisième main » 05.11 débranchée) ; la Startseite en a quatre (startseite, startseiteFein, startseiteReal, + hotfix 02.11) ; le plan MA en a cinq (ma-start r363.6/7/7.2/8, maWoche, maPlanFein). Chaque couche gagne par position, pas par intention. 51 blocs WORTLAUT dans styles.js, 21 couches derrière. Une refonte « non régressive » doit lire la couche qui gagne réellement (scripts/design-haut/regeln.cjs existe pour cela).
**gravite**: moyenne
**ou**: src/styles/qualitaet.js (ligne finale) ; src/styles/zentraleV2.js:1-3 ; src/styles/startseiteReal.js:24-25 ; docs/DESIGN-KONZEPT-HAUT-2026-11.md:57 (recommandation 6)

### [8]
**titre**: Barre du bas du Mitarbeiter : sept onglets acceptés contre 4+Mehr prescrit
**detail**: DESIGN-PREMIUM §5 et 4A.5 prescrivent une barre mobile de quatre entrées plus Mehr ; la barre MA à sept onglets a été aérée et acceptée (« C est top », 495) ; la clause 417-8A dit « barre du bas inchangée ». Réduire à quatre serait une régression de ce qu'il a validé.
**gravite**: basse
**ou**: docs/DESIGN-PREMIUM.md:216 ; docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md:218 ; docs/ANFORDERUNGEN-WORTLAUT.md:8965 (495) ; docs/KONZEPT-NAVIGATION-2026-10-07.md:162

### [9]
**titre**: Décision de dessin laissée à Wilfrid et jamais tranchée : largeur du menu au cran 100 %
**detail**: 441 : « UNTERKUNFT & FAHRTEN » et « Nach Nutzung ordnen » restent coupés aux crans 100/110/125 ; « réparer demande d'élargir la colonne au cran 100, donc de toucher un dessin approuvé, ce qui revient à Wilfrid ». La charte menu §3 le redit.
**gravite**: basse
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8155-8175 (441) ; docs/KONZEPT-ERLEBNIS-453-MENUE.md:§3

### [10]
**titre**: Identité spirituelle : « rien ne doit être visible » contre le « Vers des Tages » écrit
**detail**: 446 : « dans les 4 mais rien ne doit etre visible..c est l application de l entreprise » ; DESIGN-KONZEPT-HAUT §1.9 et §4.1 proposent un vers du jour visible ; non branché par décision de la coordination. Toute refonte qui le poserait sans mot explicite violerait 446.
**gravite**: basse
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8224-8232 (446) ; docs/DESIGN-KONZEPT-HAUT-2026-11.md:17, :49-50

## opportunites

### [1]
**titre**: Inscrire les ordres du 02-05.11 comme clauses 558+ avant de dessiner
**detail**: Reprendre mot pour mot les citations des en-têtes de source (zentralen.js, maPlanFein.js, startseiteReal.js, menueZentralen.js, dunkel.js, dispoTeam.js, baustellenChat.js, cssSweep0411.js, kopfPremium.js) et des handovers deploy dans le registre, avec statut (appliqué / non retenu). Le concept de refonte cite ensuite des numéros, pas des souvenirs.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Doctrine du registre (« c'est CE texte qui fait foi ») ; sert 453, 557, Zentralen 03.11

### [2]
**titre**: Écrire la doctrine du défilement : un seul défilement par écran
**detail**: Formuler la règle qui réconcilie 457/469 et « la page doit défiler directement » : la page défile ; une borne intérieure n'existe que là où l'en-tête doit rester visible pendant qu'on lit la liste (Wochenplan-Kasten, Wochenbilanz, Planungsassistent) ; jamais une lucarne dans une page qui défile ; jamais de bouton sous un voile (04.11). Mesure : scrollHeight/clientHeight par écran.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert 437, 442, 457, 462, 469, « oui la page doit défiler directement » (03.11), « UN seul défilement » (04.11) ; contrarie wochenplanPremium (déjà débranché)

### [3]
**titre**: Doctrine des signes : où l'émoji reste, où l'icône au trait s'impose
**detail**: Wochenplan : 🧰 🚗 ⚠ restent (422), ⭐ Sakra et 🚗 conducteur dans la Schicht MA (552). Partout ailleurs (Zentralen, menus, cartes MA, chat, en-têtes) : famille LinienIcon (grille 24, trait 1,8). Un banc compte les émojis hors des deux zones autorisées.
**cout**: petit
**risque_regression**: faible
**respecte_wortlaut**: Sert 422 et 552 ; sert « tout est grossier … on doit se repérer » (03.11) et « plus d'emoji » (04.11)

### [4]
**titre**: Faire des Zentralen la colonne vertébrale de la navigation, sans toucher au menu
**detail**: Le dernier ordre de structure (03.11 : « tout ce qui est sur la barre de navigation doit être soit inclus dans une Zentrale soit être une Zentrale lui-même ») est déjà posé en données (zentralen.js) : le menu de gauche peut se lire par Zentrale (la première entrée porte le nom, les autres restent dans le DOM avec leurs ancres), la bande ZentraleBand devient le second niveau, le fil d'Ariane (417-6A) le troisième. Les 62 entrées et 15 groupes ne bougent pas.
**cout**: grand
**risque_regression**: moyen
**respecte_wortlaut**: Sert n°60, 407, 417 (1A-8A), « il ne doit plus y avoir trop de menus à cliquer … tu n'as pas le droit de modifier un accès » (03.11) ; contrarie rien si les droits restent ceux du menu

### [5]
**titre**: Finir le concept de navigation accepté (N1-N6) : palette Ctrl+K, favoris, historique, raccourcis
**detail**: 417 a tout accepté : adresse lisible, écran + chose ouverte, loupe étendue, favoris sur l'appareil en tête du menu, fil d'Ariane sous le titre, jeu court de raccourcis, geste retour. LECTURE : adresses /ma/… et .nav-faden existent ; palette/favoris/historique à vérifier lot par lot (non mesuré ici).
**cout**: grand
**risque_regression**: faible
**respecte_wortlaut**: Sert 402, 407, 417, principe 1 et 10 de 453 ; rien ne retire au menu (n°60)

### [6]
**titre**: Fusionner « tomber sur le plan » et « être accueilli » côté Mitarbeiter
**detail**: Un seul écran de départ : calendrier des sept jours + prochaine action (maWocheKalender, 03.11) EN TÊTE du Plan, avec la salutation chaleureuse de 557 ; Heute reste un onglet. Cela clôt l'oscillation plan/heute sans défaire l'un des deux ordres.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert 557, 30.10 K3, 02.11 (« sur l'accueil »), 03.11 (« directement tomber sur son planning … invité à Bestätigen ») ; contrarie 02.11 si l'accueil disparaissait — il ne doit pas

### [7]
**titre**: Mode sombre complet, prouvé par écran
**detail**: 405 (07.10) et 03.11 (« tout doit vraiment être en dark mode, raffiné et premium », « le dark mode doit être parfait ») : dunkel.js a relu 67 écrans d'un profil ; étendre la mesure à tous les profils et remplacer les C.card/C.ink fixes restants par des jetons, sans toucher au clair (« le thème clair ne change pas d'un pixel »).
**cout**: grand
**risque_regression**: faible
**respecte_wortlaut**: Sert 405, 403, 444 ③, 03.11 dark mode ; 4B.10 « le mode sombre est complet, pas partiel »

### [8]
**titre**: L'accueil qui dit le vrai, pour chaque profil
**detail**: Étendre startseiteReal (faits du jour avec leur porte, jamais un compteur de file) à tous les profils, et y porter la « récompense » du concept haut de gamme (§1.5 : progrès visible, « Alles erledigt » calme). C'est la lecture saine d'« addictive » : on revient parce qu'on voit ce qu'on a fait.
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 557, 444 (« accueillante et vivante »), 03.11 (« chiffres qui ne veulent rien dire dans le concret »), DESIGN-KONZEPT-HAUT §1.5-1.6 ; respecte 446 (rien de religieux visible)

### [9]
**titre**: Reconstruire chaque pièce depuis la couche qui gagne, puis fondre les mains
**detail**: Pour Köpfe, Startseite, plan MA : mesurer la règle rendue (scripts/design-haut/regeln.cjs), écrire UNE feuille par pièce aux valeurs rendues, puis retirer les couches mortes — à l'identique au pixel (méthode de la charte menu 2.1, prouvée le 08.10 sur .side). styles.js reste à 21 440 lignes (bancs à la ligne).
**cout**: grand
**risque_regression**: fort
**respecte_wortlaut**: Sert 443, 453 principe 3 et 17 ; contrainte : invariante 21440 et ancres ; contrarie rien si la mesure avant/après est identique

### [10]
**titre**: Densité « dense sans être serré » plutôt que « plus de blanc »
**detail**: Le propriétaire refuse à la fois « trop serré/touffu » (447, 494, 495, 13.10) et « trop espacée pour rien, ça fait grossier » (01.11), « trop d espace aux dates » (sept.). La refonte doit poser une grille 4/8 et des hauteurs de ligne fixes (startseiteReal : 56 px, icônes 40) plutôt que des marges, et le prouver par capture à 375/412/1280/2560.
**cout**: moyen
**risque_regression**: moyen
**respecte_wortlaut**: Sert DESIGN-PREMIUM §1.2, 412, 418, 447, « la carte est trop espacée pour rien » (01.11)

### [11]
**titre**: Performance perçue comme exigence premium
**detail**: Principe 7 (rien ne bloque > 100 ms sans retour, squelettes, listes virtualisées), « surtout ici … c'est très lent » (27.10 Zeiterfassung), écran de chargement « très premium » (22.07), tokens.js séparé pour le splash (26.10 P18). La refonte doit mesurer le démarrage et les listes longues (Wochenplan 40 Mitarbeiter, 187).
**cout**: moyen
**risque_regression**: faible
**respecte_wortlaut**: Sert 453 principe 7, 187, clause du 22.07 (page de chargement premium)

### [12]
**titre**: Trancher avec Wilfrid, sur capture, les deux choix de dessin laissés ouverts
**detail**: ① largeur de la colonne du menu au cran 100 % (441) ; ② barre du bas MA : sept onglets (acceptés) ou 4+Mehr (prescrit). Une question QCM chacune, recommandation écrite, comme pour 417.
**cout**: petit
**risque_regression**: nul
**respecte_wortlaut**: Sert 441, 447, 476, 494/495, 417-8A ; méthode des clauses 375/417/419 (QCM)

## contraintes
- Menus sacrés (n°60, né du 05.08 « restaure les menu d avant…restaure tout ») : aucune entrée retirée, renommée, fusionnée ni raccourcie ; les entrées repliées restent dans le DOM avec leurs ancres (menueZentralen.js, zentralen.js) ; « ses menus doivent etre ultra detaillé pas contracté en 1 petit menu » (registre:78)
- Droits intouchables : « tu n'as pas le droit de modifier un accès » (03.11), « ne change aucun droit d'accès », « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin » (27.10), « QM sieht ALLE Menüs, nur lesend », l'onglet Mitarbeiter/Disposition à la porte (550) et sa « bannière jaune » (« Attention n enleve pas ma banniere jaune »)
- Identité figée : nuit navy + or + ivoire, Inter seule (118, banc design.schrift-einheitlich), palette Atelier tokens.js, « la selection doit etre dans le meme theme de la nav..bleu nuit or » (206) ; la barre latérale reste navy dans les deux thèmes (DESIGN-PREMIUM §12) ; logo couleur d'origine aux trois endroits (décision finale du 22.07)
- Effet cockpit incurvé (489) : « super genau muss es sein et ca ne doit plus changer » — valeur figée, banc wortlaut-489 ; toute retouche exige un nouveau Wortlaut
- Finition du Wochenplan 421-426 = niveau de référence accepté (« j aime bcp le wochen plan c est top c est chic ») ; émojis 🧰 🚗 ⚠ gardés (422) ; une Baustelle = une ligne, Früh/Spät/Nacht dans la ligne (374, 406) ; recherche à côté de la grille (401) ; navigation haut/bas (402) ; colonne Baustelle supprimée (411) ; clic sur un Kasten = le jour seul (404) ; miniatures de même taille (399/469)
- Taille fixe + défilement (187 du 22.07, 437, 442, 457, 462, 469) : « Rien dans l app ne doit etre long a cause des données » — mais plus jamais un bouton sous un voile (04.11) ni une lucarne dans une page qui défile (03-04.11)
- Au téléphone : portrait responsive (474), panneaux de la Dispo AU-DESSUS du plan (338, 344, 502), plan horizontal (348), cibles 44 px (--tap), aucun défilement horizontal, pas de liste native (459), lecture plein écran avant signature (475), barre du bas MA à sept onglets acceptée (495) et « barre du bas inchangée » (417-8A)
- Josan denkt mit JAMAIS en haut (556) : bande repliée en fin de page, bouton J gardé ; Planungsassistent replié par défaut (490)
- Accueil chaleureux (557) : salutation selon l'heure, prénom, date ; Kompass entier gardé replié ; Mitarbeiter démarre sur le PLAN de la KW actuelle (03.11, MA_START_REITER="plan", bancs hotfix-0211 et k3 réalignés) ; « Deine Woche » du 01.11 retirée sur ordre — ne pas la réintroduire comme second plan
- Rien de religieux visible (446 : « dans les 4 mais rien ne doit etre visible..c est l application de l entreprise ») ; la dédicace vit en commentaire de src/main.jsx (551), jamais dans le paquet ; le « Vers des Tages » reste non branché sans mot explicite
- Un refus exige son motif (09.08) ; jamais un zéro inventé, « nicht gemessen » plutôt que 0 (DESIGN-PREMIUM §8.9, charte menu 2.13) ; un texte coupé porte son title ; les noms « ne doivent pas déborder ou avoir d'Umbruch » (18.07)
- Interface en allemand, la clé EST le texte (tt), « Allemand d'office » ; aucun mot nouveau à l'écran sans Wortlaut (444 : « aucun texte ou signe visible nouveau ne se pose sans le mot explicite de Wilfrid ») ; 107/114 titres de section en versales sont des clés tt (changer = Wortlaut)
- Plafonds qui ne montent jamais (DESIGN-PREMIUM §8, bancs p0/p2.phasec-premium, wortlaut-444) : couleurs en dur, 99 !important, 178 dégradés ; jetons seulement dans toute couche neuve ; styles.js reste à 21 440 lignes (bancs à la ligne) ; les couches neuves vont dans src/styles/*.js
- Police et taille réglables (202 : neuf crans 80-200 %, six polices), locales à la session (4674), largeur du menu qui suit la police (441) ; tout doit rester harmonieux au cran 140-200 % (403)
- Staging et production identiques à 100 % (428/429) ; captures avant/après à 375/768/1280 (et 2560×1080 pour l'écran incurvé du bureau), clair et sombre, montrées à Wilfrid AVANT la pose (228, 418, 443, 489) ; « quand il dit qu'une chose était belle, on y revient à l'identique avant de proposer autre chose » (205)
- Tutoriel intégré sur chaque écran (12.10, 05.11 phase 2) : l'amorce dans la barre (44 px) remplace le 🎓 ; pas de page de tutoriel à part ; le point « Tutorial » du menu = aide de l'écran
- Ancres data-anker du registre des écrans (clause 232, P5 : 191 pages, recettes) et sélecteurs lus par les bancs (.wecker-row, .btn-ics, .mcard, .side-*, .mobbar…) doivent survivre : une refonte change le rendu, jamais la règle ni l'ancre (420, 427, 430)

## citations_proprietaire

### [1]
**date**: 16-17.07.2026
**mot_pour_mot**: tu vas redesigner en profondeur l application (front end + backend) tout en faisant ces update suivant
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:10
**statut**: appliqué (fondateur)

### [2]
**date**: 17.07.2026
**mot_pour_mot**: tout les export de l app doivent etre retravailler de facon tres premium..je ne suis pas satisfait de ce rendement
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:12
**statut**: appliqué (gabarit PDF unique)

### [3]
**date**: 17.07.2026
**mot_pour_mot**: le site doit etre aussi professionel et aussi beau comme un site tres moderne et professionelle
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:20
**statut**: en attente permanente (cadre de toute la refonte)

### [4]
**date**: 18.07.2026
**mot_pour_mot**: les noms ne doivent pas déborder ou avoir d'Umbruch
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8168 (rappel dans 441) ; docs/KONZEPT-ERLEBNIS-453-MENUE.md:5
**statut**: appliqué (une ligne + ellipse + title)

### [5]
**date**: ~20-22.07.2026
**mot_pour_mot**: et ses menus doivent etre ultra detaillé pas contracté en 1 petit menu
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:78
**statut**: appliqué (invariant des menus)

### [6]
**date**: ~22.07.2026
**mot_pour_mot**: reafine stp toutes la barre de notification et prüfen que la version mobile est complement ok..fait cela a p8
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:143
**statut**: appliqué en partie, récurrent

### [7]
**date**: ~22.07.2026
**mot_pour_mot**: a la fin tu doit redesigner la bar menu et la barre navigation de tout les profil que ca reste chique et raffinee
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:153
**statut**: appliqué (charte menu 08.10), toujours ouvert

### [8]
**date**: ~22.07.2026
**mot_pour_mot**: les headers , la navigation , doivent etre designer tt doit etre plus beau , plus raffinee
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:165
**statut**: appliqué/récurrent

### [9]
**date**: ~22.07.2026
**mot_pour_mot**: tu doir remplir le logo avec la couleur et retracer les ligne d or stp .. en vue pc comme sur mobile
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:175
**statut**: annulé par la décision finale logo (ligne 185)

### [10]
**date**: ~22.07.2026
**mot_pour_mot**: et tu redesign josan cockpit (dans l app) q uil soit plus beau version desktop
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:177
**statut**: appliqué

### [11]
**date**: ~22.07.2026
**mot_pour_mot**: c est top agrandit un peut le logo..et Josan Cokpit doit etre mieux designer idealement sans umbruch. quand l application souvre la page intermediaire qui dit que lapplication se charge doit etre redesigner tres premium
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:181
**statut**: appliqué (splash navy, tokens.js séparé le 26.10)

### [12]
**date**: ~22.07.2026
**mot_pour_mot**: mets plutot les dessin et les ecritures du logo en blanc..dans la page geladen et la navigation mais la vue telephone n estpas bonne meme baustellepostfach n ai pas bon sur tellephone..adopte tout que la vue telephone soit bonne pour tout l app
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:183
**statut**: logo blanc annulé (185) ; vue téléphone : récurrent

### [13]
**date**: ~22.07.2026
**mot_pour_mot**: non mets les coulers du logo initial..seulement les ligne et les dessin » / « mets plutot ce logo entierement stp » / « sur les 2 navigation et page loading
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:185
**statut**: appliqué (décision finale : logo couleur d'origine aux trois endroits)

### [14]
**date**: ~22.07.2026
**mot_pour_mot**: tout les tableau de l application doivent avoir a partir d un certain moment une taille fixe meme si les donnee grandisse..ainsi on pourra scroller pour tout voir..meme dans la mosaique , le einsatzplannung..bref toute l application..les tableau de donnee ne doivent pas etre unendlich grand immagine on planifie 40 mitarbeiter..ca fait bcp..il doit avoir une taille fixe et on schrolle pour tout voir
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:187
**statut**: appliqué (origine de 437/442/457/469)

### [15]
**date**: 23.07.2026
**mot_pour_mot**: non ca doit etre des menus principaux..pas cacher... » / « tout ca doit etre dans le menu principal..tout le paquet führpark..et meme chez le mitarbeiter il doit pouvoir faire un anfrage...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:207
**statut**: appliqué (dix entrées FUHRPARK)

### [16]
**date**: 23.07.2026
**mot_pour_mot**: bon retravaille la barre de navigation sur la vue mobile..surtout en bas c est moche et surcharge ..depuis que u as ajouter profil wechsel
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:215 (clause 12)
**statut**: appliqué (pied compacté)

### [17]
**date**: 04-05.08.2026
**mot_pour_mot**: restaure les menu d avant..Material /material qr..tu as effacer par exempl les 2 laga ou on ajoutait les materiaux..remets la version comme c etait » puis « Restaure tout..mme les menu lohn d avant...material material Qr..tout les 3 menu lohn d avnt..restaure tout ce que u as changer avant de continur avec les block
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:984-985
**statut**: appliqué — origine de la règle n°60 (menus sacrés)

### [18]
**date**: 06.08.2026
**mot_pour_mot**: et tu dois reformater ltout les menus que ca soit ultra beau et surtout egalemet mobile response..regarde presanz kontrolle plan -realitat par exemple..c es ttres tres moche...donc tu dois rendre tout les menus et fonctions beau et tres propres..tres chic et surtout mobile responsive
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:1201 (clause 93)
**statut**: appliqué en partie, récurrent

### [19]
**date**: 08.08.2026
**mot_pour_mot**: tu dois egalement redesigner tout les modules..juste la police d ecriture tu l uniforme dans tout les modules..il ya bcp de tordu et de disharmonieux
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:1745 (clause 118)
**statut**: appliqué (Inter unique, FONT_STACK, banc design.schrift-einheitlich)

### [20]
**date**: 08.08.2026
**mot_pour_mot**: je t ai egalement demander de changer la police de de chaque module que tu as bearbeitet..comme prüf assistent les ecritures sont collés..les montants egalement
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:2155 (clause 131)
**statut**: appliqué (banc design.klassen-existieren)

### [21]
**date**: 09.08.2026
**mot_pour_mot**: un refus exige son motif
**ou**: src/lib/befehle.metier.js:240 ; src/legacy/App.jsx:11566 ; docs/DESIGN-PREMIUM.md:33 (§1.5)
**statut**: appliqué (doctrine, ≥ 45 fichiers)

### [22]
**date**: ~août 2026
**mot_pour_mot**: nur aktuelle & kommend est en blanc et n est pas visible dans abwesentheit
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:2340 (clause 141)
**statut**: appliqué

### [23]
**date**: 04.09.2026 (17 h)
**mot_pour_mot**: le cadre des Stellungnahmen est petit, on ne voit pas les notes
**ou**: src/styles.js:3533
**statut**: appliqué (exception à la lucarne 60 vh)

### [24]
**date**: 05.09.2026
**mot_pour_mot**: les textes sont moches
**ou**: src/styles.js:3078, :20318
**statut**: appliqué

### [25]
**date**: 06.09.2026 (03 h 35)
**mot_pour_mot**: les textes sont trop grossiers
**ou**: src/styles.js:3074
**statut**: appliqué

### [26]
**date**: 06.09.2026 (02 h 50)
**mot_pour_mot**: a Material › Verlauf il faut arranger les ecritures, et storniert ne se voit pas bien
**ou**: src/styles.js:4053
**statut**: appliqué

### [27]
**date**: septembre 2026 (18 h 15 / 18 h 25 / 18 h 50 / 20 h 25 ; jour non écrit dans le commentaire)
**mot_pour_mot**: redesign, c est grossier » ; « toutes les colonnes ou il y a des dates : trop d espace, trop large, grossier » ; « mal formate, tres moche quand on ouvre un fil archive » ; « toute l app mobile responsive, d urgence
**ou**: src/styles.js:5182, :5200, :5236, :5243
**statut**: appliqué (ronde responsive)

### [28]
**date**: 12.09.2026
**mot_pour_mot**: on doit pouvoir agrandir et bausser la taille a volonter de la police a et changer egalement la police d ecriture. a volonte..
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:4574 (clause 202)
**statut**: appliqué (9 crans 80-200 %, 6 polices, échelle à la racine)

### [29]
**date**: 12.09.2026 (6 h 30 – 8 h)
**mot_pour_mot**: la fenetre des choix du fond doit etre plus premium » · « ou est la pastille qui permet la bascul vers un autre profil? » · « non enleve le lokal » · « ou team modus » · « profil wechsel a cote de anmelden » · « non remet comme c etait il ya un instant » · « c etait beau...ca doit etre juste 3 ligne » · « pas 4 » · « enleve le Aa.. » · « et le josan a cote » · « pourkoi est tu tetu » · « je t ai dit de revenir a ce que tu m a proposer avant qui etait sur 3 ligne » · « super la c est top
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:4642-4658 (clause 205) ; src/legacy/App.jsx:5484-5491 ; src/styles.js:4302-4306
**statut**: appliqué (trois lignes) ; leçon : revenir à l'identique à ce qu'il a trouvé beau

### [30]
**date**: 12.09.2026
**mot_pour_mot**: on ne peut plus choisir les font de police? » · « rend le choix des fond plus visible » · « la selection doit etre dans le meme theme de la nav..bleu nuit or
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:4659 (clause 206)
**statut**: appliqué

### [31]
**date**: 12.09.2026
**mot_pour_mot**: la selection de la taille ou du fond ne doit agir que sur la session locale et pas influencer tout le monde qui se connecte... » · « chacun doit etre libre de selectionner le fond ou l taille pour sa propre session
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:4674
**statut**: appliqué (josan:anzeige par appareil)

### [32]
**date**: 12.09.2026
**mot_pour_mot**: Mein Buch ne doit pas être dans la nav pour les Mitarbeiter, c'est trop serré ; intègre ce module dans Anträge
**ou**: src/legacy/App.jsx:20013-20016
**statut**: appliqué

### [33]
**date**: 29.09.2026
**mot_pour_mot**: ET STP TT CE QUE TU AS AJOUTER EN PHASE A B C ET TT CE QUE TU FERA JUSQUA LA FIN DOIT ETRE MOBILE RESPONSIVE ; BIEN DESIGNER ET BIEN RAFINER MEME LA VERSION ORDINATEUR:::JE NE SUIS PO SATISFAIT DU DESIGN ET DU RENDU:: LA VERSION MOBILE ET DEKSTOP DOIT ETRE PLUS RAFINEE ET PLUS BELLE PLUS PREMIUM::TU FAIS CA POUR TT LES UPDATES
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:5347 (clause 228) ; docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md:264 (§4C)
**statut**: appliqué (DESIGN-PREMIUM.md, bloc P0) ; exigence permanente

### [34]
**date**: 29.09.2026
**mot_pour_mot**: le panel schichtdetail doit etre chic , premium , raffiné--sur ordi comme sur version mobile et surtout resonsive
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:5413 (clause 231)
**statut**: appliqué

### [35]
**date**: 30.09.2026
**mot_pour_mot**: 1. selon ton vorschlag 2. selon ton vorschlag , 3.selon ton vorschlag . 4. teamleiter , geschaftführen , administrateur
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:6027 (clause 270, revue premium : onglets LN sur cinq lignes à 375 px, champ fichier natif…)
**statut**: appliqué

### [36]
**date**: 01.10.2026
**mot_pour_mot**: corrige urgement egalement ceci ..les menu n ont pas de notification..c est pas normal
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:6649 (clause 305)
**statut**: appliqué (compteurs sur les entrées)

### [37]
**date**: 01.10.2026
**mot_pour_mot**: tu as fais la correction urgente? meme dans le baustellepostfach la vue mobile est catastrophique ..les ecriture s ecrive a la verticale...il ya bcp d ecriture et bcp de panel qui sont catastrophique en vue mobile...toutceque tu as modifier doit etre mobile responsive et le texte doit etre bien formater
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:6689
**statut**: appliqué (campagne responsive)

### [38]
**date**: 01.10.2026
**mot_pour_mot**: Ca par exemple c est une honte
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:6710 (capture du Baustellen-Postfach au téléphone)
**statut**: appliqué

### [39]
**date**: 01.10.2026
**mot_pour_mot**: tout ce qui a ete programmer depui lundi est tellement moche en design que ca soit sur l ordinateur ou sur e tel..tout ca doit etre redesigner d urgence...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:6775
**statut**: appliqué

### [40]
**date**: 02.10.2026
**mot_pour_mot**: attention sur le tel le plannungsassistant vient apres le planning ca doit rester en haut comme avant...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7252 (clause 338)
**statut**: appliqué (rétabli par 502 le 08.10)

### [41]
**date**: 02.10.2026 (01 h 55)
**mot_pour_mot**: Noublie pas ensuite de toucher I téléphone (tiroir, cartes, pouce) qui n es Pas commencé. Il doit aussi etre fait
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7341 (clause 343)
**statut**: appliqué

### [42]
**date**: 02.10.2026 (01 h 58)
**mot_pour_mot**: Tout ca est encore en bas du planning sur le tel..corrige cela immediatement ..tout l ensemble doit etre en haut du planning sur le tel
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7351 (clause 344)
**statut**: appliqué

### [43]
**date**: 02.10.2026 (02 h 45)
**mot_pour_mot**: il faut que la planification soit orienter vers l horizontal..comme avant..acti c est a la vertical...avec le nombre de baustelle..ca fera des lignes verticales interminables
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7395 (clause 348) ; « N oublie pas egalement la version dekstop » (349)
**statut**: appliqué (Wochenplan en lignes)

### [44]
**date**: 02.10.2026 (03 h 10)
**mot_pour_mot**: Le module josan-assistant est tres moche...rend ca harmonieux rafinné..corrige les tailles etc etc..ouvre le server et corrige..
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7429 (clause 353)
**statut**: appliqué (430 le 07.10)

### [45]
**date**: 02.10.2026 (05 h 05 – 05 h 55)
**mot_pour_mot**: Lentutorial ne fonctione pas sur le tel..le tutorial n est pas mobile responsive » ; « Ca c est ce qui est sur le tellephone...c est trop moche et c est figé » ; « Et l affiche doit etre premium luxuezx » ; « Luxueux tres rafinée » « C beau..vontinue la correction et commit et deploie
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7456-7486 (clauses 357, 360, 361, 362)
**statut**: appliqué puis remplacé (tutoriel intégré 12.10)

### [46]
**date**: 02.10.2026 (05 h 30-05 h 35)
**mot_pour_mot**: Le menu (point tutoriel doit etre mieux presenter..) » ; « Les menus sont plus harmonieux » « L ajout de tutoriel en haut a detruit l harmonie des menue sur le tel et mm sur lordi...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7488-7493 (clauses 363, 364)
**statut**: appliqué (point Tutorial fondu ; 05.11 amorce dans la barre)

### [47]
**date**: 02.10.2026 (07 h 15)
**mot_pour_mot**: tu dois enrichir le tutorial de tout les profil..c est tres superficiellement fait..et tu dois encore le rendre plus premium plus chic..c est trop monotone tel qu il est now
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7552
**statut**: remplacé par l'ordre du 12.10 (tutoriel intégré)

### [48]
**date**: 06.10.2026
**mot_pour_mot**: le wochenplan doit etre restructuré. ca doit etre un baustelle par zeile. donc lorsquon programme un baustelle..le meme baustelle doit avoir toute la ligne vide. quand un baustelle est programmer sur plusieurs jour on doit avoir la possibilité de dupliquer completement toutes ls infos du baustellekasten pour le jour suivant […] bref la duplication 100% du jour concerné doit etre possible
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7557 (clause 374) ; docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md:7
**statut**: appliqué

### [49]
**date**: 06.10.2026
**mot_pour_mot**: 1 ) toutes les infos 2 ) heures vides 3 ) non 4)ca doit etre le plus confortable possible on doit avoir tout les outils a notre dispo 5) au choix ..ca peut aller meme a 3 schicht avec le nachtschicht 6) oui
**ou**: docs/KONZEPT-WOCHENPLAN-ZEILEN-2026-10-06.md:172 (clause 375)
**statut**: appliqué

### [50]
**date**: 07.10.2026
**mot_pour_mot**: les miniature doivent avoir un ecart identique. et si il ya plus de mitarbeiter on doit pouvoir scrollen..mais la miniature doit etre de meme taille et plus premium.
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7817 (clause 399)
**statut**: appliqué

### [51]
**date**: 07.10.2026
**mot_pour_mot**: et ou est l option rum um die uhr? ou est l option programmer fruh , spaet , nacht? » puis « mais un rouge plus harmonieux quand le baustelle st unvollständigt
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7822 (clause 400)
**statut**: appliqué (bordeaux en jeton)

### [52]
**date**: 07.10.2026
**mot_pour_mot**: la recherche doit se faire a cote du wochenplannung pas loin en haut comme c est le cas now..
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7827 (clause 401)
**statut**: appliqué

### [53]
**date**: 07.10.2026
**mot_pour_mot**: il doit avoir un systeme de navigation qui permet de vite remonter ou de descendre bis unten sans trop scroller
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7832 (clause 402)
**statut**: appliqué

### [54]
**date**: 07.10.2026
**mot_pour_mot**: l application doit pouvoir s adapter a toutes les tailles de l ecran sans probleme..il doit etre totalement responsive.. et mme lorsquon augmente la taille de la police tout doit etre harmonieux
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7837 (clause 403)
**statut**: appliqué en partie (441 : coupures au cran 100 restantes)

### [55]
**date**: 07.10.2026
**mot_pour_mot**: quand on clicke sur un kasten on doit pouvoir uniquement voir le kasten du jour ciiquer pas tout le kasten avecles autres jours / le mode noir doit etre ameliorer et optimiser / quan un schicht a le fruh le spaet , nacht tout reste sur le kasten...tout doit se faire dans une ligne / il doit avoir un systeme tres moderne et professionel de navigation / un systeme de navigation tres pousser dans l app
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7842-7848 (clauses 404, 405, 406, 407)
**statut**: 404/406 appliqués ; 405 appliqué en partie (dunkel.js 03.11) ; 407 → concept 417

### [56]
**date**: 07.10.2026
**mot_pour_mot**: dans le wochenplan...la colonne baustelle n a pas sa place...tout ces paramentre peuvent deja etre inclu danle baustelleksten » / « cette colonne n a pas sa place....tout ces einstellung peuvent entrer directement dans le baustelle kasten
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7899-7901 (clause 411)
**statut**: appliqué

### [57]
**date**: 07.10.2026
**mot_pour_mot**: regarde ca sur mon ordi c est trop grossier et trop moche...tout dois etreresponsive et adapter a l eccran.ceci est trop moche..le wochenplan est ttrop moche ps styler pas raffnée..
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7906 (clause 412)
**statut**: appliqué (grille raffinée 421-426)

### [58]
**date**: 07.10.2026
**mot_pour_mot**: continu
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7933 (clause 415, sur la maquette du Wochenplan)
**statut**: appliqué

### [59]
**date**: 07.10.2026 (au soir)
**mot_pour_mot**: redonne moi les questions stp » puis : 1 « Dans le chemin, lisible (Recommandé) » ; 2 « L'écran et la chose ouverte (Recommandé) » ; 3 « La loupe existante s'étend (Recommandé) » ; 4 « Sur l'appareil d'abord (Recommandé) » ; 5 « Groupe « Favoriten » en tête du menu (Recommandé) » ; 6 « Toujours visible sous le titre (Recommandé) » ; 7 « Le jeu court (Recommandé) » ; 8 « Barre du bas inchangée, loupe en haut, geste retour (Recommandé) »
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7945-7948 (clause 417) ; docs/KONZEPT-NAVIGATION-2026-10-07.md:162-166
**statut**: concept accepté ; lots N1-N6 : appliqué en partie (adresses, fil d'Ariane .nav-faden) — palette/favoris non vérifiés ici

### [60]
**date**: 07.10.2026 (au soir)
**mot_pour_mot**: la fenetre wochenplan est le centre de l application elle doit etre ultra chic..tres rafinner et donner tout les outils pour la planification confortable...le desing doit etre chic ultra premium...pas touffu par grossier...etc
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7950 (clause 418)
**statut**: appliqué (niveau de référence de la maison)

### [61]
**date**: 07.10.2026 (au soir)
**mot_pour_mot**: toutles JOSAN DENKT MIT A CHaque mdul et profil doivent etre redesigner et rendu chic
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7960 (clause 420)
**statut**: appliqué

### [62]
**date**: 07.10.2026
**mot_pour_mot**: c est beau mais ca peut etre bien plus chic rafinnee ,professionnel et beau
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7965 (clause 421)
**statut**: appliqué

### [63]
**date**: 07.10.2026
**mot_pour_mot**: non les emojis sont bien j aime
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8012 (clause 422)
**statut**: appliqué au Wochenplan ; contredit hors Wochenplan par 03.11 « tout est grossier » (icônes au trait)

### [64]
**date**: 07.10.2026
**mot_pour_mot**: mm ceci doit etre plus raffiner et plus premium et ce partt ds l app
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7980 (clause 423, bande Josan denkt mit)
**statut**: appliqué

### [65]
**date**: 07.10.2026
**mot_pour_mot**: n oublie pas les outils de duplication ,et tt ce que je t ai demander..qui doit etre dans le baustellekasten..fruhschicht , spaet usw » puis « je trouve que ca peut etre plus beau
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:7992 (clauses 424, 425)
**statut**: appliqué

### [66]
**date**: 07.10.2026
**mot_pour_mot**: j aime bcp le wochen plan c est top c est chic
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8006 (clause 426)
**statut**: ACCEPTÉ — niveau de référence (la finition 421-425 est figée)

### [67]
**date**: 07.10.2026 (au soir)
**mot_pour_mot**: la partie dossier doit etre mieux designer
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8022 (clause 427)
**statut**: appliqué

### [68]
**date**: 07.10.2026 (23 h 06-23 h 08)
**mot_pour_mot**: le staging et la production doivent avoir la meme version » ; « bref c estpour dire quil doivent etre 100% identique
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8028-8036 (clauses 428, 429)
**statut**: appliqué (deploy:beide)

### [69]
**date**: 07.10.2026 (23 h 25)
**mot_pour_mot**: le module josan assistant soit etre redesigner ..la police , les ecriture etc..
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8040 (clause 430)
**statut**: appliqué

### [70]
**date**: 07.10.2026 (23 h 45)
**mot_pour_mot**: le plannungsassistant ne doit pas etre long en fonction des données.il doit avoir une taille normal..pour resoudre le probleme on peut scroller...faut pas que les infos le rende extrement long
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8113 (clause 437)
**statut**: appliqué

### [71]
**date**: 07.10.2026 (au soir)
**mot_pour_mot**: quand on agrandit ce n espas harmonieux...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8155 (clause 441, menu au cran 140 %)
**statut**: appliqué (largeur suit la police) ; coupures au cran 100 laissées à Wilfrid

### [72]
**date**: 07.10.2026 (23 h 59)
**mot_pour_mot**: meme a josan denkt mit...il doit avoir partout un system pour scroller...de tell en sorte que tout aie une taille standart et ne devient pas indefiniment long...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8176 (clause 442)
**statut**: appliqué

### [73]
**date**: 07.10.2026 (23 h 59)
**mot_pour_mot**: mais tout doit etre premium ultra beau et raffiné
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8187 (clause 443)
**statut**: exigence permanente

### [74]
**date**: 08.10.2026 (0 h 03)
**mot_pour_mot**: le compte mitarbeiter et dispo doit etre egalement etre redesigner ...version mobile comme dektop..tout doit etre premium chic et beau...les tailles , polices couleurs , beautée doivent etre uniforme dans tout l app...l application doit etre tres acceuillante..et vivante..et transporter la lumiere divine de JESUS -CHRIST ( dans son kerne)
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8196 (clause 444)
**statut**: appliqué en partie (lots 444 ①②③ ; digue wortlaut-444)

### [75]
**date**: 08.10.2026 (0 h 12)
**mot_pour_mot**: dans les 4 mais rien ne doit etre visible..c est l application de l entreprise ..mais tu peux faire ressorti le 3 et le 4
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8224 (clause 446)
**statut**: appliqué (dédicace en commentaire main.jsx ; voix et droiture)

### [76]
**date**: 08.10.2026 (0 h 15)
**mot_pour_mot**: Je trouve le menu mobile trop serrer..meme l app mitarbeiter sur mobile est trop touffu...c est a redesigner..mm version dektop..ca doit etre extrement et divinement beau..cote mitarbeiter comme cote disposition
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8238 (clause 447) ; src/styles.js:65
**statut**: appliqué (colonne 236→280 px, barre MA aérée)

### [77]
**date**: 08.10.2026 (0 h 28)
**mot_pour_mot**: Ceci n a pas sa place
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8280 (page « Beiblatt » du PDF LN)
**statut**: appliqué

### [78]
**date**: 08.10.2026 (0 h 40)
**mot_pour_mot**: Navigation intuitive […] Responsive parfait […] Cohérence absolue […] Micro-interactions premium […] Très peu de couleurs simultanément : le luxe vient souvent de la sobriété. Messages bien rédigés […] Performance rapide […] l app doit etre ergonomique + intuitive + fluide + cohérente + rapide + intelligente + rassurante + élégante + structurée + efficace. Prédictive […] Tolérante aux erreurs […] Guidée […] Personnalisable […] Contextuelle […] Rassurante […] Consistante […] Efficace […] Smart […] Professionnelle : aucune impression de prototype ou d'interface bricolée. Évolutive […] Sécurisée sans être pénible […] Les agent doivent reconcevoir l app dans ce sens
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8322-8340 (clause 453) ; docs/KONZEPT-ERLEBNIS-453.md:3
**statut**: appliqué comme charte (vingt principes mesurables) ; audit partiel

### [79]
**date**: 08.10.2026 (0 h 41)
**mot_pour_mot**: Rien dans l app ne doit etre long a caise des donnés .il doit avoir un systeme de taille fixe et un systeme de scroll pour eviter les taille indefinie
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8409 (clause 457) ; docs/KONZEPT-ERLEBNIS-453.md:5 et :30
**statut**: appliqué (principe 20) ; en tension avec 03-04.11 « la page doit défiler directement »

### [80]
**date**: 08.10.2026 (0 h 37)
**mot_pour_mot**: C trop moche ca
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8439 (clause 459, liste native Android)
**statut**: appliqué (JosanWahl partout)

### [81]
**date**: 08.10.2026 (0 h 39)
**mot_pour_mot**: Ameliore la gestion des anforderung de lapp egalement..appareil foto , micro etc..la gestion des autorisation pour le meilleurs fonctionement
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8453 (clause 460)
**statut**: appliqué

### [82]
**date**: 08.10.2026
**mot_pour_mot**: Mm öes protokol..on doit scrollen partt pour que ca ne soit pas trop long
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8471 (clause 462)
**statut**: appliqué

### [83]
**date**: 08.10.2026 (2 h 24)
**mot_pour_mot**: je t ai dit que dans le wochenplan les baustellenkasten doivent avoir la meme taille..si il ya plus demitarbeitr il doit avoir un systeme de scrolling dans la miniature...mais chaque baustellnkasten (miniature )doivent avoir la meme taille
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8544 (clause 469)
**statut**: appliqué ; wochenplanPremium (05.11) voulait le lever pour Detail/Normal → débranché

### [84]
**date**: 08.10.2026 (4 h 12)
**mot_pour_mot**: C est quoi ca? L application n est pas responsive lorsque le telephone est en mode vertical..
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8594 (clause 474)
**statut**: appliqué (dispoReihenfolge, banc wortlaut-474-portrait)

### [85]
**date**: 08.10.2026 (4 h 26)
**mot_pour_mot**: Au moment de la signature le sakra comme le bauüberwacher doivent pouvoir voir le leistungsnachweis dans toute sa taille ..il doit pouvoir bien lire le leistungsnachweis de facon vollständigt
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8609 (clause 475) ; src/components/DokumentLeser.jsx:2
**statut**: appliqué

### [86]
**date**: 08.10.2026
**mot_pour_mot**: c est bien comme ca laisse
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8622 (clause 476, respiration du menu)
**statut**: ACCEPTÉ, charte du menu close

### [87]
**date**: 08.10.2026 (7 h 35 – 7 h 58)
**mot_pour_mot**: tout a l heure quand on regardait l app on avait l impression que l app etait designer comme ci c etait sur un ecran curve...c etait tres beau pourquoi as tu enlever cette effet? » ; « stp remet cette effet incurver j ai trouver ca tres tres beau » ; « c est tjrs beau mais avec cet effet incurver c etait incoryable » ; « on avait l impression que tout l app etait comme un cockpit...tout ca a disparu » ; « le wochenplan n etai po si mochen ne me fai po rentrer 9 ans en arriere » ; « stp rend la version actuelle du code avec encore un peut plus cette effet ...on doit avoir l impression qu on est sur un cockpit d un avion bref l effet curve la est tres beau..rend ca plus premium » ; « n oublie pas egalmen l ecran sur lequel on travaille au bureau..c est un ecran incurver...mais meme sur l ordi(ecran normal ) il doit avoir cet effet
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8786-8802 (clauses 487-489)
**statut**: appliqué (bloc WORTLAUT 489)

### [88]
**date**: 08.10.2026 (8 h 12)
**mot_pour_mot**: super genau muss es sein et ca ne doit plus changer
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8804 (489, validation) ; src/__tests__/wortlaut-489-der-cockpit.test.js
**statut**: VALIDÉ ET FIGÉ (toute retouche exige un nouveau Wortlaut)

### [89]
**date**: 08.10.2026 (8 h 14 – 8 h 18)
**mot_pour_mot**: seulement par defaut tout les menu du plannungsassistant doivent etre verbergen.. avec la fleche... » ; « Je dis au niveau de wochenplan vorschlagen..juste ca » ; « au niveau de ersatzt vorschlag..ca doit etre verborgen
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8808-8812 (clause 490)
**statut**: appliqué

### [90]
**date**: 08.10.2026 (9 h 05 – 9 h 08)
**mot_pour_mot**: Bon enleve cela dws profil..donne les mois juste ixi en tellechargement » ; « Ca va peser pour rien dans l app » ; « Les videos u me les donnes juste ici sans les mettres dans l app chez les mitarbeiter
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8816-8824 (clause 491)
**statut**: appliqué (aucune vidéo dans l'app)

### [91]
**date**: 08.10.2026
**mot_pour_mot**: les schreenshot sont tres moches et pas professionelle..reprend les schreenshot..l application est tres moderne et tres beau...
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8840 (clause 492)
**statut**: appliqué (film hors app)

### [92]
**date**: 08.10.2026 (9 h 40 – 9 h 43)
**mot_pour_mot**: non le menu en bas du tel n es pas ok » ; « sur ton tel l app a l air trop serrer et touffu » ; « u dois corriger ca...sur ton tel tt doit etre moderne et beau
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8880-8886 (clauses 494, 495)
**statut**: appliqué

### [93]
**date**: 08.10.2026 (10 h 48)
**mot_pour_mot**: C est top
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8965 (clause 495, sept planches avant/après de l'écran MA au téléphone)
**statut**: ACCEPTÉ (barre du bas à sept onglets, aérée)

### [94]
**date**: 08.10.2026 (10 h 45)
**mot_pour_mot**: Qui t a demander de mettre ceci en bas du plannung dans la version mobile? Ca doit etre en haut du tel
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:8981 (clause 502)
**statut**: appliqué

### [95]
**date**: 08.10.2026 (12 h 55 – 13 h 05)
**mot_pour_mot**: sur lentelephone dans l app beugue ..on arrive pas a scroller normalement...ques ce qui se passe? » ; « surtout au niveau de unterschreiben le leistungsnachweis ca beugue..on arrive pas a scroller » ; « c st tres urgent...resoud ce probleme et il ya pas les ecrans neccessaire pour la signature
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9021-9027 (clause 507) ; src/components/leserVerrou.js:2
**statut**: appliqué

### [96]
**date**: 08.10.2026 (16 h 25 – 16 h 35)
**mot_pour_mot**: regarde les erreur c est a corriger....il ya bcp d erreur comme ca dans l application » ; « regarde
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9110-9112 (clause 512, listes écrasées en colonne)
**statut**: appliqué (JosanWahl mesure sa largeur)

### [97]
**date**: 11.10.2026 (18 h 43)
**mot_pour_mot**: Corrige
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9553 (clause 538, nom écrit une lettre par ligne dans l'Assistant)
**statut**: appliqué

### [98]
**date**: 12.10.2026
**mot_pour_mot**: Ces pages de tutoriel doit etre totalement supprimé de chaque profil et doit etre remplacer par un tutoriel interactif integrer a chaque ecrant.. » ; « A chaque module il doit avoir un tutoriel interactif..avec des animations...bref moderne..voire video..bref un bon truck moderne
**ou**: docs/KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md:7-11
**statut**: appliqué (phase 1 ; phase 2 le 05.11)

### [99]
**date**: 12.10.2026
**mot_pour_mot**: le chemin retour doit pouvoir se faire
**ou**: src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:508 ; src/modules/bestaetigung/rueck.js:224
**statut**: appliqué

### [100]
**date**: 13.10.2026
**mot_pour_mot**: l'agenda ne doit pas montrer les jours vides » ; « la photo doit être premium, le titre c'est Josan-Cockpit, personnalisée au Mitarbeiter » ; « les jours du Mitarbeiter doivent SUFFIRE SUR UNE PHOTO » ; « c'est trop serré » ; « tu ne peux pas mettre la photo sur l'HORIZONTAL ? chaque journée est une COLONNE, pas une ligne » ; « la photo n'est pas premium » ; « ON DOIT POUVOIR LIRE TRÈS BIEN CE QUI SE PASSE
**ou**: src/lib/planBild.js:4-11
**statut**: appliqué (image WhatsApp du plan)

### [101]
**date**: 14.10.2026 (11 h 35)
**mot_pour_mot**: Attention n enleve pas ma banniere jaune » ; « oui qand on chosi dispo on doit aussi voir que le choix est sur disposition
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9605 (clause 550) ; src/AuthGate.jsx:296
**statut**: appliqué (deux portes, deux mondes)

### [102]
**date**: 14.10.2026 (23 h)
**mot_pour_mot**: dans l kerne de l app il doit avoir esaie 49 verset 14 -26 qui est une dedicasse a mon seigneur Jesus -Christ […] mais ca ne doit etre visible par personne
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9613 (clause 551)
**statut**: appliqué (commentaire src/main.jsx, absent du paquet)

### [103]
**date**: 14.10.2026
**mot_pour_mot**: un changement doit s'appliquer en Echtzeit sans demander mon avis
**ou**: src/lib/storage.js:19
**statut**: appliqué

### [104]
**date**: 17.10.2026
**mot_pour_mot**: mm version computer desktop regarde
**ou**: src/styles.js:18139, :21232 (Lage du Mitarbeiter au bureau)
**statut**: appliqué

### [105]
**date**: 21.10.2026
**mot_pour_mot**: lorsqu on veut planifier et qu on choisi un nom qui n est pas zugeordnet a la fonction la couleur du nom doit etre Violet..pour montrer qu il sagit d un nom qui est planifier dans une fonction qui ne lui es pas zugeordnet
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9617 (clause 552)
**statut**: appliqué (Sakra ⭐, conducteur 🚗, violet)

### [106]
**date**: 27.10.2026
**mot_pour_mot**: surtout ici … c'est très lent
**ou**: src/modules/zeitbefund/components/Zeiterfassung.jsx:503
**statut**: appliqué (R3.4 LOHN-PERF)

### [107]
**date**: 27.10.2026
**mot_pour_mot**: La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » ; « QM: sieht ALLE Menüs, aber nur LESEND (kein Schreibrecht) » ; « Zusätzliche Ansicht „Module je Profil“ (deutsch, mobil) … Administrator immer alles, nicht abwählbar
**ou**: src (grep 'Inhaber 27.10.2026') — modules rechte/dispoteam
**statut**: appliqué (invariant droits)

### [108]
**date**: 30.10.2026
**mot_pour_mot**: Wenn der Mitarbeiter seine App öffnet, ist das erste Fenster der Plan, mit der aktuellen KW, und die Baustelle des Tages steht im Vordergrund.
**ou**: src/lib/maStartPlan.js:5-7 (K3, 30.10 point 21)
**statut**: appliqué → modifié 02.11 (heute) → rétabli 03.11 (plan)

### [109]
**date**: 31.10.2026 (~08:37Z)
**mot_pour_mot**: tu dois t'arranger à ce que le planificateur puisse utiliser son téléphone et planifier confortablement sur son téléphone
**ou**: src/styles/wochenplan.js:4-6
**statut**: appliqué (Wochenplan au téléphone)

### [110]
**date**: 31.10.2026 (photo, R56)
**mot_pour_mot**: surchargé et moche
**ou**: src/styles/ma-start.js:268 ; src/legacy/App.jsx:20871
**statut**: appliqué (MA-PLAN RUHIG)

### [111]
**date**: 01.11.2026 (Deploy)
**mot_pour_mot**: où est le rouge » ; « enlève les frei — l'espace intermédiaire où il y a le calendrier » ; « l'aperçu de la semaine c'est sur les cartes où on doit bestätigen
**ou**: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-01.md:24-27 ; src/legacy/App.jsx:20837, :20860 ; src/styles/ma-start.js:403
**statut**: appliqué (carte héros toujours rouge, « Deine Woche » retirée)

### [112]
**date**: 01.11.2026 (Deploy)
**mot_pour_mot**: il doit pouvoir voir tout son plan d'un coup d'œil. Il ne doit pas trop scroller
**ou**: src/modules/ma/maPlanLogik.js:19-20
**statut**: appliqué (points de statut de la semaine)

### [113]
**date**: 01.11.2026
**mot_pour_mot**: mets Leistungsnachweis fehlt en bas des Freie Tage
**ou**: src/legacy/App.jsx:20869
**statut**: appliqué

### [114]
**date**: 01.11.2026
**mot_pour_mot**: où est la carte premium et raffinée qui donne envie de bestätigen
**ou**: src/styles/ma-start.js:461-466
**statut**: appliqué (carte blanche, Goldkante, grand « Bestätigen » vert)

### [115]
**date**: 01.11.2026
**mot_pour_mot**: la carte est trop espacée pour rien, ça fait grossier
**ou**: src/styles/ma-start.js:486
**statut**: appliqué

### [116]
**date**: 01.11.2026
**mot_pour_mot**: j'aime le vert, jaune, or, rouge
**ou**: src/styles/ma-start.js:496
**statut**: appliqué (couleurs d'état des cartes)

### [117]
**date**: 01.11.2026
**mot_pour_mot**: les jours en noir
**ou**: src/styles/ma-start.js:500
**statut**: appliqué (plaquette de date --tinte, chiffre or)

### [118]
**date**: 01.11.2026 (sur l'image du 26.10)
**mot_pour_mot**: c'était très beau
**ou**: src/styles/ma-start.js:447-452 (WIE AM 26.10 : Wecker-Kachel ⏰, Push-Kachel, « 🌿 Freie Tage »)
**statut**: appliqué (retour à l'identique au 26.10)

### [119]
**date**: 01.11.2026 (11 h 57)
**mot_pour_mot**: en vertical c'était mieux
**ou**: origin/main 971380f7 (hotfix(ma-plan): Tageskarten wieder untereinander) ; essais b1fe8de8 « Woche quer » et 07537263 « Wochenleiste wieder entfernt »
**statut**: appliqué ; les essais Woche quer / Tageskarten nebeneinander REVERTÉS

### [120]
**date**: 01.11.2026 (Deploy)
**mot_pour_mot**: Le Josan Denkt mit. C'est trop envahissant. Ça ne doit jamais être en début de page. Jamais. … ça rend l'architecture de l'application non conviviale… enlève ça sur toutes les fenêtres en haut de l'écran
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9635 (clause 556) ; src/legacy/App.jsx:5634, :6140, :19936 ; banc src/__tests__/wortlaut-556-josan-nie-oben.test.jsx
**statut**: appliqué (bande repliée en fin de page, bouton J gardé)

### [121]
**date**: 01.11.2026 (Deploy)
**mot_pour_mot**: L'écran d'accueil sur le tél est très très moche… même sur le desktop. L'accueil dans l'application doit être chaleureux. Ça doit être une page très belle, très très rafraîchissante, qui donne envie. Ça, c'est trop morose.
**ou**: docs/ANFORDERUNGEN-WORTLAUT.md:9637 (clause 557) ; src/__tests__/r3638-startseite-warm.test.jsx:4-8 ; src/styles/startseite.js
**statut**: appliqué

### [122]
**date**: 01.11.2026 (~01:55 Paris)
**mot_pour_mot**: ils doivent basculer..je tai dit que tout doit avoir leur ligne..plus rien ds les block
**ou**: src/lib/liesZeile.js:5 ; src/lib/umzug/zeileA.js:4
**statut**: appliqué (données, pas front — cité pour mémoire)

### [123]
**date**: 02.11.2026 (~09:45 Paris)
**mot_pour_mot**: Ok les mitarbeiter de la disposition et du baustelle doivent ouvrir l app sur l acceuil..deploie ca en hotfix sur la bonne branche
**ou**: docs/deploy-uebergabe/DEPLOY-UEBERGABE-2026-11-02.md:6 ; src/__tests__/hotfix-0211-empfang-fuer-alle.test.js:4-5
**statut**: appliqué pour la Disposition (Lage) ; pour le Mitarbeiter REMPLACÉ le 03.11 par « plan » ; l'onglet « Start » du commit 6abec61c REVERTÉ sur main (91f36a26)

### [124]
**date**: 02.11.2026
**mot_pour_mot**: plus imposant » ; « des chiffres importants selon le profil
**ou**: src/styles/startseite.js:117
**statut**: appliqué (salutation clamp 30-52 px, Kennzahlen)

### [125]
**date**: 02.11.2026
**mot_pour_mot**: la KW affichée est toujours la KW actuelle
**ou**: src/lib/smart/startseite.js:82
**statut**: appliqué

### [126]
**date**: 02.11.2026
**mot_pour_mot**: le QR code c'est seulement pour les articles
**ou**: src/modules/material (hotfix-0211-material-artikelweise)
**statut**: appliqué

### [127]
**date**: 03.11.2026
**mot_pour_mot**: Regarde comment tout est grossier et mal aligné […] Tout doit rendre l'application addictive […] très très beau […] facile à utiliser […] on peut et on doit facilement se repérer.
**ou**: src/styles/maPlanFein.js:4-6 ; src/styles/startseiteReal.js:5-7 ; src/modules/ma/maPlanSchirm.jsx:74 ; src/modules/gemeinsam/LinienIcon.jsx:4-5
**statut**: appliqué (DESIGN PLAN, lage-real, icônes au trait)

### [128]
**date**: 03.11.2026
**mot_pour_mot**: La page d'accueil a des dashboards déconnectés de la réalité avec des chiffres qui ne veulent rien dire dans le concret … on peut et on doit facilement se repérer.
**ou**: src/lib/smart/startTag.js:4-6
**statut**: appliqué (faits du jour avec leur porte)

### [129]
**date**: 03.11.2026
**mot_pour_mot**: Quand le collaborateur ouvre l'application, il doit directement tomber sur son planning […] très beau, très structuré […] plus raffiné, plus léger […] voir rapidement tout son planning de la semaine. Et il doit être invité à Bestätigen […] à la prochaine action.
**ou**: src/modules/ma/maWocheKalender.jsx:4-7 ; src/lib/maStartPlan.js:39 ; src/ma/maSchale.js:11
**statut**: appliqué (MA_START_REITER="plan", calendrier sept jours + prochaine action)

### [130]
**date**: 03.11.2026
**mot_pour_mot**: Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. Tout doit être très beau. N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ. Agréable, qu'on ait envie d'y rester. Vraiment haut de gamme, dans chaque module, chaque écran.
**ou**: docs/DESIGN-KONZEPT-HAUT-2026-11.md:3 ; src/styles/hautDeGamme.js:3-4
**statut**: appliqué en partie (couche hautDeGamme .shell) ; « Vers des Tages » NON branché (446)

### [131]
**date**: 03.11.2026
**mot_pour_mot**: que l application soit addictive, très belle, agréable, qu on ait envie d y rester … au niveau des collaborateurs qui vont au chantier
**ou**: src/styles/maPremium.js:4-6
**statut**: appliqué (MA-PREMIUM hors heute/plan)

### [132]
**date**: 03.11.2026
**mot_pour_mot**: ça c'est affreux
**ou**: src/styles/menueZentralen.js:17-18 (pied de la barre : lune et clé en emoji, sélecteur blanc sur bleu nuit, « Profil wechseln » sur deux lignes)
**statut**: appliqué (carte nocturne, trois lignes)

### [133]
**date**: 03.11.2026
**mot_pour_mot**: il ne doit plus y avoir trop de menus à cliquer … réorganiser selon les profils et selon les accès ; tu n'as pas le droit de modifier un accès
**ou**: src/styles/menueZentralen.js:3-5
**statut**: appliqué (repli par Zentrale, entrées gardées dans le DOM)

### [134]
**date**: 03.11.2026
**mot_pour_mot**: crée une Kraftstoff-Zentrale, une Unterkunft-Zentrale, une Lohn-Zentrale, une Statistik-Zentrale, une Fuhrpark-Zentrale, une Kommunikation-Zentrale, une Qualitätsmanagement-Zentrale, une Koordination-Zentrale … le but c'est de regrouper les modules séparés en une centrale, les modules qui vont ensemble
**ou**: src/modules/gemeinsam/zentralen.js:4-9
**statut**: appliqué (ZENTRALEN, ZentraleBand)

### [135]
**date**: 03.11.2026
**mot_pour_mot**: tu ne peux pas mettre Fahrzeug et Kfz-Kosten dans Kraftstoff, ce sont deux profils différents
**ou**: src/modules/gemeinsam/zentralen.js:23-24
**statut**: appliqué

### [136]
**date**: 03.11.2026
**mot_pour_mot**: voilà 2 nouvelles Zentralen » (PLANUNG et PROTOKOLL) ; soir : « Projekte & Nachträge doit également avoir sa centrale » ; « tout ce qui est sur la barre de navigation doit être soit inclus dans une Zentrale soit être une Zentrale lui-même … rien que les Zentrale ont le droit d'y être
**ou**: src/modules/gemeinsam/zentralen.js:61, :136, :140-141
**statut**: appliqué (données) ; structure de menu par Zentrale : ouvert pour la refonte

### [137]
**date**: 03.11.2026
**mot_pour_mot**: le nom du Ressort s'affiche même quand le profil n'en voit qu'UN écran
**ou**: src/modules/gemeinsam/zentralen.js:241
**statut**: appliqué

### [138]
**date**: 03.11.2026 (capture téléphone)
**mot_pour_mot**: les finitions ne sont pas raffinées … les écritures débordent le cadre … je veux un changement spectaculaire
**ou**: src/styles/zentraleV2.js:3-5
**statut**: appliqué (Köpfe bleu nuit + or, « deuxième main »)

### [139]
**date**: 03.11.2026
**mot_pour_mot**: tout doit vraiment être en dark mode, raffiné et premium
**ou**: src/styles/dunkel.js:3
**statut**: appliqué en partie (67 écrans GF relus)

### [140]
**date**: 03.11.2026
**mot_pour_mot**: le dark mode doit être très très bien fait » ; « tout le profil du Mitarbeiter haut de gamme
**ou**: src/styles/maWoche.js:64, :68
**statut**: appliqué

### [141]
**date**: 03.11.2026 (capture Lage téléphone)
**mot_pour_mot**: plus raffinées, plus soft, plus premium, plus professionnelles … vraiment premium, haut de gamme
**ou**: src/styles/startseiteFein.js:3-5
**statut**: appliqué (STARTSEITE_FEIN : haarlinien, pas de barres, gruß apaisé)

### [142]
**date**: 03.11.2026
**mot_pour_mot**: extrêmement premium, raffiné, agréable ; le dark mode doit être parfait » — « hors du commun … facile de s'y retrouver
**ou**: src/styles/dispoTeam.js:3-4
**statut**: appliqué (Dispo-Team)

### [143]
**date**: 03.11.2026
**mot_pour_mot**: restructure et optimise le module matériel et matériel QR sans rien oublier … premium, beau
**ou**: src/styles/modulPremium.js:3-4
**statut**: appliqué

### [144]
**date**: 03.11.2026
**mot_pour_mot**: css problème … on doit pouvoir scroller
**ou**: src/styles/modulPremium.js:173 (Papierkorb)
**statut**: appliqué

### [145]
**date**: 03.11.2026
**mot_pour_mot**: oui la page doit défiler directement
**ou**: src/styles/scrollFein.js:88-92 (catalogue du Josan-Assistent : plus de cadre dans le cadre)
**statut**: appliqué — en tension avec 457

### [146]
**date**: 03.11.2026
**mot_pour_mot**: ils font quoi dans le Konto ?
**ou**: src/lib/__tests__/sim5-sap-share-aus-dem-wochenplan.test.js:101
**statut**: appliqué (SAP/Share-ID retirés de « Meine Daten »)

### [147]
**date**: 03.11.2026
**mot_pour_mot**: on ne doit pas pouvoir confirmer un planning qui est déjà dans le passé
**ou**: src/modules/ma/maPlanLogik.js:72
**statut**: appliqué

### [148]
**date**: 04.11.2026 (capture ≈ 412 px, Rentabilität)
**mot_pour_mot**: Css problem.. corrige tous les problèmes de css version desktop et mobile
**ou**: src/styles/cssSweep0411.js:2-4
**statut**: appliqué

### [149]
**date**: 04.11.2026 (profil LN, Baustellen-Chat et Mitteilungen)
**mot_pour_mot**: ce n'est pas beau du tout cette fenêtre, ça doit être optimisé et hyper méga mieux designé
**ou**: src/styles/baustellenChat.js:3-4 ; src/styles/mitteilungenChat.js:4-6 ; src/modules/chat/components/DispoChatFaeden.jsx:143-144
**statut**: appliqué (UN seul défilement, prénoms, plus d'emoji)

### [150]
**date**: 04.11.2026
**mot_pour_mot**: Mein Konto doit avoir sa Zentrale également
**ou**: src/modules/gemeinsam/zentralen.js:250-251
**statut**: appliqué (KONTO_ABSCHNITTE)

### [151]
**date**: 04.11.2026 (captures staging)
**mot_pour_mot**: On doit pouvoir scroller ici. Bref tous les écrans de Wochenbilanz doivent être scrollables. » ; « pourquoi l'écran ne prend-il pas toute la largeur de l'entête ? » ; « le CSS doit être amélioré » ; « TOUS LES ÉCRANS DOIVENT BIEN S'ÉLARGIR ET BIEN PRENDRE LA LARGEUR
**ou**: src/styles/breiteFein.js:4-6, :15-17, :28
**statut**: appliqué (bornes min(70vh,720px), QM pleine largeur, BREITE_SCHIRME)

### [152]
**date**: 04.11.2026 (capture Mitteilungen › Anfragen)
**mot_pour_mot**: on doit pouvoir scrollen ici
**ou**: src/styles/scrollFein.js:98-99
**statut**: appliqué

### [153]
**date**: 04.11.2026 (capture tiroir « Dein Assistent für das System »)
**mot_pour_mot**: (le 3ᵉ « Erledigen » à moitié gris sous le voile de fin)
**ou**: src/styles/cssSweep0411.js:33-36 (⑤ UN BOUTON N'EST JAMAIS VOILÉ) ; commit 282d364d
**statut**: appliqué (règle : liste à boutons sans masque)

### [154]
**date**: 05.11.2026 (Kopf du Ressort Koordination)
**mot_pour_mot**: trop plat, poussez au maximum, mais élégant et lisible
**ou**: src/styles/kopfPremium.js:3-5 ; src/styles/breiteFein.js:43
**statut**: NON RETENU — couche kopfPremium débranchée (60171c93, « le propriétaire ne l'a pas retenu ; refonte front-end en cours »)

### [155]
**date**: 05.11.2026 (capture KW 45, bureau ≈ 1540 px)
**mot_pour_mot**: comment peux-tu optimiser ce tableau ? le rendre bien plus premium, hyper méga beau, confortable à la planification
**ou**: src/styles/wochenplanPremium.js:4-6 ; src/styles/breiteFein.js:45
**statut**: NON RETENU — couche wochenplanPremium débranchée (même commit) ; l'ordre reste ouvert pour la refonte

### [156]
**date**: 05.11.2026
**mot_pour_mot**: un tutoriel qui vit sur chaque écran et qui peut être activable sur chaque écran
**ou**: src/styles/tutorialSeite.js:3-5 ; commit ba74c440
**statut**: appliqué (phase 2, amorce 44 px dans la barre, menu « Tutorial » = aide de l'écran)

### [157]
**date**: non daté dans la source
**mot_pour_mot**: Allemand d'office
**ou**: src/components/KundenModus.jsx:59
**statut**: appliqué (invariant langue)

### [158]
**date**: non daté dans la source
**mot_pour_mot**: ne change aucun droit d'accès » ; « une porte qui écrit demande un droit » ; « ON NE PEUT PAS LÖSCHEN UN MITARBEITER » ; « jamais détruite (archiviert)
**ou**: src/modules/dispoteam/nachrichtenRepository.js:68 ; src (grep)
**statut**: appliqué (invariants)

### [159]
**date**: non daté dans la source
**mot_pour_mot**: quand on fait un update pendant que quelqu'un travaille, ça le déconnecte
**ou**: src/supabase.js:458
**statut**: appliqué (reprise du jeton sans déconnexion)

### [160]
**date**: non daté dans la source
**mot_pour_mot**: le nom bestätigt doit être vert » ; « ça doit être bien visuel » ; « storniert ne se voit pas bien » ; « même le texte n'a pas d'émoticône
**ou**: src (grep Wilfrid) ; src/lib/format.js:313 ; src/legacy/App.jsx:12988
**statut**: appliqué