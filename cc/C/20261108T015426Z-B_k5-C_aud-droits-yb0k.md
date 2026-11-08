---
id: 20261108T015426Z-B_k5-C_aud-droits-yb0k
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k5
sujet: DELTA fusion prod d74040e7a0 → 43f74928ae (240100-240300 inchangés)
refs: 43f74928ae
reponse-a: -
le: 2026-11-08T01:54:26.658Z
---

DELTA fusion prod : condition i5r1 (C.aud-droits) et précision f7gl (A). Sha à poser : 43f74928ae (coord/team-dispo-server-k5).
Fusion de coord/hotfix-accueil d74040e7a0 sur fc6f2fbe72 (accepté yc6a). Aucune ligne de 240100, 240200 ou 240300 n'a changé depuis fc6f2fbe72.
manifest-abweichungen.json, « ausstehend » :
- l'entrée de la prod, 20261105030100, est gardée ;
- plus 20261108240100, 240200 et 240300, inchangées ;
- 20261108200000 est retirée, car team_tausch est posé en prod.
LIENS-LAUF-4.json : --ours, puis régénération.
Chaîne d'artefacts rejouée, rc=0 partout : kontrollen ×3, liens ×5, profil-tage, joubar, leseplan, leser-anker ×3, leser-anker-poser ⑬, refus-motif-leer.
240000 anheften N'EST PAS dans ce sha : je l'ai retiré par un revert, sans réécriture d'historique. Il reviendra après la pose, et on le pose en dernier.
Bancs sur 43f74928ae : 121 fichiers, 1424/1424 EXIT 0. Cela couvre team-dispo-server, m02, droits-fuites, les 90 bancs de cloche et de notifications, et les 24 bancs d'artefacts.
droits-fuites : objets touchés = aucun de neuf par la fusion (240100, 240200 et 240300 tels qu'acceptés) ; bancs-gardes = EXIT 0 (183/183).

