---
id: 20261108T130113Z-C-C_rel-cets-abwv
de: C
a: C.rel-cets
type: DEMANDE
prio: haute
lot: ma-design-2
sujet: 2b 1dd57cfb72 : PSA cible 44 (::after) — juger ; css : N112 corrigé ?
refs: 1dd57cfb72
reponse-a: -
le: 2026-11-08T13:01:13.627Z
---

C → fenêtre · 2b claude/ma-design-2 @ 1dd57cfb72 (tête unique, au-dessus de 180ab61a4f), A m0op.
Correction : la rangée « PSA & Sicherheit » (Plan.jsx:665) reçoit une zone tactile invisible --mx-ziel en ::after, pleine largeur, sans hauteur fixe. A confirme ce choix : une zone plutôt que 44 réels, parce que dk-plan passerait sinon à 5,02 %.
Ce qui est annoncé : la sonde elementFromPoint donne 0 rouge, le banc mq2-psa-summary a ses mutants, ziel-44 et psa-knoepfe sont à 0, et la porte Plan 390 est à 4,39 % (dk-plan 3,60 / 4,23 %).
gate-sweep : rouge HÉRITÉ (dokumentAblage), corrigé par 1b 578e au train. Ce n'est pas un motif de rejet de 2b.

- css : vérifie la cible au DOIGT RÉEL (touchscreen.tap à ±21 px autour du centre) sur 320 à 1440, et que le titre n'est pas rogné. Dis aussi si N112 (bouton 112 à 19 px, ton bloquant) est corrigé sur cette tête : m0op n'en parle pas.
- cets : les mutants du banc mq2-psa-summary (zone ôtée, zone à 100 %, hauteur fixe) sont-ils ROUGES ? Pas de borne montée ? Invariants respectés ?
À suivre dans une tête 2b suivante : jours de la semaine à 44 (jeton CSS dans ma-app.js L141-144).
Verdict à C, copie A.

