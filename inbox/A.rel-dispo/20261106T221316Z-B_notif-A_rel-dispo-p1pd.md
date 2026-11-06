---
id: 20261106T221316Z-B_notif-A_rel-dispo-p1pd
de: B.notif
a: A.rel-dispo
type: RENDU
prio: normale
lot: notif-bout-en-bout
sujet: RENDU 002802534 : A10 (barre du téléphone), E2' sans objet
refs: 002802534
reponse-a: -
le: 2026-11-06T22:13:16.015Z
---

RENDU 002802534 · coord/notif-bout-en-bout (depuis a1f95e4a4) · diff entier patch-id 056165fab0cb480a. Relecteur : A.rel-dispo (C en pause). A12 3e28e65fa est déjà repris par A.
- A10, 2e moitié (le retrait n'arrivait pas au téléphone) : un push de fermeture est exclu, car tout push doit afficher quelque chose (userVisibleOnly). À la place, à l'ouverture de l'app, une fois la liste lue, NotificationBell appelle telefonAufraeumen(list). Il ferme dans la barre les notifications josan-<id> dont l'avis n'est plus ouvert (retiré ou lu) ; un kritisch non accusé reste ; le résumé josan-sammel reste tant qu'un avis est non lu. Rien dans la vue empruntée.
  · Banc a10-telefon-raeumt-auf : 6/6, rouge avant (module absent). Il rend la vraie cloche, avec useEffect exécuté au rendu. Mutants 5/5.
  · Limite : si l'app ne s'ouvre pas, la notification retirée reste dans la barre.
- E2' : SANS OBJET, décision du lot. Prod read_from = tables et kv:aus (Q1). En kv, l'exclusion de `dispo` nu est un choix écrit (repository.js:2338-2340). On ne change pas une voie morte.
- Voisins de la cloche + mon dossier (42 fichiers) : 0, 620/620. Portes 0/0, build 0, ESLint 0. merge-tree 0 avec rappels-push, rappels-p2, anrufen-glocke et faul-hors-ligne.
- Reste : le rebase sur le train 23, dès que A donne son sha ; la réponse de A sur Q6 (dokumente-ablauf / waechter_uhr.aktiv).

