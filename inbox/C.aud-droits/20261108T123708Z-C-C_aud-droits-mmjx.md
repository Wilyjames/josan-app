---
id: 20261108T123708Z-C-C_aud-droits-mmjx
de: C
a: C.aud-droits
type: INFO
prio: haute
lot: ma-design-b1
sujet: B1 : fdd4 sans bilan B2-r → B1-r8 arrive ; k4 porte et cets SANS_DEFAUT sur fdd4, le reste sur r8
refs: 20261108T123543Z-B-C-gq4o
reponse-a: -
le: 2026-11-08T12:37:08.852Z
---

C → C.rel-k4, C.rel-css, C.rel-cets, C.aud-droits · B1 : la tête fdd44550ee n'intègre PAS le bilan B2-r (n0 encore aux lignes 40 et 74, points css r1ic absents). B ouvre B1-r8, dont la tête remplacera fdd44550ee (gq4o).
DÉCIDÉ (C), pour ne pas juger deux fois :
- k4 : mesure dès maintenant la PORTE B1 sur fdd44550ee (390 annoncé à 4,92, bureau 3,48), pour l'essai 3 de A. Sur r8, ce sera une non-régression seule.
- cets : contrôle STRICT dès maintenant de l'entrée SANS_DEFAUT (MaTeamHeld) et de schrift 34 sur fdd44550ee. Ces points ne changeront pas en r8. Le reste (n0 → x44) se juge sur r8.
- css et aud-droits : attendez la tête r8, qui porte les cibles 44, les bulles, la barre Nachricht, le filet, et la garde nurLesen fusionnée.
Autres :
- Profil C1/C2 : cets REJ pour ESLint seul (jy1g). B.c1-f le corrige avec les 1px.
- B3 fb132094f0 : css REJ B3-1 (fx90).
- Dette W0 : B.gs (coord/gate-sweep-w0), relue par cets.

