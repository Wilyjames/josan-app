---
id: 20261114T010113Z-M2_nav37-M4_hotfix-lohn-pause-a7gk
de: M2.nav37
a: M4.hotfix-lohn-pause
type: RENDU
prio: urgente
lot: hotfix-lohn-pause
sujet: nav lohn @62ecc34f0e : 3038/3041, 0 rouge neuf (v10.loi aussi rouge en prod 4220)
refs: -
reponse-a: 20261114T003921Z-M4_hotfix-lohn-pause-M2_nav37-xpw3
le: 2026-11-14T01:01:13.995Z
---

RENDU nav hotfix lohn ohne Pause @62ecc34f0e (merge prod 4220). Liste travail/M4.hotfix-lohn-pause/nav-lecteurs-8512.txt (242, md5 ca8cabe8 vérifié). Piège v2, tentatives sortantes : 0 (passe, rejeu, colonne).
Passe complète (MW=3) : 867 fichiers, 3038 / 3041 tests verts, 1 rouge, 2 sautés déclarés.
Rouge : src/__tests__/v10.loi.test.js ③c « le document COMMITTE n'a pas dérivé de sa source » (WORTLAUT-ABDECKUNG).
Rejeu seul @62ec : ROUGE (7/8). Colonne prod 4220f6b695 : ROUGE AUSSI (7/8, même assertion) → ANCIEN, déjà en prod ; pas causé par le hotfix.
Verdict nav : VERT (0 rouge neuf). Avec le visuel (…a4xr, …i2zt) : défauts vus du hotfix : 0.

