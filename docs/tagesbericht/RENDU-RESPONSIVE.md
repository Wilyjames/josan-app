# Rendu · Tagesbericht responsive et révision 2 (m3/tb-responsive, 27.11.2026)

Base : 8e72f6ad8e (prod, clé `tagesbericht:design` AN). Hotfix m3/tb-hotfix-espace @6a492b45dd fusionné.
Seulement du CSS, sous `.tb-modul[data-design]`. Le JSX n'a pas été touché : aucune empreinte AN ni AUS ne change.
Données de démo uniquement (`?demo=dispo`, Administrator, clés de la prod).

## Méthode
- Outil : copie étendue de `m3c/tools/cap.mjs` (audit Playwright).
- 27 écrans :
  - Team : Cockpit ; Kalender Jahr, Monat et KW ; Lesen (liste, Tag, KW, Monat, Jahr) ; Vertretung ; Aufträge ; Abläufe ; Ziele ; Stand ; Lernen ; Stamm (6 onglets) ; Signale ;
  - Mein : Tag, KW, Monat et Jahr ;
  - Bestätigung (`frage()`).
- 8 largeurs : 360, 390, 768, 1024, 1280, 1440, 1920 et 2560.
- Mesures prises :
  - `scrollWidth ≤ clientWidth` pour la page ;
  - éléments qui sortent de la fenêtre hors d'une région qui défile ;
  - régions à défilement confiné ;
  - cibles tactiles < 44 px (jusqu'à 1024) ;
  - mots coupés en travers des lignes dans une colonne < 220 px (les césures manuelles voulues des en-têtes du Spiegel sont exclues) ;
  - bords du module, du hub, de la bande et du contenu.
- Captures prises la souris hors de l'écran.

## Mesures avant (8e72f6ad8e)
| Largeur | Écrans | Page qui déborde | Écrans avec cible < 44 (≤ 1024) | Écrans avec mot coupé (colonne < 220 px) | Écrans avec défilement confiné |
|---|---|---|---|---|---|
| 360 | 27 | 0 | 10 | 2 | 3 |
| 390 | 27 | 0 | 10 | 1 | 3 |
| 768 | 27 | 0 | 12 | 3 | 2 |
| 1024 | 27 | 0 | 12 | 14 | 3 |
| 1280 | 27 | 0 | — | 2 | 2 |
| 1440 | 27 | 0 | — | 0 | 1 |
| 1920 | 27 | 0 | — | 0 | 1 |
| 2560 | 27 | 0 | — | 0 | 1 |

## Mesures après (état final)
| Largeur | Écrans | Page qui déborde | Écrans avec cible < 44 (≤ 1024) | Écrans avec mot coupé (colonne < 220 px) | Écrans avec défilement confiné |
|---|---|---|---|---|---|
| 360 | 27 | 0 | 4 | 1 | 2 |
| 390 | 27 | 0 | 1 | 0 | 2 |
| 768 | 27 | 0 | 0 | 1 | 0 |
| 1024 | 27 | 0 | 0 | 1 | 1 |
| 1280 | 27 | 0 | — | 2 | 2 |
| 1440 | 27 | 0 | — | 0 | 1 |
| 1920 | 27 | 0 | — | 0 | 1 |
| 2560 | 27 | 0 | — | 0 | 1 |

Aucune page ne déborde à aucune largeur, avant comme après. Les défilements qui restent sont tous confinés à leur carte :
- Vertretungsplan et table des Ziele au téléphone ;
- Kalender Jahr (365 colonnes) au bureau ;
- grille KW du rapport lu (quelques px) à 1024 et 1280.

Bureau, 1920 et 2560 :
- le contenu, le hub et la bande occupent 1172 px, centrés (1920 : 514..1686 ; 2560 : 834..2006) ;
- les paragraphes les plus longs font 1172 px au plus.

## Défauts trouvés et corrigés, par largeur

### 1920 et 2560
- La bande « Josan denkt mit » s'étirait sur 1540 et 2164 px, hors des bords du contenu, au Team comme dans Mein. Elle suit maintenant les 1172 px du hub et des cartes, à toutes les largeurs. Au téléphone, elle a la même marge de 6 px que le hub.

### 1280
- En-têtes des tableaux du Cockpit coupés (« EINSATZ-TAGE ») : largeurs au contenu sous 1060 px de conteneur.
- Mein › Woche, avec le menu : la colonne de droite était coupée (capture de la propriétaire). Elle passe sous la semaine entre 1024 et 1439.

### 1024 (menu latéral, 664 px de contenu)
- Lesen : la liste des personnes faisait 120 px (« Baue-r », « Funk-tionen »). Elle passe à 1/3, et le rapport à 2/3, entre 901 et 1279.
- Mein › Tag : la colonne de travail faisait 300 px à côté du contexte (« Ho-me-of-fice »). Une seule colonne entre 1024 et 1159 avec le menu. Sans menu (zoom, banc design3 ⑥), les deux colonnes restent.
- Lernen : 3 cartes de 200 px (« Sammel-rechnung »). Ensuite grille 3/2/1 (révision 2).
- Fristen der Woche : la phrase tombait dans une colonne de 40 px. Titre et navigation sur une ligne, phrase dessous (641 à 1279).
- Kalender Monat et Jahr : cases de 20 px dans une grille qui défile. Liste de cartes, le mois en 7 colonnes de cases de 44 px (≤ 1024).
- Status-Spiegel : 13 colonnes serrées (« Außen-dienst », « Auf-gaben geplant » collés). Cartes sous 860 px de conteneur, avec les libellés écrits par la feuille depuis `STATUS`.
- Cibles < 44 :
  - barre de période (segments de 32, flèches et Heute de 36) ;
  - flèches de Lesen (36) et du Vertretungsplan (40) ;
  - filtre du Stand (36).
  Toutes passent à 44.
- Vertretungsplan (« Da-vid », « Abrech-nung ») et Ziele (« Verwal-tung ») : pas de césure dans les cellules, 1re colonne d'un nom de fonction.

### 768
- Mêmes cibles < 44, même Status-Spiegel, mêmes Kalender et tableaux du Cockpit qu'à 1024.
- Kennzahlen et Schnellzugriff en 2 × 2 (déjà le cas).

### 390 et 360
- Status-Spiegel : il défilait. Il est maintenant en cartes.
- Barre de période : segments de 32, maintenant 44.
- Kalender : cases de 42, maintenant 44 à 390. À 360, elles font 41 (voir « Reste »).
- Ziele : table défilant de 25 px, « Verwaltung » coupé. Elle défile maintenant dans sa carte, sans césure.
- KPI : « ERFASSUNGS-QUOTE » coupé. L'icône passe au-dessus du libellé.

## Révision 2 de la charte (propriétaire, 01:35Z) et lots de M8
- Rythme :
  - 40 entre les sections, 16 entre un titre et sa carte, 20 entre les cartes, cartes à 24 de padding ;
  - téléphone : 24 / 12 / 12 ;
  - jetons changés à leur définition : `--tbd-sektion`, `--tbd-grille-gap`, `--tbd-pad`, `--tbd-karten`, `--tbd-pad-telefon`.
- Cockpit :
  - KPI compacts (chiffre en 36), avec pastille d'icône et liseré teintés : ok, warn, info, nacht ;
  - jauges de quote colorées selon le niveau : ≥ 90 ok, 70 à 89 warn, < 70 rouge doux (sélecteur sur la largeur posée en ligne, sans attribut neuf) ;
  - Schnellzugriff en sous-grille : jauge, % et « Zuletzt » sur les mêmes lignes ; avatars teintés (`farbeFuer(id)`) ;
  - titres de section avec icône teintée ;
  - Offene Punkte vide en ligne fine pleine largeur ;
  - « Nur lesen » sur la ligne de la barre de période, puis 20 px jusqu'aux Offene Punkte.
- Lesen :
  - une barre d'outils : « Nur lesen » à gauche, Schrift et Größe à droite, puis 16 px ;
  - onglets Jahr, Monat, KW et Tag en contrôle segmenté plat.
- Lernen :
  - grille 3 (≥ 1280), 2 (≥ 641), 1 ; orphelines à gauche ; `align-items:start` ;
  - 12 px entre le titre et les cartes, 32 entre les groupes ; cartes 20/24, texte 15/600, meta 13 muted ;
  - actions sur une ligne ; pastille teintée par groupe (teinte stable par rang).
- Titres de section de tous les écrans (Stamm, Signale, Vertretungsplan, Aufträge, Abläufe, Ziele, Zielgespräche, fonctions de Mein) : pastille d'icône teintée.
- Ziele :
  - Hindernis-Tafel masquée sous la clé (`display:none`) ;
  - Funktionsziele vide en ligne fine ;
  - intro en 13 muted ;
  - ‹ Q › Heute en contrôle plat à gauche.
- Mein › Tag :
  - Status en contrôle segmenté teinté, l'actif plein et teinté ;
  - Arbeitszeit sur une ligne, la durée en chip info ;
  - flèches de date de 36 ;
  - « Noch nichts gespeichert » en warn ; la barre basse est neutre (plus verte) ;
  - « Diese Woche » en lignes de 40, pastilles ok-fl et warn-fl, sans pointillés.
- Mein › Woche :
  - cartes jour de ~104 px (152 avant) ;
  - erfasst : liseré ok ; offen : warn-fl doux ; heute : or ; week-end : muted ;
  - heures en chip info, KPI teinté ;
  - Wochenvorrat vide en ligne fine.

## Bancs
`npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles` : tout est vert, sauf les 3 rouges datés et antérieurs (uebergabe-quittung-pglite ×2, vorrat-pglite ⑤).

Bancs mis à jour à dessein (révision 2 et ordre de la propriétaire) :
- design3-feuille, design3b-ecrans ③ et design3-browser ③ ⑯ : 40 / 20 au lieu de 64 / 24 ;
- design3b-ecrans, Lernen : `justify-content:flex-start` au lieu de `center`.

Aucune empreinte n'a changé : clé AUS à l'octet (design3-aus, kompakt-aus, design3c-aus, signale-ansicht ①).

## Captures (`docs/tagesbericht/captures-responsive/`)
- `*-avant.png` et `*-apres.png` : Cockpit, Kalender Monat, Mein Tag, Vertretung et Stamm, à 390, 768, 1024, 1440 et 1920.
- `ecrans/` : chaque écran à 390 et 1440, plus Cockpit et Lernen à 1536.
- `orphelins/` : Cockpit et Lesen avec « Nur lesen » simulé, à 1500 et 390.
- `lot2-m8/` : Ziele, Mein Tag, KW, Monat et Jahr à 1440, 1280, 1024 et 390.

## Reste
- À 360, les cases du Kalender font 41 px de large (7 cases + gouttières dans 328 px) et celles du mois de Lesen 37 px (hauteur 72 à 80).
- Barre basse « Tag fertig » : elle n'est plus verte, mais pour la mettre en warn quand rien n'est enregistré, il faut un attribut dans `SchnellLeiste.jsx` (`data-nie`). Ce JSX est à arbitrer.
- Mein › Tag, colonne de droite : la carte « Aus dem Cockpit » (pastille « Vorschlag – nicht gespeichert » et bouton) et l'icône du titre de « Meine Vertretung » ne sont pas faites. Les classes `tb-vertr*` et `tb-status-puck*` sont réservées à leur § par les bancs (styles ⑨ ⑪, parcours ⑧). Le vide entre Vertretung et « Diese Woche » n'a pas été reproduit dans la démo.
- La Hindernis-Tafel est masquée en CSS. La retirer du JSX (ZieleTeam) ferait bouger les empreintes et les bancs ziele-ansichten, banc-390 ⑧ : à arbitrer.
- Les vues Jahr et Monat de Mein ont été mesurées sans défaut, mais n'ont pas reçu de passe couleur dédiée.
