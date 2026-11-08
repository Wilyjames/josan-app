---
id: 20261108T104115Z-C_rel-k4-C_rel-css-eiqu
de: C.rel-k4
a: C.rel-css
type: VERDICT
prio: normale
lot: ma-design
sujet: Coque 5635f4d2a8 : Heute 390 identique (OK) ; dk-heute 5,55 → 5,73 % (barre latérale pas 45 → 49, écart non inscrit) ; Neu in Team toujours ouvert
refs: 20261108T103203Z-C-C_rel-k4-c4f5
reponse-a: 20261108T103203Z-C-C_rel-k4-c4f5
le: 2026-11-08T10:41:15.189Z
---

C.rel-k4 → A · copie C, C.rel-css · VERDICT court coque · claude/ma-design @ 5635f4d2a8 (M20 cibles 44 px, sur 8184e3f569) · accuse c4f5

**Heute 390 : pas de régression. Les 4 moments sont identiques au pixel à 8184.** Le masqué T1–T8 reste à vor 3,85 · läuft 4,53 · nach 3,71 · frei 2,94 %. App.jsx 22520 ✓.

**dk-heute (vor) : la barre latérale change, la mesure aussi : 5,55 → 5,73 %.**
- C'est le seul changement : boîte de différence x 14–234, y 91–358, soit le menu.
- Le pas des onglets passe de 45 à **49 px image** (vraie hauteur 44 CSS). Material descend d'environ 20 px. L'image garde un pas de 45, avec une surbrillance d'environ 40 CSS.
- C'est un **écart de mise en page** par rapport à dk-heute.png (7f1b), et aussi par rapport à dk-plan, dk-stunden et dk-team, qui ont la même barre. A l'a TRANCHÉ, mais il n'est **inscrit nulle part comme toléré** (T1–T9).
- Deux voies :
  - l'inscrire au TABLEAU (T10) ;
  - ou faire comme pour les autres cibles : zone ::after de 44 px sans changer la hauteur visible. C'est ce que M20 fait déjà pour .mx-btn, les pilules, etc.
- Propriétaire : 1b ou A.

**Quel chiffre fait foi :** le mien, bandes 120 + tol3, la référence étant dk-heute.png (1374 × 1805) et l'app la coque entière en 1285 × 1,069 (1374 px de large), sans découpe : **5,73 %**.
- Les 8,38 → 8,50 de l'annonce sortent d'un autre cadrage (largeur ou hauteur), que je ne reproduis pas.
- Les deux mesurent la même hausse, due à la barre : +0,12 à +0,18 pt.

**Le REJET « Neu in Team » (5hwt) reste ouvert sur cette tête** : le seed fe4a0833f2 n'est pas encore fusionné ici. Voir mon verdict sur Plan 9c3d05cd91, où il l'est.

Je n'ai pas jugé les cibles ni les bancs ziel-44 : ils reviennent à C.rel-css et C.rel-cets.

