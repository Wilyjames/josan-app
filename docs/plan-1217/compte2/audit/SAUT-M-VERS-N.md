# SAUT-M-VERS-N — le saut SQL réel prod m → pose n, prouvé dans PGlite (C2, lot I114, 19.12.2026)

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
| Donnée modifiée à l'inverse | inverse `581000` | `update zwilling_auftraege set status = 'ausgefuehrt' where status = 'rueckgaengig_laeuft'`, puis le `CHECK` de m revient. Documenté (« un retour interrompu redevient défaisable »). **Non exercé par le banc** : le monde ne contient aucune ligne à ce statut. Lu dans le texte seulement. | voulu, à savoir |

## 4. audit.mjs (compte 1)

- `--base cff1236f3d --mit f07082ce10 --rejouer`, avec la version suivie dans n.
  - **Code 1** : 34 défauts, **tous** « fusion (COORD) ». Ce sont les lignes `NACH`, `SANS_AUCH` et `ETAT-CIBLE` des 16 migrations, présentes dans n et absentes de m.
  - **0 défaut propriétaire.**
  - Rejeu PGlite (inverse de chaque migration dans une transaction annulée) : 1630 migrations jouées, **0 défaut au rejeu**.
  - La seule cellule non vide est la ligne `SANS_AUCH` de 560000 (9 fonctions redéfinies), elle aussi « à unir à la fusion ».
- Sur n seule (`--base f07082ce10`, lot I102, `reprise/c2-union-nach-n-1219`) : **0 défaut**.
- Rapport complet : `bancs-saut-m-n/audit-saut-m-n.md`.

## Règles tenues

- PGlite seulement, aucune vraie base. Aucune migration ni aucun inverse modifié.
- Aucun fichier de paie ouvert.
- Branche de docs seulement : le banc est en `.txt`, les relevés en `.json`.
- Git : fichiers nommés un à un, commits `COMPTE2 <compte2@bus>`. Ni `add -A`, ni stash, ni `--no-verify`, ni force-push, ni PR.
