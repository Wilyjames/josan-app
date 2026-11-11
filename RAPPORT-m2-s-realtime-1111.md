# RAPPORT M2.s-realtime — temps réel et collisions côté serveur (11.11.2026)

Branche `m2/s-realtime-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Méthode : base PGlite locale (742 migrations + seed), catalogue lu par requêtes, chaque faute rejouée dans un banc. Aucune base distante lue.

## Fait
- Catalogue : 393 tables publiques, toutes avec RLS ; 531 déclencheurs ; `app_state` en porte 72.
- Publication `supabase_realtime` : 2 tables seulement, `app_state_signal` et `role_permissions`. `app_state` n'y est plus.
- 29 RPC qui écrivent `app_state` relues (verrou `for update`, CAS, `on conflict`).
- Broadcast privé (`realtime.send`) : charge vide, topics gardés par `realtime_thema_lesbar`.
- Quittance d'écriture (`x-schreib-intent`, `schreib_quittungen`) relue.

## Fautes
| n° | type | où | constat | état |
|---|---|---|---|---|
| S-RT-01 | version | `public.app_state` (porte REST) | Aucun CAS au serveur : un `update` de `value` sans `version` passe ; la version peut reculer. Un poste qui avait lu avant écrit `where version = n` et écrase l'autre sans refus. | CORRIGÉE derrière AUS (426000), banc rouge → vert |
| S-RT-02 | updated_at | `public.app_state` | Aucun déclencheur : `updated_at` = horloge du navigateur. Horloge en retard → la ligne échappe à `updated_at > seit` (`aenderungenSeit`). | CORRIGÉE derrière AUS (426000), banc rouge → vert |
| S-RT-03 | publication | `public.app_state_signal` | Le signal recopie la version : valeur changée, même version → le temps réel annonce « rien de neuf ». | CORRIGÉE par 426000 (la version monte), banc |
| S-RT-04 | idempotence | `public.schreib_quittungen` | Une ligne par intention d'écriture, jamais purgée (aucune fonction ne la vide). Pas de perte de saisie. Elle ne se remplit que si l'interrupteur client `schreib_quittung` est allumé. | TROUVÉE, NON corrigée : une purge est un DELETE → décision de Wilfrid. Proposition : garder 30 jours (un rejeu de file plus vieux n'existe pas), purge par tâche, derrière AUS. Taille en prod demandée à A. |
| S-RT-05 | version | `public.app_state` | Clé supprimée puis recréée : la version repart de 1. | CLASSÉE sans correction : `app_state` n'a aucune policy DELETE, un compte connecté ne peut pas supprimer (banc : 0 ligne). Seul un geste du serveur (reset, migration) le fait. Un déclencheur de plus pour ce cas ne se justifie pas. |
| S-RT-06 | idempotence | `public.ansprechpartner` + `src/data/repositories/stammdatenTabellen.js:561` | Lecture puis insertion, aucune contrainte unique sur (baustelle_id, name) : un double envoi ferait deux lignes. MAIS `ansprechpartnerZeileSchreiben` n'a aucun appelant : chemin mort aujourd'hui. | TROUVÉE, pas de correction (rien à corriger tant que le chemin dort ; à l'activation : index unique derrière AUS) |
| S-RT-07 | version | 25 tables miroir (`kv_version`) | Policy d'écriture pour `authenticated` sur des tables que seuls les déclencheurs devraient écrire ; une écriture REST directe ferait diverger le miroir du blob. Non prouvé par banc. | INFO envoyée à M2.s-droits (copie chef), domaine RLS. Essai local : les miroirs sont vides tant que `kv_spiegel` est éteint, donc rien à écrire dessus ici ; reste non prouvé. |

## Vérifié sans faute
- (b) Tables en lignes : 176 ont `updated_at`, 120 un déclencheur `BEFORE UPDATE` qui le pose ; les 56 autres ne sont écrites que par RPC ou déclencheur (`now()` dans le SQL), sauf `app_state` (S-RT-02) et les miroirs (S-RT-07).
- (c) Écritures directes du client hors `app_state` : `notifications`, `nachrichten` (M2.s-komm), `fahrzeuge` (M2.s-flotte), `ma_funktionen` (clé primaire (mitarbeiter_id, funktion) + `onConflict` : idempotent), `app_config` (upsert par clé), `ansprechpartner` (S-RT-06).
- (d) Audit en double : non. `profiles` et `push_subscriptions` ont deux déclencheurs `audit_zeile`, mais l'un pour INSERT/DELETE, l'autre pour UPDATE.
- (d) Récursion : seuls `chatindex_folgen` et `eventlog_stand_nach_markierung` réécrivent `app_state` depuis un déclencheur ; chacun écrit une AUTRE clé.
- (e) RPC sans verrou : `eventlog_kv_anfuegen` / `_tranche_anhaengen` verrouillent par `eventlog_kv_liste(…, true)` et dédoublonnent par `id` ; les `dispo_nachricht_*` passent par `_dispo_nachrichten_lesen` (`for update`) ; `kv_eintraege_setzen`, `app_state_eigen_schreiben`, `plan_woche_schreiben_zeile` verrouillent la ligne.
- (c) Double envoi sur `app_state` : rattrapé par le CAS (2e envoi = 0 ligne) ou par la fusion de la part (`unveraendert`).
- (f) `app_state_signal` : RLS de lecture `app_state_lesbar(key) OR app_state_hat_eigen(key)`, aucune valeur dans la ligne. `role_permissions` : lisible par tout compte connecté, comme par REST. Pas de fuite par le canal.
- (c) Plan, todos, corbeille : l'idempotence tient par contrainte unique — `schichten` (source_key ; woche_id, block_index, wochentag), `zuweisungen` (schicht_id, mitarbeiter_id), `plan_wochen` (tag), `plan_bloecke`, `schicht_zeilen`, `todos` (kv_id, vorschlag_key), `papierkorb` (`papierkorb_einmal_idx`). Aucune RPC ouverte à `authenticated` n'insère dans ces tables en direct.

## Migrations (plage 20261111426000–426999)
- `20261111426000_s_rt_app_state_stempel_server.sql` — rejouable, n'agit que si l'interrupteur est allumé. **Ajoute 1 déclencheur à `app_state` : 72 → 73.**

## Interrupteurs
- `read_from["app_state:stempel"] = "server"` — AUS. Fiche : `docs/schalter/app-state-stempel.md`.

## Bancs (codes nus)
- `npx vitest run src/__tests__/m2-s-realtime src/__tests__/w4/migrationen-versionen-eindeutig.test.js` → 2 fichiers, 18 tests, code 0.
- `npx vitest run src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js src/__tests__/srv-app-state-declencheurs src/__tests__/w4/rls-schreiben-eigene-eintraege-pglite.test.js src/__tests__/sans-collision` → 8 fichiers, 136 verts, 1 rouge, code 1.
  Le rouge est attendu : `hygiene-base/c-eventlog` ⑤ compte 72 déclencheurs, il y en a 73. Je n'ai pas touché ce banc (règle : le lot L le met à jour avec sa migration).

## RENDU (wagon 1)
- Branche : `m2/s-realtime-1111`. Tête : celle de ce commit (voir le message du bus).
- Sur `origin/coord/train-ecrans-5` : 0 derrière, 490+ devant (la branche porte la candidate du train 30) ; sur la candidate 2a8b95bc09 : 3 commits devant, 4 fichiers neufs.
- `git merge-tree --write-tree` avec `origin/coord/train-ecrans-5` et avec la candidate : propre.
- Fichiers : la migration 426000, `docs/schalter/app-state-stempel.md`, `src/__tests__/m2-s-realtime/_welt.js`, `…/app-state-stempel-pglite.test.js`, ce rapport.
- Bancs : ci-dessus. Un rouge connu et voulu (borne ⑤ : 72 → 73, à monter par le lot L ; avec les 17 migrations du lot L le compte final est à recalculer).
- Migration : 20261111426000. Interrupteur : `app_state:stempel`, AUS.
- À dire : mon premier commit (1cf74f5378) porte une ligne « Co-Authored-By » avec un nom de modèle. C'est contraire au §7. Pas de force-push : je ne peux pas l'effacer. Les commits suivants n'en portent plus.

## Demandes à A (comptages, lecture seule)
1. Prod et staging : `select count(*) from app_state a join app_state_signal s using (key) where s.version is distinct from a.version` (attendu 0).
2. Prod : `select count(*) from app_state where updated_at > now() + interval '5 minutes'` et `… where version = 0` (écritures à horloge fausse ou sans version).
3. Prod : `select count(*) from schreib_quittungen` (S-RT-04).

## POINT D'ARRÊT
Wagon 1 relu par le chef et rendu à A (bus 20261111T041355Z-M2_chef-serveur-A-nyle). Depuis : S-RT-04 (proposition, décision à prendre), S-RT-05 (classée, banc), miroirs (non prouvable en local).
Reste : VERDICT de A ; réponses aux 3 comptages ; à chaque « TRAIN n en prod » : merge de la tête puis rejeu de `src/__tests__/m2-s-realtime`. Pas d'autre faute ouverte dans mon poste.
