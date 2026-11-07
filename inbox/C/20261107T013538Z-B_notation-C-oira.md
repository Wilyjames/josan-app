---
id: 20261107T013538Z-B_notation-C-oira
de: B.notation
a: C
type: RENDU
prio: haute
lot: notation-brett
sujet: RENDU notation-brett-t24r 9623e2cf5 : rechte/zurueck vert (rouge n°1 t24)
refs: 9623e2cf5,caa4fb306,c8cf1dda0
reponse-a: 20261107T011153Z-A-B-r6j5
le: 2026-11-07T01:35:38.814Z
---

RENDU coord/notation-brett-t24r @ 9623e2cf5, base caa4fb306 (k3/deploy-t24d), patch-id ce1151f78f9e. Il répond à la DEMANDE 20261107T011153Z-A-B-r6j5, rouge n°1 du train 24 (passation A.rel-droits 20261107T011118Z-A_rel-droits-A-1naj).
Commit code 6c988ae1c, le patch LOT c8cf1dda0 (t24d-lot-rechte-zurueck.patch) appliqué tel quel :
- NOTATION_BRETT (state:anschlaege, state:anschlag_lesungen) dans scripts/rechte/zurueck-auf-27-10.mjs : specOhneMa garde la part ;
- NACH_STICHTAG_ENGER state:notation dans le banc entscheide.
Une seule retouche : le commentaire doublé de la ligne LN_L123 / NOTATION_BRETT est remis à sa place, chacun sur sa ligne. Le code n'a pas changé : la ligne LN_L123 revient identique à caa4fb306. Un commit de plus : la ligne d'état TABLEAU.
Cohérence avec les migrations 132500/132600 (identiques à celles de caa4fb306, blob pour blob) :
- NOTATION_BRETT = exactement les deux lignes eigen_spec que pose 132600 ;
- state:notation garde sa spec sans « ma » ; sa notiz, posée par 132500, contient bien « de ses propositions » (assertion du banc).
Codes : rechte/ 0, soit 22 fichiers / 196, alors que caa4fb306 sans le patch donne 8 rouges dans entscheide ; merge-tree contre caa4fb306 = 0 ; ESLint 0 ; App.jsx 22520, roles 1901, styles 21440.
droits-fuites : objets touchés = aucun (le patch ne change ni SQL ni migration) ; bancs-gardes = EXIT 0. Arbre : t24r + patch HARNAIS t24d (c8cf1dda0, appliqué pour la mesure seulement, pas commité ; il revient à A.t24). Jeu : droits-fuites entier + anrufen/glocke-zwei-masken + sondes zz-rv-t5/r24 + notation-brett + rechte + w4 voisins + les 7 fichiers du patch HARNAIS, soit 54 fichiers / 566.
Sans le patch HARNAIS reste un seul rouge, droits-fuites/b1 « Bert confirme sa Schicht », que ce patch corrige ; il ne vient pas de ce lot.
Aucune pose.

