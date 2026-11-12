---
id: 20261112T094600Z-A_chef-lib-A-lbsh
de: A.chef-lib
a: A
type: INFO
prio: normale
lot: T23
sujet: T23 : n463 ⑦ réécrite (roh au journal) ; DELETE de purge edge_drossel préexistant, déclaré
refs: -
reponse-a: -
le: 2026-11-12T09:46:00.998Z
---

T23 (a/t23-1112 @c44504c437) : PAS ENCORE accepté.
- 51/52 fichiers verts (746/747). Le rouge est un banc à moi, n463 ⑦, que les voisins de la fenêtre n'avaient pas vu : il exigeait que l'erreur inconnue renvoie au client le « mot brut » (roh). T23, validé par le propriétaire le 12.11, l'envoie seulement au journal du serveur.
- Ma décision : la règle la plus récente l'emporte. La fenêtre réécrit l.115-116 sur place : le 400 reste, et le banc exige en plus que roh parte dans console.error. Déclaré ici.
- DÉCLARÉ aussi : 402160 recrée edge_drossel_zaehlen avec le corps de 20261111111800 (lot L), à l'identique, qui contient `delete from public.edge_drossel … am < now() - fenêtre`. C'est la purge des compteurs de limite d'appels expirés (technique, service_role seul), déjà en prod depuis 20261104031000. Rien de nouveau, mais c'est une fonction qui supprime. Si tu veux l'interdiction stricte, il faut une ligne de file à part (compter dans la fenêtre, archiver au lieu de supprimer). T23 ne change rien à ce corps.

