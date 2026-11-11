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
| S-RT-04 | idempotence | `public.schreib_quittungen` | RETIRÉE : mon constat était FAUX. `schreib_quittung(p_intent)` supprime à chaque appel les quittances du compte de plus d'un jour. La table ne grossit donc pas sans fin (sauf pour un compte qui ne revient jamais). | RETIRÉE (lecture du source) |
| S-RT-05 | version | `public.app_state` | Clé supprimée puis recréée : la version repart de 1. | CLASSÉE sans correction : `app_state` n'a aucune policy DELETE, un compte connecté ne peut pas supprimer (banc : 0 ligne). Seul un geste du serveur (reset, migration) le fait. Un déclencheur de plus pour ce cas ne se justifie pas. |
| S-RT-08 | idempotence | `divergenz_setzen`, `baustellen_loeschlauf_oeffnen` | Insertion nue, sans clé : un double envoi fait deux marques / deux « Löschläufe » ouverts. Gestes d'administration (`config.write`), rares. | TROUVÉE par lecture, mineure, non corrigée (une déduplication changerait ce que rend la porte ; à décider avec le propriétaire de `baustelleCascade.js`) |
| S-RT-09 | version | `app_config.read_from` | Carte jsonb de TOUS les interrupteurs, écrite ENTIÈRE par qui la change (edge `konfig`, REST) : deux écritures croisées perdent un interrupteur sans refus. En SQL aucune autre écriture « carte entière ». | PORTE NEUVE 426100 `read_from_schalter_setzen` (clé par clé), banc rouge → vert. Additive : rien ne l'appelle encore. **DOUBLON** : M2.s-edge a écrit sa propre porte `konfig_read_from_setzen` (427100), réservée à `service_role` et appelée par `konfig`. Pour `konfig`, c'est la sienne qui compte. Je ne réécris pas ma migration (règle) : je recommande à A de NE PAS fondre 426100 (ni son banc), sauf besoin d'une porte générale plusieurs clés / `config.write`. |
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

## (1) Inventaire chiffré (catalogue de la candidate 2a8b95bc09, sans mes migrations)
Liste complète : `src/__tests__/m2-s-realtime/inventaire-1111.json` (une ligne par fonction : tables insérées / mises à jour / supprimées, `definer`, ouverte à `authenticated`, verrou, CAS, `on conflict`, verdicts). Générateur : `_inventaire.mjs` (même dossier).
Le classement est AUTOMATIQUE (expressions régulières sur le source) : c'est une lecture, pas une preuve.

| objet | nombre |
|---|---|
| fonctions du schéma public | 1359 |
| fonctions qui écrivent (insert / update / delete) | 360 |
| … dont RPC (hors fonctions de déclencheur) | 316 |
| … dont fonctions de déclencheur | 44 |
| RPC d'écriture ouvertes à `authenticated` | 145 |
| RPC d'écriture fermées (service, internes) | 171 |
| déclencheurs (non internes) | 531 sur 194 tables |

| verdict sur les 145 RPC ouvertes | nombre | preuve |
|---|---|---|
| idempotentes par construction (pas d'insertion nue, ou CAS) | 106 | lecture automatique |
| insertion nue, idempotence À PROUVER | 39 | 34 dans les domaines voisins (komm 25, flotte 4, chantier 4, paie 1), 5 chez moi |
| lisent puis écrivent sans verrou ni CAS (heuristique) | 56 | la plupart : `select … into` d'un droit, pas de la ligne écrite ; à juger par domaine |
| prouvées par banc chez moi | 9 | `app_state` REST (insert, update, upsert), `app_state_eigen_schreiben`, `app_state_setzen_mit_entfernen`, `verlauf_anhaengen`, `eventlog_kv_anfuegen` (+ `_tranche_anhaengen`), `read_from_schalter_setzen` |
| jugées par lecture du source chez moi | 21 | tableau (2) |

Répartition des 145 par domaine (préfixe du nom) : komm 79, chantier 20, flotte 14, paie 2, sans fenêtre (moi) 30.
Déclencheurs par table (les 10 premières) : app_state 72, dokumente_wache_probe 36, zuweisungen 12, schichten 10, profiles 7, mitarbeiter 6, buero_zeiten 6, plan_bloecke 5, notifications 5, todos 5. Liste entière dans le fichier.

## (2) Double envoi — domaines sans fenêtre s-*
notation, pflichten, todo, koordination / einsatzsteuerung, verwaltung, stammdaten n'ont AUCUNE RPC d'écriture à eux : ils écrivent par `app_state` (CAS du client, S-RT-01) et ses portes.

| RPC | double appel identique | verrou / CAS | preuve |
|---|---|---|---|
| `app_state` par REST (update avec version) | 2e = 0 ligne | CAS client ; serveur : 426000 | banc `app-state-stempel` |
| `app_state_eigen_schreiben` | 2e = PT409 (version) ou `unveraendert` | `for update` + version | banc |
| `app_state_setzen_mit_entfernen` | 2e = `kollision` | CAS | banc |
| `kv_eintraege_setzen`, `kv_zeilen_setzen`, `plan_index_setzen`, `plan_woche_schreiben_zeile` | 2e = `kollision` ou valeur égale | `for update` + CAS par entrée | lecture |
| `verlauf_anhaengen` | 2e = `bereits: 1`, 1 ligne | clé `event_idempotenz` | banc `double-envoi` (2 appels + 2e compte) |
| `eventlog_kv_anfuegen` / `_tranche_anhaengen` | 2e = `neu: 0`, compteur +1 une fois | verrou de la tranche, dédoublonnage par id | banc `double-envoi` |
| `rechte_setzen` | 2e = `geaendert: 0`, pas de 2e ligne de journal | delta (`on conflict do nothing` / delete), pas de carte entière | lecture. Pas la collision de PR-gf-c-03 : deux administrateurs sur deux droits différents ne se gênent pas ; sur le MÊME droit le dernier gagne, chacun journalisé. |
| `papierkorb_wiederherstellen_listen` | 2e refusé (version / entrée déjà rendue) | `for update` + CAS + `papierkorb_einmal_idx` | lecture |
| `papierkorb_wiederherstellen` | n'écrit qu'une ligne de journal | — | lecture, non prouvé |
| `mitarbeiter_umbenennen` | 2e = ancien nom introuvable | `for update` | lecture |
| `divergenz_setzen`, `baustellen_loeschlauf_oeffnen` | 2 lignes | aucun | lecture → S-RT-08 |
| `sicherung_ablegen`, `sicherung_tabellen_schreiben` | `on conflict` | — | lecture |
| `kollision_zaehlen` | compteur, +1 par appel voulu, frein `kv_kollision_drossel` | `on conflict` | lecture |
| `app_config` / `read_from` | carte entière = perte | aucun | banc `read-from-schalter` → S-RT-09 |
Autres écritures « carte entière » d'un jsonb partagé : en SQL, aucune (seule `material_miete_zeilen_schalten` écrit `app_config`, et elle retire UNE clé). Côté client : `src/modules/lohn/repository.js:103` écrit `lohn_konfig` en entier (miroir « best effort », domaine paie → INFO à M2.s-paie).

## (3) File hors ligne rejouée deux fois — ce que couvre la quittance
- La quittance (`schreib_quittungen`) est posée par UN déclencheur, sur `app_state` seulement (`trg_97_schreib_quittung`), et seulement si la requête porte l'en-tête `x-schreib-intent`.
- Le client pose l'en-tête sur : `update` / `insert` / `upsert` par REST, et les RPC `app_state_eigen_schreiben`, `_eintrag`, `_zeile` (`src/supabase.js:945-952`).
- SANS quittance (l'en-tête n'est pas posé) : `kv_eintraege_setzen`, `dokument_setzen`, `dokumente_entfernen`, `app_state_setzen_mit_entfernen`, `kv_zeilen_setzen`, `plan_woche_schreiben_zeile`, `plan_index_setzen`, `d9_index_setzen`. Elles écrivent `app_state` avec CAS : un rejeu donne `kollision`, pas un double effet. Pas de faute prouvée.
- SANS quittance et hors `app_state` : toutes les RPC des tables en lignes (les 39 « à prouver »). Leur idempotence ne peut venir que d'elles-mêmes : c'est le travail des fenêtres de domaine.
- L'interrupteur client `schreib_quittung` est éteint par défaut : aujourd'hui la file se protège par le CAS seul.

## (4) Relecture croisée des migrations neuves de m2/s-* (2e passage, 11.11 ~09:15Z)
23 fichiers neufs lus (hors 400000 du train) + mes 2 : s-paie 420000 · s-chantier 421000, 421100 · s-flotte 422000 · s-komm 423000, 423010, 423020, 423021, 423030, 423100, 423110, 423120, 423130, 423200, 423210, 423300 · s-droits 424000, 424100 · s-index 425000, 425100, 425200 · s-edge 427000, 427100.
Essai local : base du train 30 fusionné (@7e8b6d789), les 25 jouées DEUX fois, dans l'ordre des numéros puis à l'envers.
| question | réponse |
|---|---|
| ordre croissant, 2 passes | 1 erreur : **s-flotte 422000 n'est pas rejouable** (2e passe = sa propre exception « state:material porte déjà une part Dispo »). INFO à M2.s-flotte (bus …091429Z-…-eyqp). |
| ordre inverse | + 423120 et 423130 dépendent de 423030 (`komm_schalter_an`), interne à s-komm, sans effet si la pose suit les numéros |
| objets communs entre fichiers | 3, tous internes à s-komm (`team_gruppe_zitat_senden` 423020→423021 ; `eigene_meldungs_kanaele` et `sieht_anschlag` 423120→423130) : remplacements successifs, l'ordre des numéros compte |
| objets communs avec les miennes | aucun. Mais 427100 (s-edge) fait le travail de ma 426100 → voir S-RT-09 |
| déclencheurs de `app_state` | 72 → 73 : seul mon 426000 |
| déclencheurs au total | 531 → 535 : +1 moi, +3 s-komm 423210 ; s-chantier, s-flotte, s-droits, s-index, s-edge : 0 |

## Migrations (plage 20261111426000–426999)
- `20261111426000_s_rt_app_state_stempel_server.sql` — rejouable, n'agit que si l'interrupteur est allumé. **Ajoute 1 déclencheur à `app_state` : 72 → 73.** (wagon 1)
- `20261111426100_s_rt_read_from_schalter_setzen.sql` — rejouable, une fonction neuve, aucun déclencheur, rien ne l'appelle encore. (wagon 2)

## Interrupteurs
- `read_from["app_state:stempel"] = "server"` — AUS. Fiche : `docs/schalter/app-state-stempel.md`.

## Bancs (codes nus)
- `npx vitest run src/__tests__/m2-s-realtime` → 3 fichiers, 23 tests, code 0 (stempel 17, read-from 4, double-envoi 2).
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

## RENDU (wagon 2)
- Branche `m2/s-realtime-1111`, tête : ce commit (voir le bus). `origin/coord/train-ecrans-5` (train 30 @7e8b6d789, avec 20261111400000) FUSIONNÉ dans la branche (merge 1d45f7a56) : 0 derrière. Bancs rejoués après la fusion : 23 tests, code 0.
- Migration : 20261111426100 (porte `read_from_schalter_setzen`). Aucun déclencheur ajouté. Aucun interrupteur : la porte est additive, même droit que la RLS d'`app_config` (`config.write`) ou `service_role`.
- Bancs neufs : `read-from-schalter-pglite.test.js` (4), `double-envoi-pglite.test.js` (2). Dossier entier : 23 tests, code 0.
- Données : `inventaire-1111.json` + `_inventaire.mjs`.

## POINT D'ARRÊT (11.11 ~09:22Z) — attente VERDICT
- Train 30 EN PROD @b8f4157fed fusionné (merge dfdb6af61, aucune migration dans le delta : seul le manifeste). 0 derrière `origin/coord/train-ecrans-5`. Banc `src/__tests__/m2-s-realtime` : 3 fichiers, 23 tests, code 0.
- Wagon 1 (426000, `app_state` version et heure serveur, interrupteur `app_state:stempel` AUS) : chez A, VERDICT attendu. +1 déclencheur sur `app_state` (72 → 73) : borne hygiene ⑤ à monter par le lot L, pas ici.
- Wagon 2 : le chef a tranché — A prend 427100 (s-edge) et NE fond PAS 426100 ni son banc `read-from-schalter`.
- INFO envoyées : s-droits (S-RT-07), s-edge (PR-gf-c-04), s-paie (`lohn_konfig`), s-flotte (422000 non rejouable).
- En attente : VERDICT du wagon 1 ; 3 comptages de A (relayés par le chef).
- Ouvert : S-RT-08 (mineure), S-RT-07 (chez s-droits).
- File vide. À la reprise : relire la boîte, `git merge origin/coord/train-ecrans-5`, rejouer le banc, refaire la relecture croisée si un m2/s-* a poussé une migration.

## VERDICT train 31 et correction (repris par M2.chef-serveur, 11.11 ~10:35Z, fenêtre archivée)
- VERDICT A.chef-train (bus 20261111T100633Z-A_chef-train-M2_s-realtime-vxrv), dossier A.mig §10 (origin/a/mig-1111 @271faa7846) : 426000 ROUGE — déclencheur neuf sur app_state sans réalignement de la sonde ; banc lauf4/wache-sonden-t26 ③ rouge.
- Correction : migration NEUVE 20261111426200_s_rt_stempel_sonde_angleichen.sql (426000 n'est pas réécrite) = le bloc do $probe$ … dokumente_probe_wachen_angleichen() de 20261108250600. Rejouable. Aucun droit, aucune donnée.
- Train fusionné : origin/coord/train-ecrans-5 @fddbebab1 (merge, pas rebase).
- Bancs : sans 426200, `npx vitest run src/__tests__/lauf4/wache-sonden-t26-pglite.test.js` → 1 rouge (③), code 1 ; avec : `npx vitest run src/__tests__/lauf4/wache-sonden-t26-pglite.test.js src/__tests__/m2-s-realtime src/__tests__/w4/migrationen-versionen-eindeutig.test.js` → 5 fichiers, 31 tests, code 0.
- 426100 reste dans la branche (déjà poussée, non réécrite) : fonction additive que rien n'appelle (konfig .4 de s-edge n'utilise que 427100) ; A peut la poser sans effet ou ne pas la fondre.
- Manifeste (fichier de A) : entrées de 426000 + `trigger:dokumente_wache_probe.probe_trg_99z_app_state_stempel` (annexe C du dossier A.mig).
- POINT D'ARRÊT : correction rendue ; attente VERDICT du train 32.
