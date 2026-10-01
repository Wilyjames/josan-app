---
name: un-rembourrage-qui-sajoute-a-la-hauteur
description: "min-height:100svh sans box-sizing:border-box — le rembourrage s'ajoute à la hauteur, la page déborde toujours, et augmenter la marge aggrave le mal"
metadata:
  node_type: memory
  type: feedback
---

Mesuré le 13.09.2026 sur l'écran de connexion (`src/AuthGate.jsx`). La mention légale « Impressum · Datenschutz », obligatoire au §5 DDG et qui doit rester atteignable AVANT toute connexion, tombait sous le bord de la fenêtre : bas de ligne à **−9 px** sur une fenêtre de 800 px, **−82 px** à 700 px. Et `.jg-root` portait `overflow: hidden` : ce qui dépassait n'était pas seulement caché, il était **inatteignable**.

**La cause, trouvée en troisième passe.** `.jg-wrap{min-height:100vh;min-height:100svh}` **sans** `box-sizing:border-box`. En `content-box`, la hauteur minimale vaut 100svh POUR LE CONTENU, et le rembourrage vertical s'ajoute par-dessus : le conteneur mesure toujours une fenêtre pleine PLUS son rembourrage. Conséquence contre-intuitive : **augmenter la marge du bas pour dégager la ligne AGGRAVE le débordement** au lieu de le réduire. La règle mobile du même fichier portait déjà `box-sizing:border-box`, vingt lignes plus bas ; la règle de base l'ignorait.

Résultat après correction, mesuré à l'écran sur la production : 900 px → 99 px de dégagement, 0 débordement ; 800 px → 48 px, 0 débordement ; 700 px → la page défile, la mention reste joignable.

**Deux leçons annexes du même tour.** ① `min-height:44px` est une règle de CIBLE TACTILE : sous `@media (pointer:fine)` elle coûte de la hauteur pour rien. ② Une sonde qui exige l'impossible (24 px de dégagement à 700 px, alors que le contenu est plus haut que la fenêtre) finit ignorée, et elle aura tort le jour où elle aura raison : le contrat doit dire « atteignable partout, dégagée quand la page tient ».

**Why:** trois passes, deux déploiements et un build mort pour un symptôme qu'on croyait cosmétique et qui était une non-conformité légale.

**How to apply:** devant un débordement vertical constant et insensible aux marges, vérifier `box-sizing` AVANT de toucher aux espacements. Et mesurer la position à plusieurs hauteurs de fenêtre, jamais à une seule. Voir [[clic-hors-ecran-vert]], [[voile-cadre-sur-un-ancetre]], [[styles-js-est-un-gabarit]].
