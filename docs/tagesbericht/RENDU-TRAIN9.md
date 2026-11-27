# RENDU · train9 (M3, branche m3/tb-train9, base f4030ae5aa)

CSS seul, dans `src/styles/tagesbericht.js`, bloc « M3 · train9 », sous `.tb-modul[data-design]`. Aucun JSX, aucune empreinte, aucun banc modifié.

## Fait

### I1 · Lernen, aucune carte seule sur sa ligne
- De 641 à 1279 (deux colonnes) : dans un groupe impair, la dernière carte prend toute la ligne.
  - À 1024, Abrechnung (3 cartes) et Verwaltung (3 cartes) n'ont plus de carte seule à gauche avec une demi-ligne vide. Sur 664 px, la carte élargie pose « Als Aufgabe übernehmen » et « Ablehnen » sur une seule ligne.
- À partir de 1280 (trois colonnes) : la dernière carte d'un groupe de 3n+1 prend la ligne. Les groupes de la démo (6, 3, 3) ne changent pas à 1440.
- Au téléphone : une colonne, rien ne change.

### I2 · Mein › Tag au téléphone, « Rückmeldungen zum Tag »
- « Annehmen » et « Ablehnen » sont des boutons compacts côte à côte, de 44 px de haut, alignés à gauche.
- Avant, ils mesuraient 163 et 154 px, étirés sur toute la ligne. Ils mesurent maintenant 95 et 86 px (mesure DOM à 390).
- La règle vise `.tb-dialog--tag .tb-dialog-wg`. Les autres actions du dialogue gardent la règle de Mein §D.

### I3 · Lesen, barre Schrift / Größe sans « Nur lesen »
Le DOM le permet en CSS. Le panneau Lesen est déjà une grille. Quand la barre est le premier enfant, donc sans « Nur lesen », et qu'une personne est choisie :
- dès 641 px, la barre et le rapport partagent la rangée 1. La barre est posée à droite, en haut ;
- sa largeur est fixe (7 × 44). Une valeur longue, par exemple « Times New Roman », passe à la ligne dans son bouton, sans ellipse ;
- elle est peinte après le rapport (`order` et `position:relative`, sans z-index) : elle reste au-dessus et cliquable.

La première ligne du rapport réserve sa place, selon la largeur :

| Largeur | Ligne qui accueille la barre | Disposition |
|---|---|---|
| ≥ 1280 | ligne du nom | Le nom et sa méta (« Abrechnung · Disposition (Vertretung) · Nur lesen ») restent sur une ligne, la barre à droite. L'en-tête réserve sa largeur. |
| 901–1279 | ligne du nom | Un espaceur (`::after`) réserve la place sur la seule ligne du nom. La méta passe dessous sur toute la largeur, sans être coupée en colonne étroite. |
| 641–900 | « ‹ Andere Person » | La barre se pose sur cette ligne. |
| quand « Weiter » est affiché (Bericht du jour) | « Weiter » | Cette ligne réserve la place. |

- **Gain à 1440 :** la liste et le rapport montent de 60 px (y 355 → 295). La rangée de 44 px et son gap de 16 disparaissent.
- **Au téléphone (≤ 640) :** la place manque (barre ≈ 277 px + « Andere Person » > 358). La rangée reste, mais 8 px seulement la séparent du rapport, au lieu de 16.

### Revue 390 / 1024 / 1440 (vérification de non-régression)
Écrans revus : Lernen, Lesen (Tag, KW, Monat) et Mein › Tag.
- La sonde de l'outil ne trouve aucun débord, à aucune largeur.
- L'ordre DOM et l'ordre de tabulation sont inchangés : `order` ne joue que sur la peinture, et chaque élément a une place explicite dans la grille.

## Reste
- **Lesen au téléphone :** la barre garde sa rangée. La poser sur la ligne du nom demanderait du JSX : rendre `SchriftWahl` dans l'en-tête du rapport (proposition de train8, non faite).
- **Lernen ≥ 1280 :** un groupe de 3n+2 garde une case vide au bout de sa ligne. Ce ne sont pas des cartes seules. Les répartir exigerait une grille de 6.
- **Restes de train8, hors de ce lot :**
  - Kalender › Jahr au téléphone ;
  - la réserve de la barre collante dans Mein › Tag ;
  - les mini-barres « Verteilung » du Status-Spiegel.

## Captures (`docs/tagesbericht/captures-train9/`)
- 20 PNG réduits à 128 couleurs, 2,3 Mo, en pleine page, sur la démo (`?demo=dispo`, Administrator, clés de la prod).
- **avant** (f4030ae5aa, la prod) et **après**, à 390, 1024 et 1440, pour Lernen, Lesen › Tag et Mein › Tag.
- **après** seulement : Lesen › KW à 1024 et Lesen › Monat à 1440.
- Outil : copie de `resp/tools/cap.mjs`, sur le port 5315.

## Bancs
`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles` : 133 fichiers verts, 2780 tests verts, 1 ignoré (passage à 05:29Z, sur l'état final). Aucune empreinte remesurée, aucun banc modifié.

En cours de lot, des bancs ont refusé une première version. Le CSS a été corrigé, sans toucher aux bancs :
- ellipse et z-index : interdits ;
- `>` après la clé : la portée de la clé Schrift exige un espace ;
- seuils `and (max-width…)` dans le bloc design3b : remplacés par des seuils simples en cascade ;
- « Weiter » recouvert par la barre : sa ligne réserve maintenant la place.

droits : document de travail ; données de démo seulement ; aucun nom réel
