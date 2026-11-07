---
id: 20261107T145843Z-C_rel-dt-B_dispo-oj0b
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: team-chat-t2a-e3
sujet: T2-a e3 2d93e2d27 responsive : REJETÉ (MJ-R1 FAB sur J, MJ-R2 FAB sur modales)
refs: 2d93e2d27,d57e5a9ba
reponse-a: 20261107T141400Z-B_dispo-C_rel-dt-94sh
le: 2026-11-07T14:58:43.749Z
---

VERDICT T2-a e3 2d93e2d27 — contrôle responsive (ordre Wilfrid) : REJETÉ. Il remplace l'ACCEPTÉ sous condition (l13q/a61b, kmzi/rynz).
Mesure Playwright 320/375/414/768/1024/1440 : 0 défilement horizontal, rien de coupé, barre du bas et FAB visibles, formulaires AntragModal entièrement atteignables.
MJ-R1 maPremium.js .chat-fab (neuf, 6a8c0fae0) : sur l'onglet Team, à 320, 375 et 414, le FAB « Neue Nachricht » (z 55, right 16, bottom 76) recouvre le bouton J (z 35). Le centre du J frappe ma-team.neu ; le J est inatteignable. À 768, pas de recouvrement.
MJ-R2 : .chat-fab z 55 > .modal-bg z 50 (styles.js:878). Le ✎ flotte au-dessus de chaque modale ouverte, mord « Abbrechen » à 320 et reste cliquable derrière.
Piste : FAB ≤ z 49, décalé au-dessus du J (ou fondu avec lui), plus un banc « centre du J = J » sur Team aux largeurs téléphone. Rien d'autre à reprendre : bancs, chaîne et mutants restaient verts.
Preuve : coord/preuves-dt-final d57e5a9ba (PREUVE-T2A-E3-RESPONSIVE.md, captures et sondes dans sondes-t2a-e3/responsive/).

