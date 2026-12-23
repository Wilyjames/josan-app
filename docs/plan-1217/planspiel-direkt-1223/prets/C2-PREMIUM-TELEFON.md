# C2-PREMIUM-TELEFON : le Planspiel dans la main (23.12.)

Fichiers : `seite/stil-zz4-telefon.css`, `seite/blatt.js` (la feuille). Images avec les données inventées : `captures/premium/telefon-*`.

## Inventaire (38 écrans à 390×844 et 360×740, 768×1024, 844×390), version f4778fa1
| # | Ce qui n'allait pas | Où | État |
|---|---|---|---|
| 1 | La page est un rouleau de 1 200 à 9 700 de haut (390 et 360) : la ville part vers le haut dès qu'on lit, les quatre modes aussi | les quatre modes, les maisons, Einstellungen, Kosten | **fait** : la page ne défile plus, la ville reste, la feuille défile |
| 2 | Le bouton plein est posé sur le texte | tous les écrans avec `.haupt` | **fait** : il a son propre fond, le texte s'efface au-dessus |
| 3 | Les quatre modes sont tout en haut, hors du pouce | partout | **fait** : en bas, 56 de haut |
| 4 | L'état tient sur trois lignes de 10 | tête, mode Jetzt | **fait** : un point, un mot, « Stand 14:03 » ; le reste en touchant |
| 5 | Les outils couvrent le coin de la ville | carte | **fait** : une ligne sans boîte, dans le ciel de la ville |
| 6 | « Ebenen » : 5 lignes visibles sur 17, couvre la barre du temps | Ebenen | **fait** : feuille du bas |
| 7 | Les fenêtres sont au milieu, la croix change de place | 14 fenêtres | **fait** : feuille du bas, titre et croix fixes, le doigt la ferme |
| 8 | Texte qui sort de sa carte, mots cassés | profils et recherche à 390 | **fait** par MENUES, revu à 360 |
| 9 | Doigt sous 44 | partout | fait pour la tête, les outils, les cas, les pièces, la Tour ; puces et bascules : **fait** par MODI et MENUES |
| 10 | Maison : titre écrit deux fois, dessin de 90 de haut à 360 | maisons, Einstellen | **fait** : le titre est dans la feuille, le dessin prend la place |
| 11 | La page dépasse en largeur (362 pour 360) | Kosten à 360 | **fait**, revu à 360 |
| 12 | 768 : l'état recouvre « Vorschau », « JOSAN » est coupé | tête | **fait** : même forme qu'au téléphone |
| 13 | La ligne de version est posée sur le texte | bas de l'écran | **fait** : à la fin de la feuille |
| 14 | Couché : la ville fait 150 de haut, la fiche est invisible | tout en couché | **fait** : la ville à gauche, la feuille à droite |
| 15 | 8 puces sur 5 lignes avant le contenu | Einstellungen | **fait** par MODI, revu à 360 |

## La feuille (`seite/blatt.js`)
Trois hauteurs : une ligne (titre et bouton), la moitié, presque tout. On la tire par la poignée ou par son contenu ; grande, le contenu défile, et tirée vers le bas depuis le haut elle redescend. Un toucher sur la poignée, ou les flèches du clavier, font pareil. Un nouvel endroit (maison, Einstellen, Tour) la ramène à la moitié : on voit la ville ou la maison. La hauteur choisie reste quand les données changent.
Au-dessus de 950 de large, rien ne change.

## Décisions prises
- Sous 950 de large et debout, tablette comprise : la même forme qu'au téléphone. Couché (520 de haut au plus) : la ville à gauche, la feuille à droite, les modes restent en haut (la hauteur manque).
- « Ohne Handeln » et les autres textes restent ; « noch nicht passiert » et « nichts wird geändert » aussi. À 360, « Tour » n'a plus que son triangle (le nom reste pour les lecteurs d'écran).
- La bande des neuf moteurs (C2-MOTOREN-VORNE) tient sur une ligne de 44 : le point, le nom, le nombre. Le reste de la phrase est lu par les lecteurs d'écran et s'ouvre en touchant. Couché, elle ne prend que la largeur de la ville.
- Une seule limite « téléphone » pour les fenêtres : 950 au lieu de 740 dans `menues.js` et `stil-zz2-menues.css`, sinon la tablette debout avait des fenêtres flottantes sous une tête de téléphone. J'ai retiré mes propres règles en double.
- « Dein Platz » ne se pose plus sur les chiffres (`teile/a3-karte.js`).
- La courte annonce passe au-dessus de la tête : plus bas, elle couvrait la première ligne de la feuille ouverte.
- Épreuve 15 : « la maison est sous l'en-tête » cherchait les quatre onglets en haut. Elle vérifie maintenant, s'ils sont en bas, que la maison finit au-dessus d'eux.

## Preuves
- Tourner le téléphone (390 × 844, couché, retour) : le cas, la maison, le moteur, la Vorschau, le plein écran et la recherche restent les mêmes, et le défilement aussi.
- Vrai glissement du doigt à 390, 360 et couché : sur la ville, elle bouge et la page ne roule pas ; sur la feuille, la feuille monte (debout) ou son contenu défile (couché). La carte ne retient donc plus la lecture.
- Tête e8750a25a5a : 03 15/15, 04 24/24, 08 95/95, 28 71/71, 30 8/8, 17 24/24 à 1440 ; `pruefen-direkt` 130/130 à 1440 (juste avant deux retouches de style).
- Tête réunie avec MODI et UEBERBLICK (0ec9a466647) : 31 156/156, 15 36/36 à 390 et 54/54 à 1440, `pruefen-direkt` 78/78 à 390. Avant l'arrivée d'UEBERBLICK : 17 24/24, 08 95/95, 28 69/69, 30 8/8.
- Rouge avec et sans mes changements : 07 (77/78, « Vorschau auf einen Blick : keine internen Wörter »), `pruefen-gesten` à 1440 (« die App bekommt einen Ort », s'arrête là).
- Après réunion avec MENUES, GRUND, Tasten et MOTOREN-VORNE : 31 156 sur 156, 28 69 sur 69, 30 8 sur 8, 15 36 sur 36.
- Nouvelle épreuve `abnahme/test-31-blatt.mjs`, avec de vrais mouvements de doigt, à 360, 390 et 768 : 156 sur 156.
- Épreuve 15 : 36 sur 36. Épreuve 17 (doigts, debout et couché, avec et sans plein écran) : 24 sur 24.
- Vitesse, processeur freiné 4 fois, défilement du contenu : image médiane 33 ms avant, 17 ms après ; 95 % des images sous 50 ms avant, 17 ms après. Tirer la feuille : médiane 17 ms.
- Épreuve 06 : elle s'arrête sur la même erreur avec et sans mes changements (l'exemplaire inventé n'a pas ce qu'elle cherche).

## Suite, 23.12.2026, 15:35 : la tête du téléphone
- Sans liaison, la page écrit « Keine Verbindung » et « Letzter Stand 14:03 », sans rien toucher, aussi dans Verlauf, Simulation et Vorschau. Avant : seulement « Getrennt », et rien en mots dans les autres vues. Pour la place, le bouton Tour perd son mot ; à 380 et moins il disparaît le temps de la coupure (il reste dans Ebenen).
- La date de la copie ne touche plus le bouton Tour (« 22.12., 14:03 »), et le petit rond est devant « Kopie ».
- Verlauf : la ligne « Zurück zu Jetzt / Diese Schicht ansehen » était repoussée au bout du texte depuis la réunion de 15:09 ; elle reste de nouveau en bas.
- Épreuves : neuve `test-37-netz-weg` 6/6 (360, 390) et 3/3 (1440) ; à 390 : 31 156/156, 26-tage 16/16, 36 23/23, pruefen-direkt 78/78. Dans `pruefen-direkt.mjs`, le mot attendu au téléphone passe de « Getrennt » à « Keine Verbindung ». `test-31` accepte la ligne calme du Verlauf à la place du bouton plein.

## 23.12., 17:00 à 18:00 : la page gelée à 360 et 1906, et le doigt

**Page gelée 18350d405ee.** Les 64 épreuves ont été jouées à 1906 × 881 et à 360 × 780, données d'exemple. Trois défauts de la page, tous à 360, réparés sur le bus :

| Défaut | Réparé par |
|---|---|
| « Engpass » disparaissait de la tête | 24d450411fa |
| « Der Weg der Stunde » dépassait de 23 px : le nom du Bahnhof est maintenant au-dessus de ses cinq nombres | 14d39e19295 |
| le signe de ton propre lieu touchait le mot « als Nächstes » | acfb3d87ca9 |

Reste à 320 : ce signe peut encore toucher un mot (4 cas sur 24). Pas réparé.

**Le doigt.** Nouveau : le bouton s'allume dès que le doigt est posé (`blatt.js`, classe `.druck`), avant que la nouvelle vue soit prête. Dans le panneau il attend 45 ms, pour que rien ne clignote quand on fait défiler. Épreuve : `test-52-finger-antwort.mjs`.

Temps du lever du doigt jusqu'à l'image suivante, 360 × 780, processeur ×4, Chromium sans carte graphique, un à trois essais par geste (± 50 ms) :

| Geste | ms |
|---|---|
| Verlauf | 150–300 |
| Simulation | 280–300, jusqu'à 490 la première fois |
| Vorschau | 190–300 |
| Jetzt | 150–340 |
| ouvrir une maison | 215–310 |
| Vollbild, dans les deux sens | 295–330 |
| Legende | 230–255 |
| Suche | 185–200 |
| « In Gefahr » | 160–190 |
| ouvrir une fiche, Profil | 136–144 |
| Ebenen, Menü, panneau | 56–112 |

Ouverture jusqu'à la ville : 1,7 à 1,9 s, sans le réseau de l'app. Rien n'a été mesuré sur un vrai téléphone. Les causes sont chez C2-UEBERBLICK, qui corrige les clics.

Essai sans gain, à ne pas refaire : garder les quatre boutons de mode au lieu de les redessiner. Le calcul de la page se fait alors une ligne plus loin.
