# PREUVE · contre-relecture du complément RPC du hotfix Schicht (LAUF 4)

Cible : `coord/hotfix-schicht-rpc`, de **303c0f97f** à **6afe3fdfb**.
patch-id --stable du delta : `f0790b24d072c005497706be7ce2135ef7085e28`, conforme à l'annonce.
Tout a été mesuré en PGlite, sur des données inventées. Rien n'a touché la prod, le staging ni la pose.

## VERDICT : ACCEPTÉ avec mineurs (tête 6afe3fdfb)

La migration 150600 peut être posée. Aucun mineur ne touche aux droits SQL. Le mineur K1 (banc
rouge) concerne le train client, pas la pose SQL.

## Défauts précédents

| Défaut | État | Sonde |
|---|---|---|
| R-M1 UPDATE direct | **FERMÉ** | B2 : avant, affected=1 et statut `bestaetigt` ; après, mon C1 donne 42501 et le statut reste `offen`. Mutant M1 (garde de rôle inversée) : 6 tués. |
| refus/pendeln au cas ① | **FERMÉ** | B3 : avant, les deux passaient. Après, C2 donne 42501 ×4 (UPDATE direct et RPC). Mutant M4 : 4 tués. |
| R-m1 KV fait foi | **FERMÉ** | Q6 : avant, le serveur confirmait ; après, il refuse. Mon ancienne sonde Q6 est maintenant rouge, comme attendu. Mutant M5 : 19 tués. |
| R-m3 NBSP | **FERMÉ** | La classe a été vérifiée octet par octet : elle est identique à `\s` de JS (A0, 1680, 2000–200A, 2028, 2029, 202F, 205F, 3000, FEFF, plus l'ASCII). Mutant M6 : 2 tués. |
| R-m4 semaine absente | **FERMÉ** | Mutant M7 : 1 tué (c'était S12, qui survivait). |
| R-m5 ordre du juge et de l'idempotence | **FERMÉ** | Banc du lot « rejeu → bereits_verarbeitet ». |
| planAm (`ma` → plan) | **FERMÉ** | Mutant M3 : 4 tués. |

## Contournements cherchés : zz-contre-rpc-pglite.test.js, 9 cas, 9 verts

- C0 : rejeu ×2 de 150600, sans erreur.
- C3 : un MA qui met à jour la ligne d'un AUTRE MA. La RLS laisse 0 ligne, le statut ne change pas.
- C4 : `status` changé en même temps que `schicht_id`, que `mitarbeiter_id`, ou que
  `antwort_am`/`bestaetigte_version`. Tout est refusé (par trg_00, par le WITH CHECK ou par le juge),
  et le statut reste `offen`.
- C5 : `set role` / `set_config('role')`. PGlite n'est pas concluant ici, parce que la session y est
  superuser. En prod, PostgREST n'expose ni `set_config` ni SET ROLE, et SET ROLE est interdit dans
  une fonction SECURITY DEFINER.
- Vue : le déclencheur est posé sur la table, donc une vue qui écrit dedans le déclenche aussi.
  Les deux vues qui lisent `zuweisungen` (rls, 0912) ne contournent rien.
- C6 : après l'envoi (clé KV), l'UPDATE direct passe. Le juge n'est donc pas trop strict.
- C7 : les 6 fonctions sont SECURITY DEFINER avec `search_path=public, pg_temp`. anon n'a aucun
  droit d'exécution. authenticated n'en a que sur `woche_bestaetigen`.
- C8 : ROLLBACK de l'en-tête (drop trigger puis drop fonction). B2 repasse. Après rejeu de 150600,
  il est refermé (42501).
- Dispo pour autrui, et service_role : non jugés. Je juge que c'est **juste**. La Dispo saisit au
  téléphone pour le MA, et l'import WhatsApp passe par le service. Le banc du lot fixe ce choix
  (mutant M2 : 1 tué). Une Dispo qui est aussi MA, sur SA ligne, est jugée, comme par la RPC.

## Mutants à moi : 7 tués sur 8 non équivalents

Voir `mutants-contre-rpc.txt` et `mut-contre-rpc.sh`. Le témoin donne 50/50.
- M9 (`before` remplacé par `after`) est équivalent : une exception annule l'UPDATE dans les deux cas.
- **M8 survit** : une clé KV présente avec une valeur vide `""` retombe sur la table au lieu de
  rendre `nie_gesendet`. Aucun banc ne le fixe (mineur m-1).

## Chiffres

| Mesure | Résultat |
|---|---|
| patch-id | conforme ✔ |
| Bancs du lot et fichiers de test qui importent les fichiers touchés | 235 fichiers, 3481 verts, **2 rouges** : Q6 (ma sonde, rouge attendu) et **w2-datenschicht P04** (K1) |
| Bancs SQL (rpc-relecture, rpc-woche) et zz-contre-rpc | 50/50 |
| liens --plan --controle | 0 |
| refus-motif-leer | 0 violation |
| ESLint sur les fichiers touchés | 0 |
| build | 0 |
| Invariants | App.jsx 22520, roles.js 1901, styles.js 21440 ✔ |
| merge-tree contre a1f95e4a4 | propre |
| merge-tree contre h2-* et h3-gate-* | 18 à 19 conflits, presque tous sur des JSON générés. Une seule source est en conflit : `banc-spielen.test.js`. Ces conflits viennent de branches de train, pas de la prod. |
| merge-tree contre les autres coord/* qui touchent les mêmes fichiers | propre |

## Mineurs

- **K1 · w2-datenschicht P04 rouge à la tête.** Il est vert à 303c0f97f et rouge depuis la fusion
  78f9659d4. La carte des clés n'a pas été régénérée : il y manque `durchfuehrung` pour `state:wa`,
  `state:msgs` et `state:verwaltung`, et `zeitbefund` pour `state:wa`. La cause est le hotfix c)
  (`durchfuehrung/repository.js:33,463` lit `state:wa`). Correction : `node scripts/echtzeit-karte.mjs`,
  puis committer la carte. Cela ne bloque pas la pose SQL, mais ce banc fera tomber le train.
- **m-1 · M8 survit** (clé KV présente mais vide), lignes 116–117 de 150600. Le code est correct
  (plus strict). Il manque seulement un banc.
- **m-2 · Le juge passe deux fois** quand le MA passe par une RPC : `woche_bestaetigen` et
  `rpc_schicht_antwort` appellent `zuweisung_antwort_anwenden`, ce qui déclenche trg_05, alors que
  le rôle de session est toujours authenticated. C'est juste (même verdict) et ne coûte qu'environ
  1 ms par Schicht (R-m6).
