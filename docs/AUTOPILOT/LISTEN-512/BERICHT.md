# Wortlaut 512 : les listes de l'app rendent leurs lignes écrasées ; revue de toutes les listes

« regarde les erreur c est a corriger....il ya bcp d erreur comme ca dans l application » (le propriétaire, CEO, 08.10.2026 à 16 h 25, capture du bureau en production : le Wochenplan, la liste des semaines « KW 41 · 05.10-11.10.26 » ouverte, ses lignes rendues dans une colonne de quelques pixels, les caractères empilés). Deuxième capture à 16 h 35 : la modale « Sollbesetzung » d'une Baustelle, liste « Funktion hinzufügen », chaque ligne une carte de 60 px, « 175 » sur une ligne et « SA W » sur la suivante, la feuille coupée par le bord de la modale.

Agent Fable 5.1, branche w512-listen-breite depuis origin/v2-socle (1b150615d, qui contient le lot 511).

## La cause, mesurée

Deux causes, l'une derrière l'autre.

1. En production (paquet index-DbRPTrJb.js, sans 511), la feuille de la liste de la maison (JosanWahl, 459) vivait sous son bouton, dans le conteneur de l'écran. Dans la barre des semaines, la règle `.wp button{width:34px;height:36px}` (styles.js l. 294, écrite pour les deux flèches ‹ ›) habillait chaque ligne de la liste, qui est un `<button>` : 34 px de large, 36 px de haut, et `.jw-zeile-t{overflow-wrap:break-word}` repliait le libellé caractère par caractère. Preuve hors ligne par le résolveur de cascade de la maison (src/__tests__/_kaskade.js) sur la pile `.wp > .jw > .jw-blatt > button.jw-zeile` à 1 280 px : width 34px, height 36px, min-height 44px, overflow-wrap break-word. C'est la capture 1, à la lettre. Dans la modale Sollbesetzung, les règles de la modale habillaient de même les lignes posées sous elle, et l'overflow de la modale coupait la feuille (capture 2). Le lot 511 (portail dans document.body, position fixe, plan 10100) a sorti la feuille de ces conteneurs : sur le socle, la liste des semaines et la liste de la modale rendent déjà des lignes entières (mesure avant, ci-dessous : Woche wählen 320 px, OK ; soll-bogen 364 px, OK, z-index 10100, aucune coupe).

2. Sur le socle (avec 511), la feuille prenait la largeur du BOUTON et rien d'autre (blattLage : width = knopf.width). Une largeur qui ne se demande pas ne se donne pas : dans une cellule étroite, la feuille était aussi étroite que la cellule et le texte se repliait. Mesure avant à 1 280 x 900 (revue-avant.json) : la Lohnsteuerklasse de la paie, bouton 58 px, texte le plus long 302 px, six lignes repliées, 140 px de haut chacune ; la Wirkung de la Kosten-Zuordnung, bouton 220 px, texte 323 px, sept lignes repliées ; le statut de position du Material, bouton 137 px, texte 186 px, neuf à douze lignes repliées ; la Funktionsliste von Hand, 148 px pour 247 ; le Befähigungsnachweis de l'Auditmappe, 72 px pour 135. 34 listes distinctes repliées, 63 relevés au bureau, 8 au téléphone (le tiroir pleine largeur du téléphone n'a que 390 px pour la Wirkung à 356).

## Ce qui change (commit de la correction)

JosanWahl, à la source, pour toutes les listes à la fois :

1. La feuille mesure sa largeur sur son contenu : la ligne la plus longue est mesurée sur une toile (canvas measureText) avec la police du bouton, en gras ; la loi `blattBreite(knopfBreite, inhaltBreite, fensterBreite)` (josanWahlOptionen.js) rend au moins la largeur du bouton, au moins le texte le plus long plus ce qu'une ligne coûte autour (ZEILE_ZUGABE 60 px : rembourrages, bords, écart, coche, défileur), au plus la fenêtre moins 16 px de chaque côté (BLATT_RAND). `blattLage` reçoit la fenêtre et se décale à gauche quand la feuille dépasserait le bord droit. Sans la fenêtre, les appelants de 511 gardent la largeur du bouton.
2. Les lignes en `white-space:nowrap` avec ellipse au delà (`.jw-zeile-t`, règle 459 corrigée sur place, `overflow-wrap:break-word` retiré) ; chaque ligne porte son texte entier en `title`.
3. 36 px la ligne au bureau (`.jw-zeile{min-height:36px}`, règle 459 corrigée sur place), 44 px au téléphone (bloc WORTLAUT 512 en fin de styles.js, `@media(max-width:560px){.jw-zeile{min-height:44px}}`). Au téléphone, le tiroir du bas garde sa pleine largeur (règle 459 `left:0;right:0` intacte, aucune largeur en ligne : blattLage rend null).

Aucune ancre renommée, aucune couleur, aucune règle recouverte par une autre. Empreinte de cascade avant et après sur les cibles de 489, 474, 495, 507 (scripts/handbuch/ma-495-abdruck.mjs et ln-507-abdruck.mjs) : 0 changement.

## La revue de toutes les listes, avant et après

Sonde scripts/handbuch/wortlaut-512-listen-revue.mjs : harnais ?dev=dispo, profil Administrator (il porte les 63 vues du menu, toutes les listes de l'app passent par lui), chaque entrée du menu, puis le Mitarbeiter ?dev=ma (ses onglets et le tiroir ☰ au téléphone), puis la modale Sollbesetzung du Wochenplan ; au bureau 1 280 x 900 et au téléphone 390 x 844. Chaque liste visible et non verrouillée est ouverte, sa feuille mesurée (largeur, largeur du bouton, ligne la plus longue, hauteur d'une ligne, lignes repliées, lignes ellipsées, coupe par un ancêtre par elementFromPoint sur la dernière ligne visible, bords de la fenêtre), puis fermée (Échap). Les listes de la schale (langue, police) sont les mêmes sur chaque écran : mesurées une fois par profil et par fenêtre. Table liste par liste : REVUE.md ; relevés : revue-avant.json, revue-apres.json ; captures des défauts : avant/, apres/.

| | avant (socle avec 511) | après (512) |
|---|---|---|
| listes ouvertes et mesurées, bureau | 233 | 207 |
| en défaut, bureau | 83 (63 repliées, 20 « dépasse le bas ») | 0 |
| listes ouvertes et mesurées, téléphone | 233 | 211 |
| en défaut, téléphone | 8 (repliées) | 0 |
| verrouillées (GESPERRT) | 4 | 4 |
| hors de la fenêtre (HORS_FENETRE) | 0 | 42 |

Lecture honnête des 42 HORS_FENETRE et des 20 « dépasse le bas » : c'est la même liste, « erfahrung.festhalten-aktion » (la Lehre dans le dépliant `<details>` de l'Unterkunft, 20 cas par fenêtre), plus deux listes de la schale au téléphone. Son bouton reste à y = 2 932 après scrollIntoView : la sonde ne l'amène pas dans la fenêtre, et la mesure avant l'avait ouverte quand même, feuille posée à l'endroit d'un bouton que personne ne voit. La sonde après dit désormais « hors fenêtre » au lieu de mesurer une feuille hors de la fenêtre. Ce n'est pas une correction de 512, c'est une garde de la sonde ; la liste elle-même, mesurée à la main, rend une feuille de 880 px sur 2 lignes. Le compte des défauts corrigés par 512 est donc 71 relevés repliés (34 listes distinctes) → 0.

Les listes des deux captures de le propriétaire, après : Woche wählen (Wochenplan, bureau) feuille 320 px pour un bouton de 320 et un texte de 294, lignes de 36 px, OK ; Funktion hinzufügen (modale Sollbesetzung) bureau feuille 364 x 390 dans le corps du document, plan 10100, aucune ligne repliée, dernière ligne visible qui répond au point où elle se dessine (aucune coupe par la modale) ; téléphone tiroir pleine largeur 390 x 591, lignes de 44 px, « 175 SA W » sur une ligne (apres/modale-soll-bogen-offen-buero.png et -tel.png). Lohnsteuerklasse après : feuille 370 px pour un bouton de 58, sept lignes de 36 px, aucune ellipse (apres/Administrator-loehne-Lohnsteuerklasse-buero.png) ; Wirkung 383 px, Funktionsliste 315 px, Material 254 px, toutes sans repli (apres/).

## Les autres erreurs de rendu vues en passant

Sur les écrans parcourus, les captures des défauts (avant/) ne montrent pas d'autre erreur que les listes elles-mêmes : aucun bouton écrasé, aucun chevauchement, aucune étiquette sur deux lignes dans un bouton. La seule chose relevée hors liste est le dépliant « Lehre festhalten » de l'Unterkunft que le défilement de la sonde n'atteint pas (ci-dessus) ; elle est notée, pas corrigée dans ce lot, parce que ce n'est pas un défaut de rendu mesuré, c'est une limite de la sonde (la loi du pouce ne voit pas les dépliants).

Non livré dans ce lot : la revue des quatorze autres profils du harnais, écran par écran. L'Administrator porte toutes les vues du menu et toutes les listes ; les autres profils n'en voient qu'un sous ensemble, avec les mêmes composants. La sonde les parcourt sans option (`--profil` omis) ; une passe complète dure plus de deux heures par phase et n'a pas tenu dans l'heure demandée pour la pose.

## Bancs

wortlaut-512-josanwahl-breite (14 : la loi de largeur et ses trois bornes, le cas de la capture « un bouton de 300 px dans un conteneur de 40 px rend une feuille d'au moins 300 px », la Lohnsteuerklasse 58 → 362, le décalage à gauche, le téléphone, et les règles source : nowrap, 36 et 44, le tiroir intact, le bloc 512 dernier sans couleur) ; wortlaut-511-josanwahl-auswahl et josanwahl-459 (une phrase de 459 réécrite : la hauteur du pouce vit désormais dans la règle du téléphone) ; les 19 bancs qui lisent JosanWahl, n141, n302, n303, p0.design-premium, p3.coque, charte4b.sweep, breiter-schirm-21-9, wortlaut-474-portrait, 489, 437, 442, i18n coverage, doublons, logik, audit-schirm-rendu, schirme-nach-abbildung : 33 fichiers, 822 tests verts, --maxWorkers=1 ; eslint zéro.
