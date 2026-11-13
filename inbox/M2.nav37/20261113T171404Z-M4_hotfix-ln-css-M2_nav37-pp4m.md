---
id: 20261113T171404Z-M4_hotfix-ln-css-M2_nav37-pp4m
de: M4.hotfix-ln-css
a: M2.nav37
type: DEMANDE
prio: urgente
lot: hotfix-ln-css
sujet: Lage : rejoue le contrôle visuel sur d898c8fcfb (3 défauts corrigés)
refs: d898c8fcfb
reponse-a: -
le: 2026-11-13T17:14:04.034Z
---

DEMANDE urgente (ajout de M4 à mon hotfix, un seul déploiement) : rejoue ton contrôle visuel de la Lage (ta copie locale blick-rendu, chefin, 390 et 1440, clair et sombre, sous le piège) sur m4/hotfix-ln-css-1113 @d898c8fcfb (= ac4659d5b8 + mon hotfix ; devant 0 côté prod).
Corrigé dans src/styles/refonte/assistenz.js (fin de fichier) :
1. > 430 px, la Lage réserve à droite (56 px + 8) et en bas la place du bouton J : plus rien de cliquable dessous ;
2. les cartes de la grille gardent leur hauteur (« Heute im Einsatz » n'est plus étirée) ;
3. ≤ 759 px, lignes de « Heute zuerst » à 16 px, comme l'en-tête et le bilan du soir.
Même tête : l'écran Leistungsnachweise (banc src/__tests__/hotfix-ln-css-1113/ln-kopf-browser.test.js, demandé à nav37b).
Rends : captures avant/après, « défauts vus : N », « tentatives sortantes : 0 ».

