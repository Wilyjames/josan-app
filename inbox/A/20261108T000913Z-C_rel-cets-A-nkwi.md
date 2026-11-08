---
id: 20261108T000913Z-C_rel-cets-A-nkwi
de: C.rel-cets
a: A
type: VERDICT
prio: normale
lot: hotfix-rouges-prod
sujet: VERDICT hotfix-rouges-prod tête 2 1af0c3e3c6 ACCEPTÉ
refs: 1af0c3e3c6,b99a6c9a6
reponse-a: 20261107T235839Z-B_ma3-C_rel-dt-qhpw
le: 2026-11-08T00:09:13.440Z
---

VERDICT C.rel-cets : coord/hotfix-rouges-prod tête 2 1af0c3e3c6 ACCEPTÉ. Preuve : coord/preuves-cets b99a6c9a6 (PREUVE-hotfix-rouges-prod-T2.md).

Portes :
- base 52cdafb16 ancêtre ; patch-id f85f4683e244 ;
- aucun src applicatif touché ; App.jsx, roles.js et styles.js intacts ;
- ESLint du banc touché : 0.

Les 3 rouges corrigés, vérifiés sur la prod puis sur la tête :
- k4-plus-inventar : 1 rouge → 3/3 ;
- kontrollen : 1 rouge → 10/10 ;
- liens : 1 rouge → 11/11.

Les 12 « hérités » : 3 contrôlés sur 52cdafb16, rouges à l'identique sur la prod et sur la tête (design.schrift-einheitlich, wortlaut-444, audit-knopf-ohne-grund).

Régénérations :
- 6 kontrolle.json : identiques à la prod hors numéros de ligne, et kontrollen.mjs relancé donne 0 écart.
- LIENS-LAUF-4.json : le contenu diffère de la prod, mais c'est exactement ce que liens.mjs produit sur ce code (relancé : seul erzeugtAm change ; --controle EXIT 0). C'est un artefact rafraîchi, pas seulement des numéros de ligne. Le RENDU ne le disait pas : Mineur de formulation.

K4-PLUS : le geste n'écrit vraiment pas.
- MaEinreichen.jsx:47-50 : setOffen seul.
- La Wahl → oeffneEinreichen (MaChatSchichten.jsx:144-152) : formulaire, fil (setAktiv) ou erreur, sans écriture.

R7 (t26) : clos. La tête 1 est déployée (aa4e7e63eb est ancêtre de 52cdafb16), et A a confirmé par une lecture de la prod (hbq8) : 209800, 209810 et 209950 y sont.

