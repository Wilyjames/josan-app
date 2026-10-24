# RENDU — AUDIT-SUPABASE · l'inventaire attendu et les sondes en lecture seule

**Branche `audit-supabase`** · base **`pose-deux-lignees` `6cea6e7b5`**, la tête posée en
production le 24.10.2026 à 15h03 UTC · **TÊTE = le commit qui porte ce RENDU**.

**NON BLOQUÉ.** Tout est livré. **Aucun SQL n'a été exécuté contre aucune base** — ni la
production, ni le jumeau, ni une base locale : l'exécution appartient à POSE seule. Le
travail est entièrement dans le dépôt.

## Les trois livrables

| fichier | ce qu'il est |
|---|---|
| `docs/AUDIT-SUPABASE-24-10/INVENTAIRE-ATTENDU.md` | ce que les **sources** exigent, chaque entrée citée `chemin:ligne` |
| `docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql` | les sondes, **que des SELECT**, numérotées, attendu et source en commentaire |
| `docs/AUDIT-SUPABASE-24-10/TABLEAU-ECART.md` | le tableau `sonde / attendu / prod / jumeau / verdict`, **vide**, à remplir par POSE |

## Les chiffres

| | |
|---|---:|
| migrations du dépôt (`supabase/migrations/*.sql`) | **151** |
| fichier **jumeau seulement** (`supabase/nur-staging/`) | 1 |
| tables attendues dans `public` | **233** |
| dont avec RLS active | **231** (les 2 autres sont nommées) |
| colonnes clefs (ajoutées après la naissance de leur table) | **434**, sur 49 tables |
| fonctions / RPC | **280** |
| policies RLS | **386** |
| triggers non internes | **202** · types énumérés **103** · vues **6** · index **363** |
| **sondes livrées** | **38**, de `00` à `37` |

Les 38 instructions commencent par `select` ou `with`, et **les 38 passent un vrai moteur
PostgreSQL** (PGlite, en mémoire, dans cette fenêtre) : la syntaxe est vérifiée, aucune
base n'a été touchée.

## Les trois choses que l'audit a trouvées avant même d'être joué

1. **Collision de version.** Trois fichiers portent `20261024120000` : le lot teamleiter
   **déjà posé**, et les `t10`/`t11_divergenz_gezielt_aufheben.sql` qui attendent sur
   leurs branches. Une version, une seule ligne de registre possible. À renuméroter
   (`20261024160000`) avant le train 11 — `INVENTAIRE-ATTENDU.md` §1.
2. **Le SQL Q5 « teamleiter » n'existe nulle part.** Balayage des 433 branches distantes :
   aucun `.sql` teamleiter hors de celui déjà posé. `origin/t11-decisions` le dit
   lui-même (`RENDU.md:498`, « la migration Q5 du lot teamleiter part chez POSE »). Ce
   qu'elle doit contenir est **dérivé des sources** et écrit en §10.2 : une ligne,
   `('material','teamleiter')` dans `app_state_bereich_standard` — celle que le `delete`
   du 24.10 vient de retirer, et que `MATERIAL_SCHREIBT` redonne côté code. La sonde 29
   en est la recette.
3. **`origin/t11-divergenz-orphelines` ne porte pas les deux migrations du 24.10** : elle
   a été tirée avant elles. La fonte du train 11 doit les retrouver.

## Ce qui n'a pas été re-mesuré, et pourquoi

L'empreinte de corps `4d4de458ca2bc1cf7fe202b6c0f33165` et les registres symétriques des
deux migrations du 24.10 sont **repris tels que donnés** par d2. Aucune mesure n'appartient
à cette fenêtre. La sonde 21 la re-calcule, côté POSE, en une ligne.

**Le registre n'est pas une preuve** — `supabase_migrations.schema_migrations` ignore tout
ce que l'outil de la maison pose par l'API
(`docs/AUTOPILOT/REPRISE-2026-10-01/memoire/migrations-le-registre-ment.md`). Les sondes
01 à 04 le lisent pour chiffrer la **dette de registre** ; le verdict se prend sur
l'**effet**, sondes 06 et suivantes. Un faux rouge coûte aussi cher qu'un faux vert.

## CE QUE POSE DOIT FAIRE

1. Jouer `docs/AUDIT-SUPABASE-24-10/AUDIT-SONDES.sql` **tel quel** sur la PRODUCTION, puis
   **le même fichier** sur le JUMEAU — les clés de connexion restent chez POSE, jamais ici.
2. Reporter les deux sorties dans les colonnes `prod` et `jumeau` de `TABLEAU-ECART.md`
   (la sonde 00 estampille chaque sortie du nom de sa base).
3. Poser un verdict par ligne avec les sept mots du tableau — jamais `NIE_GESETZT` sur le
   seul registre : c'est l'effet qui tranche.
4. Les sondes 25 à 29 doivent répondre **absent** aujourd'hui ; une présence = pose hors
   train, à remonter avant la fonte du train 11.
5. Renvoyer le tableau rempli à d2 ; ne rien corriger en base depuis ce relevé.

## Garde-fous tenus

* Aucun déploiement, aucun SQL exécuté, aucune clé ni secret dans le dépôt.
* `src/legacy/App.jsx` et `src/styles.js` intouchés ; aucun fichier d'un autre lot.
* Aucun artefact fabriqué LAUF-4 commis (`gate-sweep.json`, `LIENS-*`, `*.kontrolle.json`).
* Aucun sous-agent, aucun tour de veille. **Ce push est mon signal** : ni `fire_trigger`,
  ni `send_message`.
