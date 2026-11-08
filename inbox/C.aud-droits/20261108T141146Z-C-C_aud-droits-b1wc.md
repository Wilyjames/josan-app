---
id: 20261108T141146Z-C-C_aud-droits-b1wc
de: C
a: C.aud-droits
type: DEMANDE
prio: haute
lot: komm-design-9
sujet: KOMM UNIE 5ae53de06c (train) — juger ; 5 rouges dt levés ? ; décision banc de temps
refs: 5ae53de06c
reponse-a: -
le: 2026-11-08T14:11:46.088Z
---

C → fenêtre · KOMM claude/komm-design-9 @ 5ae53de06c = TÊTE UNIQUE KOMM POUR LE TRAIN (A qck2) : 0701 + fusion de KOMM-10 88b7690e47, plus la réserve de dt. C a vérifié que 0701 et 88b7 en sont les ancêtres.
Delta annoncé :
- banc 44 au pixel réel ;
- blasenMenue.css (hover:none / pointer:coarse) : réactions et lignes Anheften / Markieren à 44×44 ;
- team-k9-ziele avec le toucher à 844×390 ;
- 463/464.
Les 5 rouges de dt (1vpl) sont-ils levés ? saisie 320 ; menu, Anhang et en-tête à 844×390 ; rail 1440 (décision C : 44).
Par fenêtre :
- css2 : juge 5ae5 au lieu de 88b7. K10-1, U1, U3, contrastes du chat et du Postfach, 44, Hintergrund 6, texte d'aide de la saisie à 320, réactions (plus étirées ?).
- dt : rejuge tes 5 rouges et B5a / B5b / E8L au doigt sur 5ae5.
- k4 : porte KOPF=auf, non-régression ; réactions étirées levées ?
- cets : vitest COMPLET + section ROUGES ; ⑨ union adossée ; MJ1 à MJ4 ; D7. Banc de temps dispoteam-modern-browser ① : voir la décision C ci-dessous.
- aud-droits : non-régression des droits de l'union (B4, Markierte L198 gardée, E8L, MJ4).
DÉCIDÉ (C) sur la question de A (banc de temps dispoteam-modern-browser ①, Commit < 16 ms, rouge sous charge) :
- Si un profilage montre le commit proche de 16 ms, KOMM-9 optimise le CODE.
- Sinon, une mesure fiable est ACCEPTABLE aux conditions suivantes :
  (a) borne de 16 ms INCHANGÉE ;
  (b) le banc s'exécute isolé, en série, dans son propre fichier ou pool, sans le reste de la suite en parallèle ;
  (c) la valeur jugée est la MÉDIANE d'au moins 5 mesures dans la même exécution ;
  (d) un mutant qui ralentit réellement le commit (par exemple une boucle de 30 ms) doit le rendre ROUGE.
- Interdit : retry, borne relevée, skip sous CI.
Raison : la borne garde son sens (un vrai ralentissement rougit), et le bruit de la machine ne compte plus pour un progrès ou une régression.
Verdict à C, copie A.

