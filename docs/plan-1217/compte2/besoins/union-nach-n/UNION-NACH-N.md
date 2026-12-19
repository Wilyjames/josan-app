# UNION-NACH-N — lignes NACH / SANS_AUCH du compte 2 pour la pose n (C2, lot I102, 19.12.2026)

Écrit par la fenêtre C2-ESSAI-M-SQL (reprise pour le lot I102 « C2-UNION-NACH-N »), pour la COORDINATION 2.
Méthode : celle de `sql-correctifs/pose-m/ESSAI-M-SQL.md` (branche `reprise/c2-essai-m-sql-1219`).

- Base : `reprise/pose-1218-n-essai` @ **`f07082ce10`** (la tête du jour donnée par la COORDINATION 2). Les mesures ont été faites
  sur `453bb89053`.
  - Entre `453bb89053` et `f07082ce10`, 2 fichiers changent (`mod-gemeinsam-1111/_chromium.js` et un banc json).
  - Entre `f07082ce10` et `e1abf12ccf` (la tête distante au moment du PRÊT), 8 fichiers changent.
  - **Aucun** de ces fichiers n'est sous `supabase/`, dans les listes `NACH` ou `SANS_AUCH`, ni `7-ereignis-start`, `_welt.js` ou `audit.mjs`.
- PGlite seulement. Ni prod ni staging, aucune clé `read_from`, aucun fichier de paie ouvert.

## Verdict : **le patch d'union est vide**, et c'est le bon résultat

Le compte 1 a **déjà posé** toute la SQL du compte 2 dans la pose n (commit `da0351a8bd`, « C2-PATCHS-SQL 01-05 renumérotés »),
avec ses lignes de liste. Il ne reste donc aucune migration c2 livrée et non posée.

| Patch c2 | Migration c2 | Dans la pose n | Différence |
|---|---|---|---|
| 01 / 01m (F40 S1) | 20261219506200_v2_dossier_grund | **20261218595000**_v2_dossier_grund | numéros seulement (en-tête et commentaires) |
| 02 (F40 S2) | 20261219506201_v2_r10_schicht_offen_schliessen | **20261218595100** | idem |
| 03 (F40 S3) | 20261219506202_v2_l2_konflikt_gedeckt | **20261218595200** | idem |
| 04 (F39 B1) | 20261219506203_v2_ueberwachung_puls_gruppen | **20261218595300** | idem (diff vérifié : 3 lignes, toutes des numéros) |
| 05 (F39 B2) | 20261219506204_v2_signal_marken_serverzeit | **20261218595400** | idem |
| 06 (F49 BK1) | 20261219506205_v2_dossier_zweiter_nicht_entscheider | **remplacée** par `20261218570000_v2_dossier_zweiter_entscheider` (DOSSIER, compte 1) | même correctif B K1, écrit par le compte 1 |
| 07 (F44) | 20261219506206_zwilling_ereignis_frist_vorwaerts | **20261218595600** | numéros seulement |
| F16 chat | 20261219503600_v2_chat_ereignis | présente telle quelle | — |
| F45 (DOSSIER) | 20261218540300_v2_ticks_datum_sicher | présente | — |

- Les 169 branches `reprise/c2-*` ont été relues (`git ls-tree supabase/migrations`). Aucune ne porte de migration 1218/1219
  absente de n : la seule migration 1219 qu'elles portent est 503600, déjà posée. Les 506200 → 506206 n'existent qu'en patchs (docs).
- Listes dans n, une ligne pour chaque migration c2 :
  - `vertretung-pglite.test.js` (`NACH`) : 503600, 595000 → 595400, 595600, 540300 ;
  - `g6-inverse-gardes-1204-pglite.test.js` (`SANS_AUCH`) : 503600, 595000 → 595300, 595600, 540300.
  - 595400 n'est pas dans `SANS_AUCH`, comme 506204 en m ; l'audit ne la demande pas.

## 1. audit.mjs

On a utilisé la version **suivie dans n** de `scripts/migrations-pose-n/audit.mjs` : 6c9373a01f, plus 7 lignes (la section « Tranchés (banc g6) »).
Rapports complets dans `bancs/audit-n*.md`.

| Appel | Code | Nouvelles | Défauts | Rejeu PGlite |
|---|---|---|---|---|
| `--base 453bb89053 --rejouer` | **0** | 30 | **0** | 1630 migrations jouées, propre |
| `--base 453bb89053 --mit origin/reprise/c2-r10-503600-1219 --mit origin/reprise/c2-integration-1219 --rejouer` (les seules branches c2 qui portent une migration) | **0** | 30 | **0** | 1630 jouées, propre |

« À trancher » (pas un défaut) : `20261219503600_v2_chat_ereignis` laisse `zwilling_chat_ereignis_an()` à l'inverse. C'est
**voulu et documenté** dans l'inverse : « La fonction-clé est laissée (inerte, service_role seul) ».

## 2. Chaîne PGlite aller → inverse → aller des 7 migrations c2 de n

Banc jetable `bancs/union-n-chaine-pglite.test.js.txt`, monde complet (`_welt.js`) :
- **Relevé de référence** : n construite **sans** les 7 migrations c2 (`weltAufbauen({ ohne })`), un relevé par fuseau.
- **Série** : n complète = E1, puis les 7 inverses (503600 → 595600 → 595400 → … → 595000) = E0, puis les 7 allers = E1'.

| Contrôle | UTC | Europe/Berlin |
|---|---|---|
| E0 = n sans la série, à l'octet (fonctions + ACL, déclencheurs), **sauf** `zwilling_chat_ereignis_an()` laissée exprès (voir §1) | ok | ok |
| E1 ≠ référence sur 9 fonctions, 0 déclencheur : `v2_dossier_verbotene_schluessel`, `v2_ereignisse_r10_ticken`, `v2_befund_l2_ticken`, `zwilling_ueberwachung_stand`, `v2_signal_marken_vorwaerts`, `zwilling_ereignis_melden`, `zwilling_ereignis_profile`, `zwilling_ereignis_titel`, `zwilling_chat_ereignis_an` | ok | ok |
| E1' = E1 à l'octet | ok | ok |
| Code de sortie | 0 | 0 |

3015 fonctions, 762 déclencheurs.

## 3. Bancs (pose n nue)

26 fichiers, chacun lancé seul (`--maxWorkers=1`), en UTC puis à Berlin, par un lanceur `nohup` ; détail dans `bancs/resume-bancs.txt`.
**52 exécutions : 50 vertes, 2 rouges**. Les 2 rouges sont `keine-paie` (UTC et Berlin) : **préexistants, hors SQL c2, déjà
pris par la COORDINATION 1** (voir plus bas).

- **c2-patchs-sql** :
  - `f39-b1` 3/3, `f39-b2` 3/3, `f40-s1` 4/4, `f40-s2` 3/3, `f40-s3` 3/3, `f44-ereignis-frist` 5/5 ;
  - `chat-ereignis-503600` 8/8 ;
  - `zwei-tabs-c2-server-1219` 3 + 1 « expected fail » (le constat).
- **Listes** :
  - `vertretung-pglite` 24/24, `g6-inverse-gardes` 10/10, `wache1` 9/9, `migrationen-versionen-eindeutig` 1/1 ;
  - **`7-ereignis-start-pglite` 16/16**, avec le `NACH_661000` de n (730000, 730700, 200000, 595600).
- **V2** :
  - `signal-marken-1218` 5/5, `ueberwachung-r8-pglite` 7/7 ;
  - `ereignisse-r10-pglite` 16/16, `befund-l2-pglite` 8/8 ;
  - `speicher-r6-pglite` 5/5, `audit-g6-wohnort-pglite` 3/3 ;
  - `r33-recette` 5/5, `concept-reste-1213` 7/7, `material-objekt-1213` 7/7.
- **Relectures** : `relecture-migrations-m` 8/8, `relecture-pose-l` 4/4, `relecture-pose-m` 3 + 3 « expected fail ».

**Le cas 7-ereignis / NACH_661000 (genre 08m) n'est pas réel en n** : la liste de n contient déjà 200000. Le banc est vert sans
complément, donc aucun patch.

**`keine-paie`, rouge 2/419 sur n nue** (`453bb89053` et `f07082ce10`, UTC et Berlin). Constat seulement, rien n'a été touché :
- ① `src/modules/v2/ansicht/zweiter/zweiterStand.js → src/lib/rechte.js → src/lib/lohnKontoProfile.js` ;
- ② `src/modules/v2/audit104/HeuteZuerst.jsx → src/lib/fixProfileSicht1216.js → src/lib/roles.js → src/lib/lohnKontoProfile.js`.

Les chemins ont été lus dans la sortie du banc, sans ouvrir de fichier de paie. La COORDINATION 1 a déjà pris ces deux rouges
(REPONSES 02:12 : A60 / RACCORD ; #104 HeuteZuerst bloqué avant la prod). L'origine c2 de ② (a256184cca) est analysée par le lot I112.

## Règles tenues

- PGlite seulement. Aucun fichier de paie ouvert ; `keine-paie` a seulement été lancé.
- Aucune garde touchée, aucun fichier de code modifié : cette branche ne contient que ce dossier.
- Git : fichiers nommés un à un, commits `COMPTE2 <compte2@bus>`. Ni `add -A`, ni stash, ni `--no-verify`, ni force-push, ni PR.
