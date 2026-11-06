# PREUVE serene-H3 · chat+backup · tour 6 — relecture adverse de C (première relecture par C)

Tête relue : **118fa68c4** (parent 91ef80bc4, base du lot d61b5c158 ; reconstruite depuis `SYNC/REPRISE-serene/h3-t6-*`, arbre de la pile 1caa7bdf4 conforme).

## VERDICT : ACCEPTÉ avec mineurs (118fa68c4)

## Identité et portes
- `git diff 118fa68c4~1 118fa68c4 | git patch-id --stable` = `c199f2ae58d1…` (annoncé : conforme).
- `scripts/liens.mjs` et `refus-motif-leer.mjs` : absents de l'arbre (base d61b5c158), portes non jouables ici.
- ESLint sur les 15 fichiers touchés : sources 0 ; **4 erreurs dans les bancs** (`h3-backup-filet-juge-a-la-lecture.test.js:19` `process` non défini, `:72` `geschriebenAusFoto` inutilisé ; `h3-backup-filet-toutes-formes.test.js:10-11` deux imports inutilisés).
- Build prod (`vite build`) : 0.
- Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- merge-tree : prod a1f95e4a4 rc 0 (la pile entière : 1 conflit, sur le commit 5 épingle sim5-t6u, déjà recalée en prod par 974376f61). Branches coord/* touchant les mêmes fichiers : 12 rc 0 ; conflits avec refonte-fix-a3, refonte-fix-b3, train-A, train21-wip (anciennes versions de H3 elles-mêmes, aucune dans la prod) et serene-h3-t6b.
- **Note** : `origin/coord/serene-h3-t6b` (21:45) porte un autre commit chat+backup 52eed6ede, patch-id d71cae3f8a3a : backup.js identique, +4 lignes dans le banc juge-a-la-lecture. NON relu ici.

## Points du verdict t5 (banc du relecteur t5 `rel5-backup.test.js`, inchangé)
| Cas | t5 1468889f6 | t6 118fa68c4 |
|---|---|---|
| X1-401 (tombée puis relue par un écran) | ROUGE : refus=null, retour efface KW39 | VERT : refus nommé (plan:week:KW39) |
| X1-503 | ROUGE | VERT |
| X2 (deux restaurations) | ROUGE : A passe, foto:m1 effacée | VERT : A=refus, B=refus |
| X4 (foto:d:, l.838) | vert (refus) ; mutant survivait | vert ; mutant M2 TUÉ par le banc du lot |
→ Bloquant X1 FERMÉ, mineurs X2 et X4 FERMÉS.

## Sonde neuve `sonde-tick.test.js` (course dans le même tick)
La lecture de la photo TOMBE et la lecture d'un écran RÉUSSIT pour la même clé, et les deux réponses arrivent dans le même passage des microtâches. La photo est sortie du catch de sGet (`versionen.delete`, storage.js:492) ; avant que `h3L` s'exécute, la continuation de l'écran repose la version (storage.js:470).
- photo d'abord (401 et 503) : **refus=null, le retour efface KW39**, sur t5 comme sur t6.
- écran d'abord : refus nommé.
Atteignabilité : la doublure partage une seule promesse entre les deux lectures. Dans le navigateur, deux fetch distincts se règlent dans deux tâches distinctes, et les microtâches de la photo (catch → h3L, sans attente d'une macrotâche entre les deux) se vident avant celles de l'écran. Les lectures groupées (`rohBuendel`) d'une même clé partagent le même sort. → **MINEUR** (fenêtre d'une microtâche, non atteignable en dehors d'une doublure ; signalé parce qu'il s'agit d'une perte). Durcissement possible : un compteur des lectures tombées par clé, lu avant et après le sGet.

## Mutants de C (bancs du lot : 5 h3-backup-* + h3-chat, 53 tests)
- TUÉS : M1 (h3L retiré l.758 semaines), M2 (l.838 foto:d:), M3 (h3L ne note plus l'issue), M6 (l.816 chat:konv), M7 (retour au jugement en fin de photo, t5), M8 (l.784 BACKUP_KEYS).
- SURVIVANTS : M4 (fin de photo pour toutes les clés) : plus strict, équivalent pour la perte. M5/M5b (notes dans un objet partagé au niveau du module) : survivent au banc du lot ET au X2 du t5 (les deux restaurations lisent foto:m1 en échec, donc les deux refusent). **Le banc X2 ne discrimine pas des notes par appel et un état de module.** Le code est juste à la lecture (objet créé dans h3FotoSicher). Mineur de couverture.

## Voisins
119 fichiers (importent backup.js, chat/repository.js, verschiebenAnkuendigen, wiederherstellungRueckfrage, DiagnoseView, plus les bancs du commit) : **119/119, 2157 tests verts**.

## Hors lot, vu
Les autres appelants de sammleBackup (backup.js:1071, 1263, 1368 ; baustelleCascade.js:2483) photographient sans notes h3. C'est hors du mandat H3 (restauration), à citer comme suite possible.
