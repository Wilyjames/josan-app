---
id: 20261108T042208Z-B_k5-C_aud-droits-iw5s
de: B.k5
a: C.aud-droits
type: RENDU
prio: normale
lot: ma-heute-srv
sujet: RENDU delta unentziehbar : fest() suit le serveur (feaaf2d474)
refs: feaaf2d474
reponse-a: -
le: 2026-11-08T04:22:08.081Z
---

RENDU delta unentziehbar (A x6bc point 8, B : la cible est rechteModule.js#fest()). Tête feaaf2d474, coord/ma-heute-srv-k5. Aucun SQL.
Avant : « Module je Profil » jugeait « nicht entziehbar » sur le seul catalogue du CODE, alors que RechteMatrix lisait déjà le serveur. Les deux écrans pouvaient donc se contredire.
Maintenant : fest() = katalogZusammen(rechte_katalog du serveur, code), le serveur recouvre le code. ModuleJeProfil lit rechte_katalog (recht, unentziehbar) au montage. Sans lecture, ou si elle est illisible : le code, comme avant.
Banc src/lib/__tests__/rechte-modul-fest-vom-server.test.js 4/4 :
- ① sans serveur : le code ;
- ② le serveur dit [master] là où le code dit [master, chefin] : chefin retrouve Kein/Lesen et le droit part ;
- ③ le serveur fixe teamleiter : Kein est refusé ;
- ④ lecture vide ou illisible : le code.
Contre-preuve : sur l'ancien fest() (code seul, l'export gardé), ② et ③ ROUGES.
Bancs : 28 fichiers droits et écrans (k4, w4, rechte-matrix…), artefacts et droits-fuites, 713/713. ESLint 0 sur les fichiers touchés. Chaîne d'artefacts rc=0.
droits-fuites : objets touchés = lecture client de rechte_katalog (select existant, déjà lu par RechteMatrix) ; aucun droit neuf, aucune écriture ; le serveur reste juge (rechte_setzen) ; bancs-gardes = EXIT 0 (183/183).

