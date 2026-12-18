# SQL-CORRECTIFS — patchs prouvés du compte 2 pour le compte 1 (C2-PATCHS-SQL, lot I30, 19.12.2026)

Écrit par la fenêtre C2-PATCHS-SQL (COORDINATION 2). Branche `reprise/c2-patchs-sql-1219` : **des docs seulement**. Aucun fichier existant
du dépôt n'est modifié sur cette branche ; chaque correctif est un patch `git format-patch`, à appliquer avec `git am` **dans l'ordre
du tableau**. La plage de migrations est celle du compte 2 (20261219506200 → 506299) ; le compte 1 peut renuméroter.

Règles tenues : paie jamais ouverte ; aucune porte de droits redéfinie (mêmes `revoke`/`grant`, mêmes contrôles d'accès recopiés
à l'octet) ; chaque migration a son inverse, qui rend le corps précédent et n'efface rien ; aucune table créée ; aucun DELETE.

## Tableau

| # | Patch | Bug | Relecture (banc it.fails) | Migration (+ inverse) | Pose visée | Base du patch (`git am` sur) | Tables touchées · classe wache1 | Bancs (UTC + Berlin, chacun seul, `--maxWorkers=1`) |
|---|---|---|---|---|---|---|---|---|
| 1 | `01-F40-S1-dossier-grund.patch` | F40 S1 : un motif d'absence sous `grund` entre dans un dossier stocké (`v2_dossier_verbotene_schluessel`, `speicher.js` VERBOTEN) | RELECTURE-C1-POSE-M.md S1 + B6 (`relecture-pose-m-pglite` S1, `relecture-pose-m` B6) | `20261219506200_v2_dossier_grund` | **m** (avant la prod) | `pose-1218-m` + `dossier-540300-1218` (db527c919e) | `zwilling_entscheidungen` (lue par la garde, rien écrit) · **betrieb** | voir § Preuves (a) |
| 2 | `02-F40-S2-r10-schicht-offen.patch` | F40 S2 : `schicht_offen` jamais refermé si le Feierabend arrive > 12 Std. après la fin | RELECTURE-C1-POSE-M.md S2 (`relecture-pose-m-pglite` S2) | `20261219506201_v2_r10_schicht_offen_schliessen` | **m** | patch 1 appliqué | `zwilling_fakten` (UPDATE offen/geschlossen_am) · classe déjà posée (inchangée) ; `ma_checkin_status` (lue) · inchangée | voir § Preuves (a) |
| 3 | `03-F40-S3-l2-konflikt.patch` | F40 S3 : un `konflikt` (deux titulaires) ouvre « Funktion ungedeckt » | RELECTURE-C1-POSE-M.md S3 (`relecture-pose-m-pglite` S3) | `20261219506202_v2_l2_konflikt_gedeckt` | **m** | patch 2 appliqué | `zwilling_fakten` · classe déjà posée (inchangée) | voir § Preuves (a) |

F45 B1/B2 (date impossible → tick R10/L2 qui tombe) : **non traités ici**, sur ordre de la COORDINATION 2 — le compte 1 les a confiés
à DOSSIER (`20261218540300_v2_ticks_datum_sicher`, branche `reprise/dossier-540300-1218`).

## Ce qu'il faut savoir avant d'appliquer

- **Prérequis de S2 et S3 : 20261218540300 (DOSSIER).** 540300 redéfinit déjà `v2_ereignisse_r10_ticken` et `v2_befund_l2_ticken`
  (casts sûrs F45). 506201 et 506202 reprennent **le corps de 540300 à l'identique** plus leur seule ligne ; leurs inverses rendent le
  corps de 540300. Les appliquer sans 540300 effacerait le correctif F45. Si le compte 1 renonce à 540300, il faut régénérer 2 et 3
  sur le corps de 500000 / 525000.
- **S1 : règle liée au contexte, pas un mot interdit partout.** Le rapport proposait d'ajouter `grund` et `abwesenheit` à la liste.
  C'est impossible tel quel : les diagnostics réels portent la source `Abwesenheiten: "gelesen"` (`anschluss/neuberechnen.js`
  `ausgangAus`, `ecrans-echt-1218`), et `grund` est le champ d'explication ordinaire de la V2 (`{ ok: false, grund: "R-B: …" }`).
  Règle posée, identique en SQL et en JS (banc de parité, 8 cas) :
  - une clé `abwesenheit` / `abwesenheiten` dont la **valeur est un objet ou une liste** → refusée (texte `"gelesen"` permis) ;
  - une clé qui **finit par `grund`** → refusée **sous** une clé qui contient `abwes` (à toute profondeur) ou **à côté** d'une telle clé ;
  - tout le reste (paie, anciens mots d'absence, G6 Wohnort) : inchangé.
- **wache1** : aucune table n'est créée ; la garde ne demande rien. Les tables touchées ont déjà leur classe.
- **Listes à tenir** (déjà dans les patchs) : NACH de `vertretung-pglite.test.js` (insertion triée, même ligne) et `SANS_AUCH` de
  `g6-inverse-gardes-1204-pglite.test.js` (toute migration qui redéfinit une fonction déjà redéfinie dans la chaîne en fait partie ;
  sans elles, ce banc passe rouge).
- **Bancs de la relecture** : avec le correctif, chaque `it.fails` « attendu » devient vert en `it` ; chaque `it` « constat » (qui
  décrit le bug) passe rouge, comme prévu. En fusionnant la branche de relecture : passer les « attendus » en `it`, retirer les
  « constats » (S1, S2, S3, B6).

## Preuves (a) — arbre jetable = `pose-1218-m` (1a32682f16) + `dossier-540300-1218` (db527c919e) + patchs 1-3

- Bancs de la relecture, `it.fails` → `it` : **4/4 « attendus » verts** (S1, S2, S3 PGlite ; B6 JS) ; les 4 « constats » rouges (prévu).
- Bancs des patchs : `f40-s1-dossier-grund-pglite` 4/4 (attendu, non-régression dossier réel, parité SQL = JS, inverse rejoué),
  `f40-s1-grund` (JS) 3/3, `f40-s2-r10-pglite` 3/3, `f40-s3-l2-pglite` 3/3. L'inverse de chaque migration est joué en PGlite : il rend
  à l'octet (`pg_get_functiondef`) le corps de la migration précédente, la migration se rejoue à l'octet, aucune donnée ne bouge ; pour
  S3, un fait ouvert par l'ancien corps est refermé au tick suivant.
- Bancs voisins verts : `vertretung-pglite`, `wache1-jede-tabelle-sagt-ihre-klasse`, `v2/keine-paie`, `speicher-r6`, `speicher-r6-pglite`,
  `audit-g6-wohnort`, `audit-g6-wohnort-pglite`, `audit-g3-messung-pglite`, `ausfuehrung-e`, `audit-g3-messung`, `audit-19`,
  `r33-recette-pglite`, `befund-l2-pglite`, `ereignisse-r10-pglite`, `relecture-migrations-m-pglite` (F45), `g6-inverse-gardes-1204-pglite`,
  `w4/migrationen-versionen-eindeutig`, `netz-p6-paie-an`, `netz-p4-paie-luecken`, `sicht-1218`.
- Contrôle `grep -E 'failed|skipped|:: *$'` : vide (UTC et Europe/Berlin).
