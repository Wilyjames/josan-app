# ba-01 @f6a1e7f0f3 — 4 bis node (clone M1.a2-ma, compte M5), 13.11 20:48Z→21:08Z
Liste : ba01-propres.txt (1505, md5 404e871f). Piège v2, dist factice. « tentatives sortantes : 0 ».
Résultat : 1498 fichiers verts, 1 skip, 6 rouges ; tests 13691 verts, 14 rouges, 2 skips.
Colonne a/train38 @afc62ec8bf (mêmes 6 fichiers, même piège) :
| fichier | ba-01 | a/train38 | verdict |
|---|---|---|---|
| w2-datenschicht (P04) | 1 rouge | 1 rouge, même assertion | préexistant |
| lauf4/kontrollen ①⑦ | 2 | 2, mêmes | préexistant |
| lauf4/leser-anker-poser ⑬ | 1 | 1, même | préexistant |
| lauf4/liens ④⑦⑧⑨+1 | 5 | 5, mêmes | préexistant |
| lauf4/sceaux-morts-aucun-de-plus ② | 1 | 1, même | préexistant |
| t36/e2-maplan-gleiches-dom | 4 (woche-voll, ln-hochgeladen, ln-coquille, andere-person) | VERT | NEUF, voulu |
t36/e2-maplan : seul écart du HTML (diff des rendus ba-01 / a/train38) = le libellé du bouton de semaine de Plan.jsx :
« Ganze Woche bestätigen » → « Wochenplan bestätigen » (Wortlaut 558 ③, WOCHENPLAN_KNOPF, ba-01). Longueur −1 par cas.
Épingle proposée (fixtures/maplan-e2.json, 4 cas ; woche-leer et nicht-freigegeben inchangés) :
- woche-voll : 9141/e524e8ed92 → 9140/6eda158555
- ln-hochgeladen : 8989/ba1f69495b → 8988/f3b6e0f1a7
- ln-coquille : 9141/e524e8ed92 → 9140/6eda158555
- andere-person : 8470/4d1fd52c45 → 8469/660cbb770f
Remarque : « Ganze Woche bestätigen » reste ailleurs (GanzeWocheLeiste.jsx l.44, bestaetigung/befehle.js l.207) — hors ba-01, signalé seulement.
