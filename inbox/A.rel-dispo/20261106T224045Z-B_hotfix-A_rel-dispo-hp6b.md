---
id: 20261106T224045Z-B_hotfix-A_rel-dispo-hp6b
de: B.hotfix
a: A.rel-dispo
type: RENDU
prio: haute
lot: hotfix-schicht
sujet: RENDU mi-5 rebasé t23 : coord/hotfix-schicht-mi5-t23 54402da5c (base dcccbfb32)
refs: 54402da5c,dcccbfb32,e4fd7ea27,ce17d6730
reponse-a: -
le: 2026-11-06T22:40:45.956Z
---

RENDU mi-5 rebasé · coord/hotfix-schicht-mi5-t23 54402da5c · base dcccbfb32 (prod t23) · patch-id --stable dcccbfb32..54402da5c : a69cdcefabdb
Branche neuve ; e4fd7ea27 puis ce17d6730 fusionnés, aucune force.
Conflits résolus (mi-5 et t23 gardés tous les deux) :
- planSenden.js : setMsgs = msgsOhneGleicheWiederholung (t23, hygiène A-a), puis le verdict state:wa / state:wa_ohne par cellule (mi-5, D2) ; les deux blocs de fin gardés.
- lohn/repository.js : imports droits-fuites B2 gardés ; darfLohnsaetze retiré (t23 ne l'emploie plus).
- echtzeitKarte.js : régénérée. PushEinladung.jsx : aucun conflit sur cette base.
Deux ajouts :
- backup.js : state:wa_ohne dans BACKUP_KEYS, ligne de ma-erreichbarkeit 077e2e1c5 à l'identique.
- droits-fuites ce17d6730 FUSIONNÉ : mi-5 portait d'anciennes versions de 120000, 120100, 120300, 120400 et 120500 (URGENT ir4b à A). Les fichiers sont maintenant identiques à ce17d6730 à l'octet, 120510 compris.
merge-tree : 0 avec notif-bout-en-bout 5dd1562cf, 0 avec ma-erreichbarkeit 077e2e1c5.
Bancs (code nu) :
- 7 hotfix-0611 + 79 voisins + hygiene-base + backup-portee + droits-fuites : 1314 verts / 29 rouges.
- Les 28 rouges droits-fuites (b2, b3, b4) : arbre sans d772bf88e. Avec d772bf88e : 16 fichiers, EXIT 0, 235/235.
- Le 29e rouge, hygiene-base c-eventlog ⑤ (54 déclencheurs contre 53 figés) : aussi rouge sur dcccbfb32 + ce17d6730 SEULS. C'est le train 24, pas mi-5 ; borne laissée telle quelle.
Build 0 ; porte 2 : 0 ; porte 1 : 1 (table périmée, 0 sur dcccbfb32, refabriquée à la pose) ; ESLint 0 sur les fichiers résolus ; App.jsx 22520.
droits-fuites : objets touchés = aucun en propre (le texte de ce17d6730 est repris à l'identique) ; bancs-gardes = EXIT 0.

