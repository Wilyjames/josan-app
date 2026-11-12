# Wortlaut 495 · le Mitarbeiter au téléphone, moderne, aéré, premium

Rapport du 08.10.2026, branche w495-ma-telefon depuis origin/v2-socle (tête 3c0dfa9bb). Les mots de le propriétaire : « non le menu en bas du tel n es pas ok » (494) ; « sur ton tel l app a l air trop serrer et touffu » ; « u dois corriger ca...sur ton tel tt doit etre moderne et beau » ; « corrige ca... » (495). Lu avec 443, 447, 453, 474, 476, 489 et 494.

Un seul fichier de l'app change : `src/styles.js`, un bloc de fin étiqueté « WORTLAUT 495 », placé après le bloc 489 (le cockpit, que rien ne touche). Aucun JSX modifié, aucune ancre de recette renommée, aucune phrase nouvelle à traduire. Le bloc ne vit que sous `.maapp` et sous 621 px : au bureau, rien ne bouge, et l'empreinte de cascade le prouve.

## 1. Ce qui était serré, en chiffres (375 x 812, relevé `MESSUNG.md`)

| Mesure | Avant | Après |
|---|---|---|
| Barre du bas : largeur d'un onglet | 52,4 px, 0 px d'écart, 0 px de rembourrage | 51,6 px, 1 px d'écart, 4 px de marge aux bords |
| Barre du bas : libellé | 11,5 px, espacement .01em, graisse 600 | 11 px, espacement 0, icône de 22 px (était 20) |
| Barre du bas : hauteur d'un onglet | 54 px | 56 px (+ zone sûre sur l'appareil) |
| Libellés coupés dans la barre | 0 sur 7 | 0 sur 7 ; à 360 px, « Stunden » (44,6 px) tient dans 47,4 px |
| Tête : hauteur | 67 px | 61 px |
| Tête : gestes | quatre boîtes sombres de 44 px, liseré, bord à bord | quatre icônes nues de 44 px, sans boîte |
| Tête : nom | 15 px | 17 px (salutation 11 px en capitales dorées au-dessus) |
| Bande « Josan denkt mit » | 218 px sur 650 utiles, sur chaque onglet | 170 px : la phrase coule en un paragraphe, les gestes en mots, « Erledigen » seul plein |
| Rembourrage des cartes | 12 à 13 px | 16 px, 16 px entre deux cartes |
| Rail doré des cartes de plan | 4 px | 3 px (il porte un état : il reste) |
| Alerte « Leistungsnachweis fehlt » | pavé rouge plein, bord de 2 px, ombre rouge, pulsation | un trait rouge à gauche, le titre en rouge, le texte à l'encre |
| Corps du texte | 13 et 14 px | 15 px (`--t-text` cite `--fs-lg` sous le compte) |
| Textes sous 12 px, onglet Heute | 30 | 0 |
| Textes sous 12 px, onglet Profil | 72 | 0 |
| Textes sous 12 px, onglet Chat | 35 | 5 (les initiales de 8 px dans les pastilles d'avatar, un pictogramme) |
| Textes sous 12 px, Plan / Stunden / Material / Anträge | 29 / 9 / 20 / 7 | 0 / 2 / 4 / 0 (six spans sans classe, hors de portée d'un sélecteur de la maison) |
| Cibles sous 44 px | 0 | 0 |
| Segment actif en sombre (Chat) | aplat doré plein | surface et encre, ombre fine |
| Éléments visibles dans le premier écran, Heute | 72 | 65 |
| Hauteur de page, Heute / Profil | 4 164 / 4 987 px | 4 631 / 5 347 px (le corps à 15 px et les cartes à 16 px allongent de 7 à 11 % ; Anträge raccourcit, 1 093 à 1 019) |

## 2. Ce qui change, règle par règle, et pourquoi

1. **L'échelle** : `.maapp{--t-text:var(--fs-lg);--t-mikro:var(--fs-xs);--t-kopf:var(--fs-xl)}`. Le corps à 15, l'étiquette à 12, la tête de carte à 17 ; tout ce qui cite ces rôles suit, aucune classe n'est reprise une à une. Les pastilles et chips (`.wchip,.tagfn,.vd-w,.vd-d,.csk-tag,.st-chip,.kf-chip,.next-kick,em`) remontent au plancher de 12 px.
2. **La tête** : les `.iconbtn` et la cloche perdent fond, liseré et ombre, gardent 44 x 44 px et un fond au toucher (`:active`) ; la tête prend 8 px de rembourrage vertical plus la zone sûre ; le nom à 17 px, en une ligne, coupé en points de suspension s'il déborde.
3. **La barre du bas** : `gap:1px`, 4 px de rembourrage aux bords, zone sûre par `max(env(safe-area-inset-bottom), 4px)` ; chaque bouton `flex:1 1 0;min-width:0`, 56 px de haut (`--tap` + 12), icône 22 px, libellé 11 px (`--fs-3xs`), espacement 0, interligne 1,25, coupé en points de suspension plutôt que débordant sur le voisin ; le filet d'or de l'onglet actif (444) se resserre à 44 % de la largeur ; le compteur se place au-dessus de l'icône.
4. **La bande Josan** : rembourrage 12 x 16, ombre `--sh-1` ; `.jd-zeile` passe en bloc et ses enfants en ligne : la dimension, la phrase et les noms coulent en un paragraphe ; les gestes sur une seule rangée, « Warum? » et « Später » à l'encre sans liseré, « Erledigen » à droite, plein, 44 px.
5. **Les cartes** : une seule ombre (`--sh-1`), rayon `--r-m`, 16 px de rembourrage, 16 px entre deux ; `.sec-b` à 16 px ; le rail des `.mcard` et `.uk-karte` à 3 px ; les alertes `.ma-warn,.ln-warn,.warn-gross` sans fond, sans ombre, sans animation, un trait de 2 px `--st-gefahr` à gauche ; la Lage garde 12 px à gauche de ses horizons (le rail de 444 reste) et ses dimensions se coupent proprement au lieu de déborder.
6. **Les titres** : `h2,h3,.mc-t,.ma-an-head` à interligne 1,25 ; `.sec-t,.sm-s-titel,.ma-mat-eyebrow` en étiquette de 12 px, capitales espacées, graisse de texte, encre atténuée ; l'en-tête de section au pouce.
7. **Les listes** : `.prof-row,.antr-item,.ze-zeile,.ma-mat-history-row` à 48 px au moins, 12 px de rembourrage vertical, le dernier élément sans filet ; la dernière cellule de `.prof-row` à droite, en chiffres tabulaires.
8. **Le choix à deux** (`.seg2`) : pleine largeur, deux cases de 44 px, l'active sur la surface et à l'encre dans les deux thèmes (le dégradé doré de la règle sombre ne s'applique plus sous le compte).
9. **La barre des semaines** : le bouton de la semaine reste à 14 px pour que « KW 41 · 05.10-11.10.26 » tienne entier ; ses flèches gardent le pouce.
10. **Le bouton flottant de Josan** : 48 px au lieu de 56, posé au-dessus de la barre et de la zone sûre.

## 3. Ce qui ne change pas

Le bloc 489 (le cockpit, « ça ne doit plus changer ») : 0 valeur changée sur ses cibles, dans les deux thèmes, aux quatre largeurs. Le bloc 474 (le portrait, les dépliants de la Dispo) : 0 valeur changée. Le bureau du Mitarbeiter (1 280 et 2 560 px) : 0 valeur changée. Les sept onglets, leurs ancres (`ma-tabbar`, `ma-tab-*`, `ma-gruss`, `josan-band`, `josan-erledigen`...), les textes, les fonctions, les cinq langues : intacts. Les règles de 444 (la finition du compte) restent en place ; 495 ne les réécrit pas, il les complète sous 621 px. Les contrastes relevés sous 4,5 (l'avant-titre doré de Material, les liens dorés du Chat, 4,2) sont ceux de la charte 4B « l'or de la marque n'est pas l'or du texte » et ne sont pas de ce lot.

## 4. Les décisions tranchées (456)

1. **Sept entrées, pas de « Mehr ».** Les sept destinations restent à un geste. Mesure : le libellé le plus long, « Stunden », fait 44,6 px à 11 px ; l'onglet fait 51,6 px à 375 et 47,4 px à 360. Un « Mehr » aurait caché deux destinations derrière un second geste, ajouté une phrase à traduire et une structure JSX, pour un problème qui n'était pas une coupe mais une absence d'écart et un lettrage espacé.
2. **La bande Josan reste sur chaque onglet** (clause 384, réponse 5 : « la bande sur tous les écrans »), mais perd 48 px et son allure de panneau : un paragraphe, une rangée de mots.
3. **La salutation reste au-dessus du nom** (444, « très accueillante et vivante ») : les deux lignes tiennent dans la hauteur du pouce, la tête fait une seule rangée.
4. **Les boîtes de la tête deviennent des icônes nues** : la tête lit le nom et la cloche. Le Tutorial, la loupe et la sortie gardent 44 px et un fond au toucher.
5. **Le rail d'état des cartes de plan reste**, à 3 px : il dit « geändert » (ambre) et « abgelehnt » (rouge), ce n'est pas un ornement.
6. **Le corps monte à 15 px même si les pages s'allongent de 7 à 11 %** : le propriétaire a demandé « moderne et beau », pas plus court ; le lettrage de 13 px était la première cause du « touffu » avec la bande.

## 5. Les bancs joués (tous verts, `--maxWorkers=1`)

p0.design-premium, p3.coque, charte4b.sweep-29-09, p2.phasec-premium, breiter-schirm-21-9, wortlaut-474-portrait, wortlaut-489-der-cockpit, wortlaut-437-planungsassistent-hoehe, wortlaut-442-scroll-ueberall, wortlaut-444-dispo-uniformitaet, wortlaut-444-mitarbeiter, wortlaut-459-keine-nativen-listen, agenten-responsive-browser-defauts, agenten-responsive-legacy-dispo, agenten-responsive-shell, i18n.coverage, i18n.doublons, i18n.logik, audit-schirm-rendu, agenten-11-09-side-nav-fixe-au-defilement, v10.be-semoirs-onglets-310, v10.der-hausstandard-erreicht-jeden : 22 fichiers, 643 tests. eslint à zéro sur `src/styles.js` et les trois outils. Aucun banc nommé 469 ni n337 n'existe sous ce nom dans `src/__tests__` ; la garde n337 est jouée par i18n.logik et i18n.doublons.

Empreinte de cascade (`scripts/handbuch/ma-495-abdruck.mjs`, résolveur hors ligne de la maison, 45 cibles x 4 largeurs x 2 thèmes = 360 lignes) : `abdruck-vorher.json`, `abdruck-nachher.json`, `abdruck-diff.json`. Figées changées : 0. Bureau changé : 0. Téléphone changé : 88 lignes, toutes voulues.

## 6. Les pièces

Captures avant : `vorher/<onglet>-<thème>.png` ; après : `nachher/<onglet>-<thème>.png` ; planches : `PLANCHE-heute.png`, `PLANCHE-plan.png`, `PLANCHE-stunden.png`, `PLANCHE-chat.png`, `PLANCHE-material.png`, `PLANCHE-antr.png`, `PLANCHE-profil.png` (avant à gauche, après à droite, clair en haut, sombre en bas). Outils : `scripts/handbuch/ma-495-messen.mjs`, `ma-495-abdruck.mjs`, `ma-495-planche.mjs`.

## 7. Ce qui reste

1. Le pixel réel d'un téléphone : la zone sûre vaut 0 en headless ; à voir sur l'appareil de le propriétaire, à 360, 375 et 412 px (le relevé a été fait à 375 ; l'outil prend `--breite 360x740` et `412x915`).
2. Les initiales de 8 px dans les pastilles d'avatar du Chat (`.csk-ini`) et six spans sans classe (Stunden, Material) restent sous 12 px : ils demandent une classe dans le JSX ou une règle plus large, hors de ce lot.
3. L'or posé sur du texte (avant-titre de Material, liens du Chat, 4,2 de contraste) : charte 4B, lot à part.
4. La bannière d'anniversaire (dégradé doré de 40 px) reste telle quelle : un jour par an.
5. Le bouton « Plan bestätigt · danke » (barre fixe du Plan) recouvre encore la dernière ligne de la carte sous lui : antérieur à ce lot.
6. Le film (chaîne 9) se tourne sur cette version une fois fusionnée.
