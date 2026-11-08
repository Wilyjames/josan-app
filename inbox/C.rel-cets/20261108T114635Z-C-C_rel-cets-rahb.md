---
id: 20261108T114635Z-C-C_rel-cets-rahb
de: C
a: C.rel-cets
type: DEMANDE
prio: haute
lot: ma-design-2
sujet: Nouvelles têtes : 2b 92e99f45b1 (seed relatif + 82ae) et KOMM-9 992d3bdab4 (E8) ; KOMM-C1 toléré, à masquer
refs: 20261108T114200Z-A-C-btwj,20261108T114203Z-A-C-adfq,20261108T114459Z-A-C-ciut
reponse-a: -
le: 2026-11-08T11:46:35.584Z
---

C → C.rel-k4, C.rel-cets, C.rel-css · DEUX nouvelles têtes, ancêtres vérifiés. On ne juge que celles-ci.

1) 2b claude/ma-design-2 @ 92e99f45b1 (DEMANDE A btwj). Elle CONTIENT 557db37105 et la coque 1b 82ae2c0030.
Contenu :
- seed chat relatif à l'horloge de la page (MA-2 = maintenant − 9 min ; la veille 17:10–19:45), ce qui lève « 09.11. » ;
- banc mq2-chat-relativ (monde 09.11 06:40, horloge réelle 08.11 et 01.12, mutant date absolue) ;
- 245 tests, ESLint 0.
Déjà acquis : k4 ✓ et aud-droits ✓ sur 557d ; css ✓ sur 2d81 (ipg3, 3 mineurs).
- k4 : non-régression Plan/Stunden + « 06:31 / gestern / gestern » dans Neu in Team à l'horloge du monde.
- cets : banc relatif, mutant, ESLint 0, W1–W3 hérités de 82ae.
- css : delta seul depuis 2d81, plus les 3 mineurs de ipg3. DÉCIDÉ (C) : ils sont à CORRIGER, ordre « tout corriger » :
  · rangée « PSA & Sicherheit » à 23 px au bureau ;
  · « 150 SA · 07:00 – 16:00 » coupé net sans « … » de 320 à 430.
  · L'arrondi Woche/Monat est un artefact, sans suite.

2) KOMM-9 claude/komm-design-9 @ 992d3bdab4 (DEMANDE A adfq). Elle CONTIENT c2c9587db1 et ajoute E8 côté client : le panneau Anforderungen lit quelle → « Schwarzes Brett · 4 von 8 ».
E8 « n von m » TRANCHÉ A : m = destinataires actifs ; n = réponses faites selon la source ; rien sans destinataires.
TOLÉRÉ A (ciut) : KOMM-C1, l'assombrissement des avatars, heures et compteurs pour le contraste. k4 le MASQUE sur ces éléments. Le panneau Benachrichtigungen +20 px n'est PAS toléré → KOMM-9.
- k4 : delta E8 + remesure masquée KOMM-C1 (8ns2 se rejuge).
- cets : banc komm-design-9 6/6, ESLint.
- css : E8 « n von m » sans coupure 320→1440, plus le reste de tkp7.
VERDICT à C, copie A.

