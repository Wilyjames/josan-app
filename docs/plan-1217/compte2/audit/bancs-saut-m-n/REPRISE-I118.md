# Notes de reprise — lot I118 « C2-SAUT-EXERCE » (RECYCLE de la fenêtre C2-ESSAI-M-SQL, 19.12.2026)

Rien n'est encore fait pour I118. Il faut un commit EN PLUS sur `reprise/c2-saut-m-vers-n-1219` (@10ca529387 au moment du RECYCLE),
qui complète `SAUT-M-VERS-N.md`.

## Ce qui est en place (I114)
- m = `cff1236f3d`, n = `f07082ce10` ; n distant 436faa2846, sans changement sous `supabase/`.
- La liste des 16 migrations du saut, dans l'ordre : `bancs-saut-m-n/saut-liste.txt`.
- Le banc `bancs-saut-m-n/saut-m-n-pglite.test.js.txt` :
  - à copier sous `src/__tests__/c2-saut/` d'un worktree **n** jetable, avec `node_modules` lié depuis le dépôt principal ;
  - à lancer avec `TZ=… SAUT_LISTE=<saut-liste.txt> ESSAI_OUT=<json> npx vitest run <fichier> --maxWorkers=1` ;
  - `ESSAI_M=<relevé m>` est facultatif : c'est le relevé fait dans un worktree **m** avec `ESSAI_MODUS=m`.
  - Le monde m est `weltAufbauen({ ohne: SAUT })` : `_welt.js`, le seed et la baseline sont identiques entre m et n.
  - Le banc relève, pour chaque table, le nombre de lignes et le md5 du contenu (`zeilen()`), et le détail par migration (`pro_migration`).
  - Un passage dure environ 20 s.

## Ce qu'I118 demande, et où regarder
1. **Inverse 581000** (`supabase/rollback/20261218581000_vernetzung_rueckgaengig_reservieren_inverse.sql`, l.4) :
   `update zwilling_auftraege set status = 'ausgefuehrt' where status = 'rueckgaengig_laeuft'`.
   - Il faut peupler `zwilling_auftraege` après l'aller : des lignes `rueckgaengig_laeuft` et des `ausgefuehrt`.
   - Lire d'abord les colonnes et contraintes dans la migration 20261217120400 et dans 581000. `zwilling_auftrag_rueckgaengig_reservieren` fait passer de `ausgefuehrt` à `rueckgaengig_laeuft`.
   - Puis jouer l'inverse et dire ce que deviennent ces lignes. Si l'état « en cours d'annulation » est perdu, c'est un RISQUE : proposer `besoins/saut-m-n/01` (une patch sur l'inverse C1, prouvée).
2. **Migrations qui réécrivent des lignes à l'aller.** Seule `20261218600000_projekte_deckel` est mesurée : `zwilling_ablauf_deckel`, 422 lignes réécrites, et une sauvegarde `zwilling_projekte_deckel_vorher`, 18 lignes.
   - Les 15 autres ne changent aucune ligne existante dans le monde de banc. Seule `tabellen_klassen` reçoit +1 ligne par table neuve.
   - Grep à refaire : `insert … select` et `update` **au niveau du fichier**, hors corps de fonction. Attention : mon heuristique d'I114 prenait les `update` écrits dans des corps de fonction, ce sont des faux positifs.
   - Cas limites à peupler : NULL, 2026-03-29 et 2026-10-25 Berlin, umlauts. Puis aller → inverse → aller, et comparer le md5 des tables.
3. **Temps de l'aller** sur un monde peuplé (`Date.now()` par migration, déjà dans `pro_migration[f].ms`), et verrous.
   - `ALTER TABLE` du saut : 581000 seulement, `drop`/`add constraint zwilling_auftraege_status_check`. Cela prend un verrou ACCESS EXCLUSIVE, et l'`add constraint` parcourt toute la table.
   - `CREATE TABLE` et `create index` portent sur des tables neuves.

## Règles
- PGlite seulement. Aucune migration modifiée : une proposition est une patch sous `besoins/`. Paie jamais ouverte.
- Commits `git -c user.name=COMPTE2 -c user.email=compte2@bus`. Après le push, ls-remote = local.
