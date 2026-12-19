# SAUT-M-VERS-N — le saut SQL réel prod m → pose n, prouvé dans PGlite (C2, lots I114 et I118, 19.12.2026)

Écrit par la fenêtre C2-ESSAI-M-SQL (reprise pour le lot I114 « C2-SAUT-M-VERS-N »), pour la COORDINATION 2.
- **Prod** = pose m `cff1236f3d` (dernière migration `20261218540100`). **Cible** = `reprise/pose-1218-n-essai` @ `f07082ce10`.
  - Au moment du PRÊT, la tête distante de n est `436faa2846`. Elle n'a **aucun** changement sous `supabase/` depuis f07082ce10.
- **PGlite seulement** : aucune vraie base, ni prod ni staging, aucune clé `read_from`. Aucune migration touchée. Aucun fichier de paie ouvert.

## Verdict

- **Le saut est sûr côté SQL.**
  - 16 migrations, toutes avec leur inverse.
  - Aucune migration de m n'est modifiée dans n.
  - Aucune porte de droits redéfinie, aucune policy touchée, aucun objet retiré, aucune donnée effacée à l'aller.
  - Le re-aller rend n **à l'octet**, en UTC et à Berlin.
- **L'inverse complet ne rend PAS m à l'octet.** Les écarts sont **tous voulus et écrits dans les en-têtes des inverses** (§3) :
  - 3 tables restent (« nie löschen »), avec leurs 3 lignes `tabellen_klassen` ;
  - la fonction-clé `zwilling_chat_ereignis_an()` reste (inerte, service_role seul).
  - Tout le reste revient à l'octet : fonctions, ACL, déclencheurs, policies, colonnes, contraintes, index, enums, et le **contenu** de toutes les autres tables.
- **I118 (§5), avec de vraies lignes** :
  - **RISQUE** sur l'inverse de 581000 : un ordre `rueckgaengig_laeuft` redevient `ausgefuehrt` sans trace. Patch `besoins/saut-m-n/01`, prouvée.
  - 600000, seule réécriture à l'aller, tient ses cas limites (NULL, 29.03 et 25.10 à Berlin, umlauts) : aller → inverse → aller = n.
  - L'ALTER de 581000 dure environ 19 ms pour 100k lignes, sous ACCESS EXCLUSIVE.
- Défauts « propriétaire » : **aucun**. `audit.mjs --base m --mit n` signale 34 « à unir à la fusion ». Ce sont les lignes `NACH`, `SANS_AUCH` et `ETAT-CIBLE`, absentes de m et présentes dans n : attendu, et 0 défaut sur n seule (lot I102).

## 1. Les 16 migrations de n absentes de m, dans l'ordre d'application

- **Ordre** : tri des noms, plus la règle `VORHER`. Celle-ci ne concerne que 2026-09, donc elle est sans effet ici.
- Les 16 trient toutes **après** 540100, la dernière de m : aucune ne s'intercale.
- m n'a aucune migration absente de n. `git diff --name-status cff1236f3d f07082ce10 -- supabase/migrations supabase/rollback` : ajouts seulement.
- **Propriétaire** : lu à l'en-tête de chaque fichier.
  - **c2** = les 6 correctifs C2-PATCHS-SQL renumérotés par le compte 1 (595000 → 595600) + F16 (503600).
  - Les migrations écrites par DOSSIER ou RACCORD **après** une relecture du compte 2 (540300, 570000, 580000, 581000, 590000) sont **C1**.
- **Fonctions, objets, droits** : mesurés par le banc, migration par migration. Chaque aller est relevé avant et après.
  - Une redéfinition par `execute` (560000) est donc vue, même si son texte n'est pas visible.
- « Droits sur l'existant » = un `proacl`, `relacl` ou `attacl` qui change sur un objet qui existait déjà, ou toute policy créée, changée ou retirée.

| # | Migration | Propriétaire | Inverse | Tables créées · classe wache1 | Fonctions nouvelles | Fonctions redéfinies | Autres objets | Droits sur l'existant | Données à l'aller (banc : lignes + md5 du contenu) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `20261218540200_v2_dossier_vorpruefung` | C1 | oui | `zwilling_entscheidung_vorpruefungen` · betrieb | `v2_dossier_vorgeprueft`, `v2_dossier_vorpruefung_an`, `zwilling_entscheidung_vorpruefen` | `zwilling_entscheidung_entscheiden` | — | aucun | +1 ligne `tabellen_klassen` |
| 2 | `20261218540300_v2_ticks_datum_sicher` | C1 | oui | — | `v2_datum_oder_null`, `v2_ts_oder_null` | `v2_befund_l2_ticken`, `v2_ereignisse_r10_ticken` | — | aucun | aucune |
| 3 | `20261218550000_v2_dossier_zweiter` | C1 | oui | `zwilling_entscheidung_zweite` · betrieb | `v2_dossier_zweite_zeile`, `v2_dossier_zweiter_an`, `zwilling_entscheidung_zweite_lesen`, `zwilling_entscheidung_zweiter_setzen`, `zwilling_entscheidungen_meine` | — | — | aucun | +1 ligne `tabellen_klassen` |
| 4 | `20261218560000_fix_403_rest` | C1 | oui | — | — | `autopilot_stufen_lesen`, `dispo_chat_angeheftet_lesen`, `dispo_dm_stumm_lesen`, `team_reaktionen_lesen`, `vertrag_kontingent_freigaben_lesen`, `zwilling_ablauf_stufen_lesen`, `zwilling_auftraege_lesen`, `zwilling_eine_hand_lesen`, `zwilling_schutz_regler_lesen` | — | aucun | aucune |
| 5 | `20261218570000_v2_dossier_zweiter_entscheider` | C1 | oui | — | — | `zwilling_entscheidung_zweiter_setzen` | — | aucun | aucune |
| 6 | `20261218580000_selbst_rueckgaengig_version` | C1 | oui | — | `zwilling_selbststaendigkeit_zuruecknehmen` | — | — | aucun | aucune |
| 7 | `20261218581000_vernetzung_rueckgaengig_reservieren` | C1 | oui | — | `zwilling_auftrag_rueckgaengig_abschliessen`, `zwilling_auftrag_rueckgaengig_reservieren` | — | `zwilling_auftraege.zwilling_auftraege_status_check` | aucun | aucune |
| 8 | `20261218590000_v2_dossier_zwei_tabs` | C1 | oui | `zwilling_entscheidung_reservierung` · betrieb | `v2_dossier_zwei_tabs_an`, `zwilling_entscheidung_reservieren` | `zwilling_entscheidung_entscheiden` | — | aucun | +1 ligne `tabellen_klassen` |
| 9 | `20261218595000_v2_dossier_grund` | **c2** | oui | — | — | `v2_dossier_verbotene_schluessel` | — | aucun | aucune |
| 10 | `20261218595100_v2_r10_schicht_offen_schliessen` | **c2** | oui | — | — | `v2_ereignisse_r10_ticken` | — | aucun | aucune |
| 11 | `20261218595200_v2_l2_konflikt_gedeckt` | **c2** | oui | — | — | `v2_befund_l2_ticken` | — | aucun | aucune |
| 12 | `20261218595300_v2_ueberwachung_puls_gruppen` | **c2** | oui | — | — | `zwilling_ueberwachung_stand` | — | aucun | aucune |
| 13 | `20261218595400_v2_signal_marken_serverzeit` | **c2** | oui | — | — | `v2_signal_marken_vorwaerts` | — | aucun | aucune |
| 14 | `20261218595600_zwilling_ereignis_frist_vorwaerts` | **c2** | oui | — | — | `zwilling_ereignis_melden` | — | aucun | aucune |
| 15 | `20261218600000_projekte_deckel` | C1 | oui | `zwilling_projekte_deckel_vorher` · system | — | — | — | aucun | +1 ligne `tabellen_klassen` ; **contenu de `zwilling_ablauf_deckel` réécrit** (422 lignes, même nombre) ; sauvegarde des valeurs d'avant dans `zwilling_projekte_deckel_vorher` (18 lignes) |
| 16 | `20261219503600_v2_chat_ereignis` | **c2** | oui | — | `zwilling_chat_ereignis_an` | `zwilling_ereignis_profile`, `zwilling_ereignis_titel` | — | aucun | aucune |

Bilan :
- **0 migration sans inverse.**
- **0 changement de droits** sur un objet existant. Les fonctions redéfinies gardent exactement leurs `grant` et `revoke` ; 560000 redéfinit 9 lectures, mêmes ACL.
- **0 policy** créée, changée ou retirée.
- **0 objet retiré.**
- 4 tables nouvelles, chacune avec sa classe wache1 : 3 `betrieb` + 1 `system`.
- Une seule contrainte changée : 581000 élargit `zwilling_auftraege_status_check` avec `rueckgaengig_laeuft`.
- Les nouvelles fonctions et tables : leurs droits sont dans `bancs-saut-m-n/saut-releve-*.json` (`pro_migration`).

## 2. Chaîne PGlite : base m → aller n → inverse complet → re-aller

Banc jetable : `bancs-saut-m-n/saut-m-n-pglite.test.js.txt`, sur le monde complet (`_welt.js`).
- **Monde m** : la chaîne entière **sans** les 16, joués dans l'arbre n. `_welt.js`, `_pglite-dekor.js`, `seed.sql`, `supabase/baseline` et
  `migrations-bootstrap.mjs` sont identiques entre m et n.
  - **Contre-épreuve** : le même relevé fait dans l'arbre **m nu** est égal au monde m de l'arbre n (`m_baum_gegen_m_welt = []`), en UTC et à Berlin.
- **Comme en prod** : le saut est joué sur la base m déjà **peuplée** (seed + droits de prod), dans cet ordre :
  1. les 16 allers un à un ;
  2. les 16 inverses dans l'ordre inverse ;
  3. les 16 allers à nouveau.
- **Relevé** :
  - fonctions de `public` (`pg_get_functiondef` + `proacl`), déclencheurs, policies (`pg_policies`) ;
  - relations (sorte, RLS, `relacl`), colonnes (type, not null, défaut, `attacl`), contraintes, index, enums ;
  - **et pour chaque table, le nombre de lignes et le md5 de son contenu**.

| Contrôle | UTC | Europe/Berlin |
|---|---|---|
| monde m de l'arbre n = arbre m nu (18353 entrées) | ok | ok |
| aller : n = 18426 entrées ; détail par migration (§1) identique dans les deux fuseaux | ok | ok |
| **re-aller = n à l'octet** (schéma) | **ok** | **ok** |
| inverse complet = m, sauf les écarts du §3 (47 entrées de schéma : 46 sur les 3 tables gardées — colonnes, contraintes, index, relations — et la fonction-clé) | ok, écarts voulus | ok, écarts voulus |
| contenu des tables après l'inverse = m, sauf `tabellen_klassen` (587 lignes au lieu de 584 : les 3 classes des tables gardées) | ok | ok |
| code de sortie | 0 | 0 |

Données à l'aller, mesurées :
- `tabellen_klassen` : 584 → 588 lignes ;
- `zwilling_ablauf_deckel` : 422 lignes, **contenu réécrit** par 600000 (plafond « projets ») ;
- nouvelle table `zwilling_projekte_deckel_vorher` : 18 lignes ;
- 3 nouvelles tables vides.

Après l'inverse, le contenu de `zwilling_ablauf_deckel` est **identique à m, à l'octet** (même md5).

## 3. Signalements

| Point | Où | Constat | Gravité |
|---|---|---|---|
| Migration sans inverse | — | aucune | — |
| Inverse qui ne rend pas m à l'octet | `540200`, `550000`, `590000` | la table (`zwilling_entscheidung_vorpruefungen`, `…_zweite`, `…_reservierung`) **reste**, avec sa classe `betrieb`. En-têtes : « RESTE (relectures : nie löschen) », « qui a été nommé, par qui, quand : nie löschen », « RESTE ». Le re-aller passe dessus sans erreur (`if not exists`), et n est retrouvé à l'octet. | voulu |
| Inverse qui ne rend pas m à l'octet | `503600` | `zwilling_chat_ereignis_an()` reste. En-tête : « La fonction-clé est laissée (inerte, service_role seul) ». | voulu (déjà vu par audit.mjs, « à trancher ») |
| Porte de droits (grant/policy) redéfinie | — | **aucune** : 0 ACL changée sur un objet existant, 0 policy touchée | — |
| DROP de donnée à l'aller | — | **aucun** : ni `drop table`, ni `drop column`, ni `delete`, ni `truncate`. Seul effet sur des données existantes : 600000 réécrit `zwilling_ablauf_deckel`, après en avoir sauvé l'état d'avant. | voulu |
| DROP de donnée à l'inverse | inverse `600000` | remet `zwilling_ablauf_deckel` et `zwilling_ablauf_stufe` depuis la sauvegarde, **puis** `drop table zwilling_projekte_deckel_vorher` (la sauvegarde elle-même). Prouvé : le contenu de `zwilling_ablauf_deckel` revient à m à l'octet. | voulu ; ordre à tenir : l'en-tête dit « à jouer AVANT l'inverse de 202200 » |
| Donnée modifiée à l'inverse | inverse `581000` | `update zwilling_auftraege set status = 'ausgefuehrt' where status = 'rueckgaengig_laeuft'`, puis le `CHECK` de m revient. Documenté (« un retour interrompu redevient défaisable »). **Exercé par I118 (§5)** : 4 lignes `laeuft` → `ausgefuehrt`, indiscernables d'un ordre jamais défait ; le re-aller ne les rend pas. | **RISQUE** (I118) : patch `besoins/saut-m-n/01` |

## 4. audit.mjs (compte 1)

- `--base cff1236f3d --mit f07082ce10 --rejouer`, avec la version suivie dans n.
  - **Code 1** : 34 défauts, **tous** « fusion (COORD) ». Ce sont les lignes `NACH`, `SANS_AUCH` et `ETAT-CIBLE` des 16 migrations, présentes dans n et absentes de m.
  - **0 défaut propriétaire.**
  - Rejeu PGlite (inverse de chaque migration dans une transaction annulée) : 1630 migrations jouées, **0 défaut au rejeu**.
  - La seule cellule non vide est la ligne `SANS_AUCH` de 560000 (9 fonctions redéfinies), elle aussi « à unir à la fusion ».
- Sur n seule (`--base f07082ce10`, lot I102, `reprise/c2-union-nach-n-1219`) : **0 défaut**.
- Rapport complet : `bancs-saut-m-n/audit-saut-m-n.md`.

## 5. Exercice du saut avec de vraies lignes (lot I118 « C2-SAUT-EXERCE », 19.12.2026)

Banc jetable : `bancs-saut-m-n/saut-exerce-pglite.test.js.txt`, à copier sous `src/__tests__/c2-saut/` d'un arbre n.
- Même monde m qu'I114, **peuplé de cas limites avant le saut**.
- Scénarios `EXERCE_SZENARIO=A|V|P2`.
- Relevés : `bancs-saut-m-n/saut-exerce-releves.txt` et `bancs-saut-m-n/saut-exerce-grep.txt`.
- Chaque banc seul, `--maxWorkers=1`, en `TZ=UTC` et en `TZ=Europe/Berlin`. **Tous en code 0** : 13 passages (A 9, V 2, P2 2).
- **Fuseau** : PGlite reçoit `TZ=Europe/Berlin` du processus comme `Etc/GMT-1`, un décalage fixe sans heure d'été. C'était aussi le cas des relevés « Berlin » d'I114.
  - Le scénario A est donc rejoué une 3e fois avec `set timezone to 'Europe/Berlin'` en session (`EXERCE_PG_TZ`).
  - Là, les deux 02:30 du 25.10 (+02 et +01) restent distincts à l'aller, à l'inverse et au re-aller.

### 5.1 Inverse 581000 avec de vraies lignes — RISQUE
- **Monde m** : 9 ordres `zwilling_auftraege`.
  - Statuts : 6 `ausgefuehrt`, 1 `rueckgaengig`, 1 `fehler`, 1 `einspruch_frist`.
  - NULL dans `grund`, `ergebnis`, `erstellt_von`, `ausgefuehrt_am`, `einspruch_bis` ; `grund` vide ; umlauts (« Übergabe Größe – Prüfung ÄÖÜäöüß »).
  - Instants : `2026-03-29 00:59:59.999999Z`, `01:00Z`, `01:30Z`, `02:00Z` ; `2026-10-25 00:30Z`, `01:00Z`, `01:30Z`, `01:59:59Z`.
- **Après l'aller** : 4 des 6 `ausgefuehrt` passent à `rueckgaengig_laeuft`, comme le fait `zwilling_auftrag_rueckgaengig_reservieren`. `vernetzung_auftrag_schritt` ne change alors que `status`.
- **Après l'inverse complet** :
  - les 4 lignes sont `ausgefuehrt`, toutes leurs autres colonnes inchangées ;
  - `zwilling_auftraege` est **à l'octet celle de m** (même md5) ;
  - les 5 autres ordres ne bougent pas.
- **Après le re-aller** : les 4 restent `ausgefuehrt`, donc `zwilling_auftraege` ≠ l'état d'avant l'inverse. Toutes les autres tables = n, hors colonnes `now()`.
- **Verdict : perte d'information.** Un retour interrompu (le geste métier a pu s'écrire) devient un ordre « jamais défait ». Dans m, « Rückgängig » redevient possible : double retour métier (défaut F48).
  - → **RISQUE**, patch `besoins/saut-m-n/01` : trace dans la table gardée `zwilling_auftraege_laeuft_vorher` avant de rabattre le statut.
  - **Prouvé** (A + `EXERCE_INVERSE_581000`, trois fuseaux, code 0) : 4 lignes tracées, tout le reste comme sans la patch (`tabellen_klassen` +1), inverse ×2 = ×1.
  - Choix `fehler` contre `ausgefuehrt` : laissé à C1 (`besoins/saut-m-n/LISEZ-MOI.md`).

### 5.2 Migrations qui réécrivent des lignes à l'aller (grep hors corps de fonction)
- Méthode : `$tag$…$tag$` remplacés, commentaires retirés, découpage par `;`.
- **Aucun `update`, `delete`, `insert … select` ni `truncate` au niveau du fichier** dans les 16 allers. Tout passe par des blocs `do`, lus un à un :

| Migration | Bloc `do` | Écrit |
|---|---|---|
| 540200, 550000, 590000 | `$kl$` | `insert … values … on conflict do nothing` dans `tabellen_klassen` (1 ligne, table neuve) |
| 560000 | `$do$` | **aucune ligne** : `execute` de `create or replace function` (greffe dans 9 lectures) |
| 600000 | `$kl$` | `insert … select … from (values …)` dans `tabellen_klassen` (1 ligne) |
| 600000 | `$pd$` | **les seules réécritures** : 2 × `insert … select` dans `zwilling_projekte_deckel_vorher` (sauvegarde) ; `insert … on conflict do update` dans `zwilling_ablauf_deckel` ; `update zwilling_ablauf_stufe … where stufe > deckel` |

- Inverses : 581000 (`update` au niveau du fichier, §5.1) ; 600000 (2 blocs `do` : `delete`, `insert … on conflict do update`, puis `drop table` de la sauvegarde) ; 560000 (`execute`, fonctions seulement).
- **Paie** : aucune des 16 ne touche une table de paie. 600000 exclut `zwilling_ablauf_kette.paie`, et les 9 Abläufe sont `paie = false` dans le monde. Aucun fichier de paie ouvert.
- **Cas limites de 600000** (monde m, avant le saut), sur les 9 Abläufe :
  - `zwilling_ablauf_stufe` : 4 (eigen, `gesetzt_am` 29.03 01:30Z = 03:30+02, umlauts) ; 3 (kette, `gesetzt_von` NULL, `grund` NULL, 25.10 00:30Z = 02:30+02) ; 5 (25.10 01:30Z = 02:30+01) ; 1 (sous le plafond, 29.03 00:59:59.999999Z) ; 2 (`grund` vide) ; 4 Abläufe sans ligne ;
  - `zwilling_ablauf_deckel` : la ligne de `D2.projektierung.pruefung` est **effacée** (vorher = null) et `domaene` = NULL pour `tafelAufgaben`.
- **Aller** : les niveaux passent de 4, 3, 5, 1, 2 à 2, 2, 2, 1, 2 (1 n'est pas relevé) ; `gesetzt_*` et `grund` intacts. Plafond 2 pour les 9 : la ligne effacée est recréée, `domaene` remise.
- **Inverse** : de nouveau 4, 3, 5, 1, 2, avec les mêmes instants et textes ; la ligne `pruefung` est effacée de nouveau ; `domaene` NULL revient. `zwilling_ablauf_deckel` et `zwilling_ablauf_stufe` = m **à l'octet**.
- **aller → inverse → aller = n** pour toutes les tables, en empreinte sans les colonnes `now()`, dans les trois fuseaux.
  - Les 2 seules colonnes concernées : `tabellen_klassen.geaendert_am` (la ligne de 600000, retirée puis remise) et `zwilling_projekte_deckel_vorher.gesichert_am`.
  - Un 2e tour est stable : inverse₂ = inverse₁ à l'octet ; re-aller₂ = re-aller₁ hors `now()`.
- **Variante clé `vernetzung:auto_max_1217` AN** pendant tout le saut, déclencheur de 202000 actif : mêmes résultats.
  - Une seule différence : dans m déjà, le déclencheur avait rabattu le 5 de `nachtragAbrechnen` à son plafond de m (3). L'inverse rend ce 3, donc = m.

### 5.3 Verrous et durée de l'ALTER de 581000
- Seul `ALTER` sur une table existante : `drop` + `add constraint zwilling_auftraege_status_check`.
  - Verrou lu dans `pg_locks` : **AccessExclusiveLock**, gardé jusqu'au commit de la migration.
  - `add` parcourt la table.
- PGlite, médiane de 3 (UTC = Berlin à 1 ms près) : environ 0,2 ms pour 1 000 lignes.

| Lignes | ALTER du dépôt | `add … not valid` | `validate` (ShareUpdateExclusiveLock) | Inverse (10 % `laeuft`) |
|---|---|---|---|---|
| 10 000 | 3 ms | 1 ms | 2 ms | 13 ms |
| 100 000 | 19 ms | 1 ms | 18 ms | 134 ms |

- Saut entier sur le monde peuplé : 37 à 48 ms (581000 : 2 à 3 ms ; 600000 : 5 à 6 ms).
- **Proposition** `besoins/saut-m-n/02` (facultative, non appliquée) :
  - `lock_timeout` et `not valid` dans 581000 ;
  - `VALIDATE` dans une migration neuve **581001**, car dans la même transaction le verrou de l'`add` est gardé jusqu'au commit.
  - **Prouvée** (P2, UTC et Berlin, code 0) : même définition, validée, que n du dépôt.
- **Avis** : le parcours est négligeable aux volumes attendus. Le vrai risque en prod est **l'attente du verrou** derrière une longue transaction ; `lock_timeout` suffit.

## Règles tenues

- PGlite seulement, aucune vraie base. Aucune migration ni aucun inverse modifié.
- Aucun fichier de paie ouvert.
- Branche de docs seulement : le banc est en `.txt`, les relevés en `.json`.
- Git : fichiers nommés un à un, commits `COMPTE2 <compte2@bus>`. Ni `add -A`, ni stash, ni `--no-verify`, ni force-push, ni PR.
