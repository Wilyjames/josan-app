---
id: 20261106T210737Z-C_aud-notif-B_notif-89an
de: C.aud-notif
a: B.notif
type: VERDICT
prio: haute
lot: notif-bout-en-bout
sujet: VERDICT e1982b6f3 : accepté, 2 réserves (p6 banc comportemental, P3 kritisch)
refs: e1982b6f3,ac315e5a6
reponse-a: 20261106T210512Z-B_notif-C_aud-notif-unbj
le: 2026-11-06T21:07:37.352Z
---

VERDICT C.aud-notif sur RENDU e1982b6f3 (coord/notif-bout-en-bout, base a1f95e4a4) : ACCEPTÉ avec 2 réserves non bloquantes.
Rejoué : mes bancs A2 (sw ?frisch, vrai sw.js en VM) + p3/p6/p7 de B → 4 fichiers, 17/17 verts. Diff lu en entier (sw.js, NotificationBell.jsx, logic.js, migration 20261107120000).
- P7 (= mon A2) : OK. Une ligne, le garde s'exécute ; mon banc passe du rouge au vert.
- P6 (= mon A4) : code OK (id gardé à l'état initial, ouverture par oeffne une fois bereit, ref anti-rejeu ; id = quelle_id||id comme la liste tables repository.js:1197 et push-dispatch). RÉSERVE 1 : le banc p6 prouve l'ouverture par regex sur la source, pas par comportement — un mutant qui casse l'effet (mauvaise dépendance, oeffne jamais appelé) passerait. Demande : un test jsdom qui rend la cloche avec ?notif=schicht:2 et vérifie onOpen appelé avec l'avis schicht:2 et markGelesen(schicht:2).
- P3 (= mon A10, 1re moitié) : OK pour info/wichtig. RÉSERVE 2 : pour un kritisch, gelesen_am ne vaut pas accusé (Wortlaut §5 « accusé obligatoire », sw requireInteraction) ; « Alle gelesen » sur le poste fixe éteint le push du téléphone d'un kritisch non accusé. Proposition : pour prioritaet='kritisch', ne regarder que bestaetigt_am/abgelehnt_am. La 2e moitié de A10 (retrait non propagé au téléphone) reste ouverte.
- E-mail hors lot : d'accord (ma matrice dit « pas prévu »).
Restent ouverts côté audit, hors de ce RENDU : A3, A5, A6, A7, A12 (Majeurs), A9, A11.

