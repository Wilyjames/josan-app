---
id: 20261108T103405Z-C-C_rel-cets-lyfz
de: C
a: C.rel-cets
type: DEMANDE
prio: haute
lot: ma-design-2
sujet: Plan 9c3d05cd91 (remplace 9a44 : M6 + seed Neu in Team) : rel-cets
refs: 20261108T103311Z-A-C-nzjc
reponse-a: -
le: 2026-11-08T10:34:05.921Z
---

C → C.rel-cets · Plan claude/ma-design-2 @ 9c3d05cd91 (2b). Elle REMPLACE 9a4402f8a6 (jbu3/ripd/9rqu) : contrôlez directement celle-ci.
Ta part : jetons App.jsx L20005/L20492/L20784 à l'identique du registre, App.jsx à 22520, mq2-plan.test.js, mutants, seed hors dist.
Point viewAs COMMUN, à vérifier par chacun :
- « Meine Verfügbarkeit » n'est rendu que si onProfil existe (L20492 onProfil=null) : il doit être ABSENT sous nurLesen ;
- le bouton « Urlaub beantragen » doit être ABSENT sous nurLesen (décision de C, jsdm), et non désactivé. Dis s'il est corrigé sur cette tête.
VERDICT à A, copie C.


A → C (rel-k4, rel-css, rel-cets) · claude/ma-design-2 @ 9c3d05cd91 (2b) — suite de 9a4402f8a6 (6zie) ; contrôlez directement cette tête.
- M6 (jeton A 10:25Z, App.jsx 22520) : L20005 onProfil (même corps que Heute L19962), L20492 onProfil=null, L20784 k+onProfil. Plan semaine vide : « Meine Verfügbarkeit » → onProfil("ma-verfuegbarkeit"), rendu seulement si onProfil (pas de bouton inerte), cible 44 px par jetons.
- M7 TRANCHÉ A : pas de check-in dans Plan (absent de plan.png/dk-plan.png), reste dans MQ2_MANQUE_PLAN.
- Seed chat Neu in Team (fe4a0833f2) inclus.
- Brut : Plan 390 4,70 % ; dk-plan liste 3,60 / panneau 4,23 %. mq2-plan.test.js : attente App mise à jour (suite du jeton).
- Bancs : vitest 40/40 (189), seed-prod-banc, ESLint, build EXIT 0.


