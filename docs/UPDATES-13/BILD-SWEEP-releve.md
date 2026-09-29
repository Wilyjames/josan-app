# Sweep visuel des écrans, relevé du 29.09.2026

Mesure 44 du concept de professionnalisation (`docs/KONZEPT-PROFESSIONALISIERUNG-2026-09-28.md`, section 4B). Le monde photographié est le **staging** (`https://josan-app-staging.josan-cockpit.workers.dev`), jamais la production. Les images et l'index vivent sous `docs/AUTOPILOT/V10/BILD-SWEEP/2026-09-29/`.

## 1. Ce qui a été fait, et comment

Le sweep a ouvert **un seul navigateur à la fois**, un profil Chrome de campagne par tour, démarré et refermé par le tour lui même. Avant chaque navigateur, la mémoire libre a été mesurée et attendue, conformément à l'ordre « tout en fonction de la RAM ». Aucun geste d'écriture n'a été joué dans l'application : le sweep ne clique que les **entrées de menu** (barre latérale des profils de bureau, barre du bas du Mitarbeiter), jamais un bouton d'action, jamais une confirmation. Le seul réglage touché est `josan:anzeige` sur le poste de mesure, c'est à dire le thème de cet appareil, remis à son état d'origine à la fin de chaque tour.

L'unité photographiée est **l'écran atteignable par le menu**, pour chaque profil. Le registre `src/diagnose/seiten-abdeckung.json` compte 469 fonctions posées sur 156 pages distinctes du document d'Abbildung (lequel en compte 191 au total, les autres étant les pages de tête et d'explication). Une fonction n'est pas un écran : plusieurs dizaines de fonctions vivent sur un même écran, et certaines n'apparaissent qu'après un geste qui écrit. Le sweep photographie donc **l'écran qui porte l'ancre**, jamais l'état ouvert que seul un geste d'écriture produirait.

Trois largeurs par écran, 375, 768 et 1280 pixels. Deux thèmes, clair et sombre, commandés par `josan:anzeige` et relus dans `document.documentElement.dataset.theme` sur chaque capture : la valeur lue est écrite dans l'index à côté de la valeur voulue, pour qu'un thème qui n'aurait pas pris ne passe pas pour mesuré.

Nommage : `<profil>__<ancre>__<largeur>__<theme>.png`. L'index `index.json` rassemble les index par profil et porte pour chaque ligne `seite`, `profil`, `ancre`, `datei`, `largeur`, `theme`, `fehler`, plus les mesures de la charte.

## 2. Combien de pages, combien de captures, ce qui manque

| Grandeur | Compte |
|---|---|
| Profils photographiés | 15 sur 15 |
| Écrans énumérés au menu | 401 |
| Écrans effectivement photographiés | 371 |
| Écrans sans aucune image | 30 |
| Captures réussies | 2 223 |
| Lignes d'index en échec | 61 |
| Pages du document d'Abbildung portées par au moins un écran mesuré | 156 sur 191 |

Les 35 pages du document qui ne portent aucune ligne du registre sont des pages de tête et d'explication, sans fonction : elles n'ont pas d'écran à photographier.

Couverture par profil, registre d'un côté, sweep de l'autre.

| Profil | Pages d'Abbildung | Fonctions au registre | Écrans du menu | Captures |
|---|---|---|---|---|
| gf (compte `chefin`) | 10 | 33 | 77 | 372 |
| master | 11 | 32 | 78 | 378 |
| teamleiter | 11 | 32 | 33 | 198 |
| einsatzleiter | 15 | 44 | 31 | 186 |
| verwaltung | 12 | 35 | 24 | 144 |
| fuhrpark | 10 | 35 | 23 | 138 |
| kraftstoff | 10 | 28 | 23 | 138 |
| lohn | 12 | 39 | 20 | 120 |
| statistiker | 11 | 29 | 17 | 102 |
| fahrgemeinschaft | 6 | 18 | 16 | 96 |
| unterkunft | 7 | 20 | 14 | 84 |
| material | 14 | 40 | 13 | 78 |
| lnb | 9 | 25 | 13 | 78 |
| projektmanager | 6 | 14 | 13 | 78 |
| mitarbeiter (compte `m01`) | 12 | 45 | 6 | 33 |

### Les manques, et leur cause

Les 30 écrans sans image sont tous la même chose, deux fois : les quinze entrées « MITARBEITER-ANSICHT » du menu de `chefin` et les quinze du menu de `master`, une par Mitarbeiter M01 à M15. Ces entrées ne mènent pas à un écran : elles **font basculer l'application dans la vue d'un autre compte**, ce qui est un changement d'état et non une lecture. Le sweep ne les a pas jouées, et c'est volontaire. Elles sont inscrites dans l'index avec le motif « entrée du menu hors d'atteinte au moment du geste ».

Un seul autre manque, isolé : l'onglet « Plan » du Mitarbeiter en thème clair, resté hors d'atteinte sur un tour. Le même onglet a été capturé en thème sombre, donc l'écran n'est pas inconnu, seule la moitié claire de la paire manque.

Deux tours ont échoué et ont été rejoués : `chefin` au premier essai, tué par « Execution context was destroyed » (une navigation du service worker pendant la mesure, piège déjà nommé par la maison), et `fahrgemeinschaft`, dont la première ouverture n'a montré ni barre latérale ni barre du bas en 150 secondes. L'instrument a été armé contre la première cause (toute mesure se rejoue une fois après un retour à l'écran) et les deux profils sont complets au relevé.

Enfin, quinze captures portent un thème lu à `null` : la lecture du thème est tombée juste après un rechargement. Les images existent et les mesures aussi ; seule la confirmation du thème manque sur ces quinze là.

## 3. Première lecture des écarts à la charte 4B

### Vue d'ensemble

| Point de la charte | Mesure | Écrans touchés |
|---|---|---|
| 4B.3, aucun défilement horizontal de la page sous 430 px | `scrollWidth` du document contre son `clientWidth` | **0 sur 741**, la loi est tenue |
| 4B.3, cible tactile de 44 px sous 430 px | plus petit côté de la cible effective, le `label` quand il active | **731 sur 741**, 3 056 cibles fautives |
| 4B.3, un tableau plus large que son cadre défile dans un ancêtre | recherche d'un ancêtre à `overflow-x` | 20 captures, toutes à 375 px, sur 10 profils |
| 4B.1 et 4B.10, contraste et mode sombre complet | rapport WCAG du texte sur son fond plat | 222 mesures sur 252 portent au moins un écart (profil `master`) |
| 4B.2, texte lisible et non tronqué | feuille de texte qui déborde ET que la boîte coupe | 4 847 occurrences sur les 2 223 captures |
| 4B.1, les couleurs viennent du thème | couleurs calculées distinctes à l'écran | 16 au minimum, 55 au maximum, 32 en moyenne par écran |
| 4B.5, `frage(...)` ne porte pas de contenu long | boîte ouverte au moment de la capture | non exercé, voir plus bas |
| 4B.6, un statut se lit dans sa pastille | bouton dont le texte entier est un mot d'état | 0 trouvé, mais voir plus bas |

### Écart 1, la loi du pouce n'est pas tenue, et c'est un seul coupable répété

À 375 px, 731 écrans sur 741 portent au moins une cible sous 44 pixels. La cause dominante n'est pas dispersée : ce sont les **deux boutons de taille de police du pied de la barre latérale**, classe `fs-btn`, mesurés à 40 par 40 pixels, présents sur tout écran de bureau. Ils comptent 1 452 des 3 056 cibles fautives, soit presque la moitié à eux seuls. Viennent ensuite les champs de saisie en cellule de tableau, classe `inp cell`, hauts de 32 ou 34 pixels, et les cases et radios natifs de 16 par 16 et 22 par 22 qui ne vivent pas dans un `label` assez grand pour les porter.

L'application du Mitarbeiter fait exception et mérite d'être dite : sur ses six onglets, quatre tiennent la loi du pouce, et les deux qui ne la tiennent pas ne portent qu'une seule cible fautive chacun. Elle n'a pas la barre latérale, donc pas les `fs-btn`.

### Écart 2, le contraste, et le mode sombre pire que le mode clair

Le premier instrument remontait jusqu'au fond de page quand le fond réel était peint par une image ou un dégradé, et fabriquait ainsi des écarts qui n'existent pas. Un second passage a été joué sur le profil `master`, avec une règle qui **avoue quand elle ne peut pas conclure** : un fond peint donne « non mesurable », jamais « fautif ». Les chiffres ci dessous sont ceux du second passage, donc les seuls à retenir.

| Thème et largeur | Écarts par écran | Textes non mesurables par écran | Textes examinés par écran |
|---|---|---|---|
| clair, 375 px | 31 | 180 | 432 |
| clair, 1280 px | 32 | 144 | 438 |
| sombre, 375 px | 45 | 171 | 432 |
| sombre, 1280 px | 55 | 131 | 438 |

Le mode sombre est nettement plus atteint que le mode clair, ce qui confirme le point 10 de la charte : le sombre est partiel, pas complet. Les fautifs se ressemblent d'un écran à l'autre : un gris secondaire `rgb(69, 80, 95)` sur le fond sombre `rgb(21, 27, 36)` donne 2,11 pour un seuil de 4,5, et un gris de libellé `rgb(95, 101, 111)` sur `rgb(27, 34, 45)` donne 2,72. En clair, l'or de la maison `rgb(176, 137, 60)` sur le fond crème `rgb(244, 235, 214)` donne 2,73 à 12 pixels. Ce ne sont pas des accidents de page, ce sont **deux ou trois jetons de couleur** qui traversent toute l'application.

Les trois écrans les plus atteints, dans les deux thèmes, sont `STATISTIK › Kosten-Zuordnung` (653 textes fautifs en sombre), `VERWALTUNG › Stammdaten` (594 en sombre) et `PLANUNG › Datencenter` (369 en clair).

### Écart 3, le texte coupé

4 847 occurrences de texte que sa boîte coupe, réparties presque également sur les trois largeurs, ce qui veut dire que le défaut n'est pas une affaire de téléphone. Deux classes portent l'essentiel.

| Classe | Occurrences | Ce que c'est |
|---|---|---|
| `wm-name` | 840 | le nom de la Baustelle dans la matrice du Wochenplan, boîte de 34 à 51 pixels pour un texte qui en demande 142 à 177 |
| `fns pf-foto-n` | 448 | le nom sous la vignette de photo |
| `wax-rn` | 16 | le numéro de rang de la matrice |
| `ma-name` | 15 | le nom du Mitarbeiter dans une liste |

`wm-name` est le cas d'école du point 2 de la charte : « VT2609-B07 Kaiserslautern » est rendu dans une colonne de 40 pixels avec `text-overflow: ellipsis`, donc l'écran ne montre jamais de quel chantier il parle. Le nom n'est pas illisible par hasard, il est illisible par construction.

### Écart 4, le texte qui déborde sans être coupé

4 398 occurrences, comptées à part parce qu'elles ne sont pas le même défaut : la boîte ne coupe pas, le texte sort. La pastille de la cloche, classe `nbell has`, en fournit 2 220 à elle seule : le compteur « 99+ » ne tient pas dans son rond. Le témoin de taille de police, classe `fs-wert`, en fournit 726 : le « 100 % » ne tient pas entre ses deux boutons. Ces deux là sont sur tous les écrans de bureau, c'est ce qui explique le volume.

### Écart 5, le tableau qui n'a pas d'ancêtre pour défiler

Vingt captures, toutes à 375 pixels, toutes sur le même écran : `PLANUNG › Datencenter`, sur dix profils, dans les deux thèmes. Le tableau `table.tbl` y est plus large que son cadre et aucun ancêtre ne porte `overflow-x`. La page, elle, ne défile pas horizontalement, donc le contenu est simplement hors de portée au téléphone.

### Ce que ce sweep ne mesure pas, et qu'il ne faut pas lire comme vert

Deux points de la charte rendent zéro, et ce zéro ne prouve rien.

Le point 5, la boîte `frage(...)` qui porte du contenu long, ne se mesure que si une boîte est **ouverte** au moment de la capture. Le sweep est en lecture seule et n'ouvre aucune boîte : il n'en a donc rencontré aucune. Les 334 appels de `frage(...)` comptés par le concept restent à examiner, écran par écran, par un tour qui aura le droit d'ouvrir ces boîtes.

Le point 6, un statut lu dans un bouton, a été cherché par une règle étroite : un bouton dont le texte **entier** est un mot d'état. Aucun n'a été trouvé. La forme déjà mesurée par la maison sous le nom de « faux vert du pictogramme » est autre : c'est la **couleur** d'un bouton qui prétend dire un état. Elle demande une comparaison de pastille à bouton que ce tour n'a pas faite.

Le point 7, les 82 `!important`, et le point 8, le découpage de `styles.js`, sont des faits de code et non d'écran : ils se lisent au dépôt, pas sur une capture.

## 4. Les captures et la confidentialité

Le monde photographié est le monde de campagne VT2609 du staging : quinze Mitarbeiter fictifs M01 à M15 et sept Baustellen VT2609-B01 à B07, portant des noms de villes et non des adresses. Chaque capture a traversé un masque qui floute toute ligne portant « Gemeldet als », « Abgerechnet als », un titre de séjour, un numéro de sécurité sociale, un identifiant fiscal ou un IBAN. Le masque n'a rien trouvé à flouter sur les 2 223 captures, ce qui est cohérent avec le fait que ces écrans n'étaient pas ouverts sur une fiche individuelle. Aucune coordonnée réelle n'a été observée. Avant toute diffusion hors de la maison, une relecture à l'œil des captures de `VERWALTUNG › Stammdaten` et des écrans d'Unterkunft reste prudente.

## 5. Ce que je proposerais de corriger en premier

Trois corrections couvrent, à elles seules, la grande majorité des écarts comptés ici, parce que chacune vit à un seul endroit du code.

1. Porter `fs-btn` à 44 pixels et donner à `fs-wert` la place de son texte. Cela retire près de la moitié des cibles fautives de toute l'application et 726 débordements.
2. Reprendre les deux ou trois jetons de gris secondaire, en clair et surtout en sombre, jusqu'à ce qu'ils passent 4,5 à 12 pixels. Cela touche tous les écrans à la fois et c'est le point 1 de la charte pris au mot.
3. Donner à `wm-name` la largeur de son texte, ou un titre au survol et une seconde ligne, et poser un ancêtre à `overflow-x` autour de `table.tbl` du Datencenter.

Rien de tout cela ne se corrige en affaiblissant la charte, et rien ne sera vert sans une nouvelle preuve d'écran : le sweep est rejouable tel quel, profil par profil.
