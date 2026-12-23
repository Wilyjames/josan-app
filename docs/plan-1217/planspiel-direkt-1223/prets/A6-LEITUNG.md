# A6-LEITUNG

**PRÊT, lots 1 à 3 · `c4/app-a6-leitung-1223` @ ce4941097d1** (base 3ad4ba9ac80, 8 commits) · aucune migration, aucune clé, aucun montant de paie changé, aucun droit changé.
Remplace 688f283c9aa : **ne pas réunir le lot 1 seul**, voir « Correction » plus bas.
Ce qui se voit : `inventaire/A6-LEITUNG.md`, lignes 1 à 26, images dans `inventaire/a6/`.

- **Tests joués, Berlin** : tous les bancs qui lisent `App.jsx`, les écrans de direction ou les modules touchés, environ 1 300 fichiers. Lot 2 aussi en UTC : 431 fichiers, 5 920 verts.
- **UTC** : un tiers de cette grande série, plus Koordination, Projekte et mes bancs (604 fichiers).
- **Rouges restants : les mêmes sur la base 3ad4ba9ac80** dans ma machine (surtout des branches d'essai absentes) : `mz-1218`, `ueberwachung-r8`, `ueberwachung-r8-ansicht`, `ueberwachung-server-1219`, `audit-10-4`, `dossier-warum-1219`, `ma-optionen-1219`, `p057-lohn-kommunikation` (deux fichiers).
- **Rouges seulement sous forte charge**, verts rejoués seuls : `a1-stamm-konten-404`, `warum-parcours-1218-chromium`, `kontoview-team-rollen-laedt-1207`, `app-kopplung` (chargement).
- **Vu dans l'app montée** : direction, 1440, avant et après chaque lot ; exports ouverts et relus (PDF, Excel, CSV).
- **Pas joué** : la suite entière ; Safari ; un vrai téléphone ; le sombre ; l'impression.

**Correction sur le lot 1.** J'avais annoncé 157 fichiers voisins verts. C'était trop court : onze gardes qui comparent `App.jsx` à une version d'avant étaient rouges sans que je l'aie vu. Aucune n'était un défaut de l'app.
- Les 23 lignes d'`App.jsx` que je corrige sont maintenant nommées une à une dans une liste fermée, `src/__tests__/a6-leitung-1223/_komplementeA6.js`, lue par `vorParcours`. Les gardes restent entières.
- L'empreinte de `_patchStand.js` est revenue à celle de la base : **plus rien à réépingler à cause de ce lot**.
- **À la réunion** : si un autre lot change une de ces 23 lignes, la liste lève « complément A6 inconnu » ; il faut alors corriger la paire.

**23.12. : trouvés 32, corrigés 26, restants 6.** L'inventaire n'est pas fini : voir « Pas encore regardé ».
