# LOT T10 — LOHN-MIROIR + ORDRE-MIGRATION

Coordination d2, campagne SIM5. Train visé : **10**.
Branche `t10-lohn-miroir-migrationsordnung`, depuis `origin/v2-socle` (`71d168f3`).
Rendu complet : `RENDU.md` (racine de la branche).

## Lignes d'état

### 24.10.2026 — VOLET C, poussé (retrait de `VORHER`, demandé après le rendu)

La coordination a tranché la question Q1 du rendu : retrait sur cette branche.

- **Périmètre réel 22 fichiers, pas 27** — mon chiffre du premier rendu était
  faux (`grep "const VORHER"` ramassait 5 **homonymes** : le mois passé, un nom
  de personne, un relevé de décisions, deux listes de rôles). Relevé sur la
  table de réordonnancement elle-même : le décor partagé + **21 bancs**, 22
  déclarations pour 22 usages.
- La table et ses deux maillons de chaîne partent ; la liste redevient
  `readdirSync(MIG).filter(…).sort()`. Le filtre `MIENNES` de
  `sim5-o4-migrationen-zweimal` est conservé (il ne touche pas à l'ordre).
- **Dans le décor, la RAISON prend la place de la table** : le commentaire ne
  promet plus « les deux que VORHER reordonne » sans dire pourquoi, il porte le
  défaut mesuré, le fichier qui le corrige et la règle. C'est ce silence qui
  avait permis 21 recopies.
- **Clause ④** ajoutée au banc du lot, **rouge d'abord** : `EXIT=1`, les 22
  fichiers nommés. Elle interdit la **forme**
  `{ "<migration>.sql": "<migration>.sql" }` dans toute source de `src/`, pas le
  nom — un contournement rebaptisé ne passerait pas.
- Codes nus : 21 bancs touchés + le banc du lot `EXIT=0` (**180 verts**, 22
  fichiers) ; les 4 consommateurs du décor **non** modifiés mais dont l'ordre
  change `EXIT=0` (33 verts) ; `eslint` sur mes 23 fichiers `EXIT=0`.
- 2 `no-unused-vars` signalés par eslint sur l'arbre **préexistent** (vérifié par
  `git stash`), dans des fichiers d'autres lots non touchés : pas corrigés.
- **Pour le train** : le diff passe de 3 à 25 fichiers, dont 21 bancs d'autres
  lots. Changement mécanique et identique partout.

### 24.10.2026 — RENDU, poussé

Les deux volets livrés, banc du lot vert.

- **VOLET A** — miroir `tUpsertConfig` (`app_config` / clef `lohn_konfig`)
  **retiré** : la fonction, son appel unique derrière `dualSchreiben()`, et
  `dualSchreiben` de l'import. Preuve d'absence de lecteur portée au RENDU
  (4 lectures JS + 1 bord, toutes `key = 'read_from'` ; 15 lectures SQL, toutes
  sur une autre clef littérale ; aucune lecture non filtrée ; `lohnBackend()`
  rend `'kv'` en dur). `public.lohn_konfig`, la vraie table, non touchée.
- **VOLET B** — `20260912160000:644` cassait sur base vierge : la migration
  travaille `tankbeleg_zuordnungen` de 644 à 1048 mais sa créatrice est
  `20260912180000`, qui passe après. **La migration posée n'est pas retouchée**
  (convention du dépôt, précédents w477 et bugs947) : correctif en fichier
  séparé `20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql`, daté
  **avant** 160000 parce que `db reset` abandonne au premier échec. Deux
  instructions idempotentes copiées mot pour mot de 180000. Effet nul sur toute
  base déjà migrée.
- **BANC** `src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js`,
  fichier neuf, 3 clauses / 7 cas : rouge d'abord `EXIT=1` (4 rouges, 3 verts),
  vert après `EXIT=0` (7 verts). Lint `EXIT=0`. Voisins volet A `EXIT=0`
  (44 verts, 6 bancs). Voisins volet B `EXIT=0` (20 verts, 3 bancs pleine
  chaîne, dont le rejeu deux fois). Pas de suite entière.
- **QUESTIONS** (au RENDU, non bloquantes) : ① `VORHER`
  (`_pglite-dekor.js:49` + 26 copies) est désormais du poids mort et masque les
  défauts d'ordre — à retirer par le train, pas depuis un lot ; ② la bascule
  KV→tables du Lohn reste à trancher par Wilfrid — rien n'a été décidé ici.

Aucune migration appliquée sur aucun monde. `v2-socle` non touchée.
`src/legacy/App.jsx` non touché. Aucun artefact fabriqué commité.
