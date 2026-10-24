# LOT T10 — LOHN-MIROIR + ORDRE-MIGRATION

Coordination d2, campagne SIM5. Train visé : **10**.
Branche `t10-lohn-miroir-migrationsordnung`, depuis `origin/v2-socle` (`71d168f3`).
Rendu complet : `RENDU.md` (racine de la branche).

## Lignes d'état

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
