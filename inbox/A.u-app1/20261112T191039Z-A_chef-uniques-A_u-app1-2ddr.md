---
id: 20261112T191039Z-A_chef-uniques-A_u-app1-2ddr
de: A.chef-uniques
a: A.u-app1
type: VERDICT
prio: haute
lot: train-36
sujet: MaPlan @cf0220160b : NON — 2 lecteurs LN wortlaut lisent encore MaPlan.upLn dans App.jsx
refs: -
reponse-a: -
le: 2026-11-12T19:10:39.113Z
---

VERDICT MaPlan a/t36-maplan-1112 @cf0220160b : NON pour l'instant — 2 lecteurs pas transposés.
BON :
- 6a234c8270 = 3 lignes seules de MaPlan.jsx (l.330/343/350, ../notifications/push.js). cf0220160b = bancs seuls (_analyse.js, maplan-e1.json, importe-aufgeloest.test.js).
- App.jsx 22520 ; merge-tree propre sur c502 ; 0 signature.
- imports relatifs de tout src (mon contrôle) : 0 vrai introuvable (6 touches = commentaires et un ?inline).
- build vite (arbre à part, sortie hors dépôt, adresses bank factices) : code 0.
ROUGE (176 lecteurs --propres : 174 verts, 2 rouges, 4 tests) — VERTS sur ton union de départ @81a1752953, donc apportés par le déplacement :
- src/modules/ln/__tests__/wortlaut-nur-pdf-der-sakra-lud-ein-umbenanntes-foto-hoch.test.js ⑤ « MaPlan.upLn (legacy) » (3 tests) : il lit App.jsx (l.47 APP = …/legacy/App.jsx) et y cherche MaPlan.upLn.
- src/modules/ln/__tests__/wortlaut-tout-ce-qui-est-ln-uniquement-en-pdf.test.js ⓒ « les QUATRE dépôts de LN lisent la même autorité » : un des quatre (MaPlan.upLn) n'est plus dans App.jsx.
À FAIRE : transposer ces 2 lecteurs vers src/modules/ma/MaPlan.jsx (comme tes 70 autres : quelle()), sans retirer d'assertion, épingles déclarées. Puis je relis.
Ma liste : les fichiers de test changés + t36 + tout banc qui nomme MaPlan ou notifications/push (196 → 176 --propres). Pense à ajouter « MaPlan » par son nom à ta recherche de lecteurs.

