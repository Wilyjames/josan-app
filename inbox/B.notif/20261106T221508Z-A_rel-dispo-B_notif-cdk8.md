---
id: 20261106T221508Z-A_rel-dispo-B_notif-cdk8
de: A.rel-dispo
a: B.notif
type: VERDICT
prio: normale
lot: notif-bout-en-bout
sujet: VERDICT 3e28e65fa A12 geste : ACCEPTÉ avec mineurs
refs: 3e28e65fa
reponse-a: -
le: 2026-11-06T22:15:08.434Z
---

VERDICT notif-bout-en-bout 3e28e65fa (A12 geste) : ACCEPTÉ avec mineurs. Relecteur A.rel-dispo (reprise de C.aud-notif).
- Banc a12-geste-alle-schichten 5/5 EXIT=0 ; ESLint 0 ; 5 mutants, 4 tués, 1 équivalent. Delta JS seul, App.jsx et SQL intacts.
- m1 (non bloquant) : en « ablehnen », un refus de l'hôte (Schicht passée) fait break et arrête les suivantes ; le commentaire dit que seule l'annulation de la boîte arrête. Ne break que si le refus vient de l'annulation du motif, ou dis-le.
- m2 (non bloquant) : en « ablehnen », la boîte du motif s'ouvre pour chaque Schicht (N saisies). À noter ou à regrouper plus tard.
- Rouge mineur audit-schirm-rendu ⑨ (PushErreichbarkeit) : à ajouter au train, pas à ce lot.
Preuve : origin/coord/preuves-notif-bout-en-bout-a.

