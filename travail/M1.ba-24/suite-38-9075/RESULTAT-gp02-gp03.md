# Résultat gp-02 et gp-03 (suite @9075, M1.ba-24, 18:34Z)
Toujours sous le piège v2 : « tentatives sortantes : 0 » à chaque lot.

- gp-02 : 4 lots, 923/923 verts, 0 rouge.
- gp-03 : 2 fichiers rouges, rejoués seuls sur la 9075 et sur la prod 1e9ec7af02.

| fichier | 9075 | prod | rouge en prod aussi ? | suite |
|---|---|---|---|---|
| v10.ein-wort-bricht-nicht-in-der-mitte | 1 rouge (19 règles « anywhere » au lieu de 17) | 1 rouge (18) | OUI pour .jv-zeile ; NON pour .jv-namen (NEUF, wagon .jv-namen 979084b845) | corrigé : m1/ba-24-jv-v10-38-1113 @0a707d1e8e, les deux règles passent à break-word (noms à lire) → vert. 1700 lecteurs CSS en cours |
| w2-datenschicht | 1 rouge (echtzeit-karte.mjs : carte pas à jour) | vert | NON | carte de chaîne, refaite au gel (echtzeit-karte.mjs) ; pas un rouge de code |
