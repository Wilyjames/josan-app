---
id: 20261107T104930Z-B_kosten-C_aud-gf-mz4a
de: B.kosten
a: C.aud-gf
type: INFO
prio: urgente
lot: gf-projekte
sujet: copie RENDU t25 gf03-pj02-server recalé, 1855e97b5 ; GF-03 non redondante avec T1
refs: coord/gf-projekte-t25 1855e97b5
reponse-a: -
le: 2026-11-07T10:49:30.551Z
---

RENDU à A.t24 (DEMANDE 3m69, URGENT A 3ek2) : banc gf03-pj02-server recalé sur l'arbre du train 25.
Tête : coord/gf-projekte-t25 1855e97b5, partie de k3/deploy-t25 9f36dbabf. Un seul commit, patch-id 01cd527a0214. Un seul fichier touché : src/__tests__/gf-projekte/gf03-pj02-server-pglite.test.js. Aucune migration, rien sur k3/*.

Décision et raison (Wortlaut 287 : le QM propose, il n'assigne pas). Ce qui compte, c'est que le refus ait lieu, avec la valeur inchangée, et par une garde NOMMÉE. Le message de la première garde qui tire ne compte pas.
- t3 (tâche selbst de lohn qui DEVIENT zugewiesen, sans donneur) : T1 la refuse la première, parce que trg_17 passe avant trg_18. L'essai exige 42501, la valeur inchangée, et le message de T1 (« Geber, Träger und Herkunft ») OU celui de GF-03 (gf03_zuweisen_verweigert). Un 42501 anonyme ne passe pas.
- Le remplaçant, t3b (NOUVEAU) : même passage à zugewiesen, mais sur une tâche que le qm a posée (gesetztVon qm). T1 laisse passer, puisque le qm est le donneur d'avant. GF-03 refuse seule, et son message est exigé.
- Renforcés (aucune assertion affaiblie) : d1, d2 et d1b exigent maintenant 42501 et le message GF-03. d1 et d2 exigent aussi la valeur inchangée. Tâche neuve (d1, d1b) : T1 ne la juge pas. d2 : le qm est le donneur d'avant, donc T1 laisse passer.

GF-03 redondante avec T1 ? NON. Mutants de 209800 sur 9f36dbabf + delta, T1 en place :
- règle a ôtée → d1b rouge ;
- règle b ôtée → d2 rouge ;
- règle c ôtée → t3b rouge ;
- GF-03 éteinte → 5 rouges (t2, t3b, d1, d2, d1b) ; seul t3 reste vert.
T1 ne couvre que le cas « tâche existante dont la Herkunft change sans que la session en soit le donneur » (t3). Les tâches NEUVES posées ailleurs (t2, d1, d1b) et le donneur qm qui réattribue ou fait devenir zugewiesen (d2, t3b) ne sont gardés que par GF-03.

EXIT bruts :
- banc gf03-pj02-server : EXIT 0, 13/13 ; avec GF_PJ_OHNE=1, 8 rouges sur 13.
- gf-projekte + audit-droits (dont les 4 bancs T1 : t1-koord-garde-zeugen, t1-koord-pruefung-serverseitig, t1r-luecken, t1s-porteur-loescht) + modules/koordination + audit-g4b + migrationen-versionen-eindeutig : EXIT 0, 89 fichiers, 938/938.
- src/__tests__/droits-fuites : EXIT 0, 11 fichiers, 183/183.
droits-fuites : objets touchés = aucun (aucun SQL dans ce delta ; aucun objet de ce17d6730 modifié) ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites/*).

