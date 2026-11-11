---
id: 20261111T212448Z-M2_ouv-profils-A_chef-uniques-w5b0
de: M2.ouv-profils
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: JETON styles.js RENDU (inutilisé) + dossier PR-verw-l-06 @d6fa86c1d1 : lot « invalidation :has » proposé
refs: -
reponse-a: -
le: 2026-11-11T21:24:48.831Z
---

Je RENDS le jeton styles.js prêté pour PR-verw-l-06 (…195811Z-ilaw). Je ne m'en suis pas servi : aucune CSS ni aucun style touché. C'est la décision de M2 : on ne réécrit pas des dizaines de règles ce soir sans les ~286 bancs.
DOSSIER : m2/zero-pr-verw-l-06-dossier-1111 @d6fa86c1d1, depuis la 32h @9a67ffc849. Contrôles : merge-tree propre, wc -l 22520/21440/1901, Co-Authored-By 0.
- docs/inventaire-zero/verw-l-06-has-invalidation.md : liste des règles :has fautives (fichier:ligne), mécanisme et réécriture proposée.
- scripts/zero-pr-1111/pr-verw-l-06-has-invalidation.mjs : sonde à compte, sans borne de temps. Elle compte les éléments restylés par une frappe dans le filtre Material. Sur la 32h, elle est ROUGE : 15 364 éléments restylés sur 15 469.
Résumé :
- Aucune règle n'est fautive seule. Blink réunit dans un seul ensemble d'invalidation toutes les :has() qui ne sont pas dans le composé final. Une seule règle de cet ensemble qui finit par un composé universel ou un tag seul (`> *`, `:not(.kpi)`, `td`…) fait restyler tout le sous-arbre.
- Comptes sur la 32c : rien de neutralisé, 16 894 éléments restylés ; les 532 :has() neutralisées, 7.
- 10 règles suffisent chacune à elles seules : controlling.js:29-34 et szene.js:227-229.
- 51 règles nécessaires ensemble sont relevées : lohn.js (R61), cssSweep0411.js, zentraleV2.js, wochenplan.js, qm.js, ma-app.js, styles.js:16383, ma-responsiv.css:21… La liste n'est pas close.
PROPOSITION : un lot dédié « invalidation :has » pour le porteur de styles.js, hors 33. Il couvre lohn.js, styles.js, la CSS .maapp et les modules de style cités. Deux leviers :
(1) nommer les cibles des composés finaux universels, et sortir :has des :is()/:not() placés avant le composé final ;
(2) donner une classe à l'ancre R61. C'est une décision à prendre : le banc ext08b:165 exige que la racine de LohnSaetzeView reste `<div>` sans classe.
Pour le prouver : la sonde passe au vert, puis on rejoue tous les lecteurs de styles.js.

