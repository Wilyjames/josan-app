# A6-LEITUNG

**PRÊT, lots 1 à 3 · `c4/app-a6-leitung-1223` @ 97ea8bfe6df** (tête `c4/app-entiere-tete-1223` @ 4803ee829fc fusionnée) · aucune migration, aucune clé, aucun montant de paie changé, aucun droit changé.
Remplace 688f283c9aa : **ne pas réunir le lot 1 seul**, voir « Correction » plus bas.
Ce qui se voit : `inventaire/A6-LEITUNG.md`, lignes 1 à 26, images dans `inventaire/a6/`.

- **Tests joués, Berlin** : tous les bancs qui lisent `App.jsx`, les écrans de direction ou les modules touchés, environ 1 300 fichiers. Lot 2 aussi en UTC : 431 fichiers, 5 920 verts.
- **UTC** : un tiers de cette grande série, plus Koordination, Projekte et mes bancs (604 fichiers).
- **Après la fusion** : bancs des listes fermées, Koordination et Projekte. Trois rouges, **les mêmes sur la tête 4803ee829fc** : `dossier-audit-3-1219` (styles.js), `b6bis-wa-leser-garde` (`scripts/srv2-schnell/messen17.mjs` non classé), `ma-optionen-1219` (commit e8082671003 non attribué). Les autres rouges d'avant venaient de branches d'essai absentes de ma copie ; récupérées, ils sont verts.
- **Rouges seulement sous forte charge**, verts rejoués seuls : `a1-stamm-konten-404`, `warum-parcours-1218-chromium`, `kontoview-team-rollen-laedt-1207`, `app-kopplung` (chargement).
- **Vu dans l'app montée** : direction, 1440, avant et après chaque lot ; exports ouverts et relus (PDF, Excel, CSV).
- **Pas joué** : la suite entière ; Safari ; un vrai téléphone ; le sombre ; l'impression.

**Correction sur le lot 1.** J'avais annoncé 157 fichiers voisins verts. C'était trop court : onze gardes qui comparent `App.jsx` à une version d'avant étaient rouges sans que je l'aie vu. Aucune n'était un défaut de l'app.
- Les 23 lignes d'`App.jsx` que je corrige sont nommées une à une dans `A6_APP` (`src/__tests__/c2-parcours-1222/_komplemente.js`), comme `A1_APP` et `MA_APP`. L'empreinte de `_patchStand.js` est celle de la tête.
- **« Ist h » qui contient du Plan** : cette colonne n'existe que sur l'écran Monat & Statistik, qui n'a ni export ni PDF. Rien à aligner.

**23.12. : trouvés 32, corrigés 26, restants 6.** L'inventaire n'est pas fini : voir « Pas encore regardé ».
