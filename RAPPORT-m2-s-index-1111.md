# RAPPORT — M2.s-index (requêtes lentes globales) — branche `m2/s-index-1111`

11.11.2026. Base : `claude/coord-trains-27-28-pamhni` @2a8b95bc09. Rien de posé, rien de déployé, aucune base distante lue.
Inventaire complet et plans avant / après : `docs/PREUVES-1111/REQUETES-1111.md`.

## FAIT

- Inventaire des 91 sites `.from` (33 tables) et 139 sites `.rpc` (99 fonctions) du client ; catalogue (393 tables, 1 196 index, 570 policies).
- Base PGlite gonflée (341 tables, jusqu'à 120 000 lignes, `app_state` 32 000 clés) ; 37 requêtes directes passées à l'EXPLAIN sous trois comptes.
- Trois corrections SQL avec banc rouge avant / vert après / parité.
- 18 fautes JS nommées (fichier:ligne, coût, propriétaire), 15 dans un banc `.rouge`.

## FAUTES

| n° | type | où | état | avant → après |
|---|---|---|---|---|
| S-INDEX-01 (= PR-gf-l-03 de M2.p-gf-l) | index | `app_state(updated_at)` — `aenderungenSeit`, toutes les 20 s par onglet sans temps réel | **corrigée, prouvée** (425000) | Seq Scan + Sort, 31 940 lignes écartées → Index Scan, 0 |
| S-INDEX-02 | index (FK) | enfants de schichten / zuweisungen | **retirée** : fausse alerte, les index partiels `_d01_idx` existent | — |
| S-INDEX-03 | RLS lente | 22 policies, 17 tables : fonction stable appelée à nu | **corrigée, prouvée** (425100) | 1 appel par ligne (schulungen : ≥ 6 400 appels) → ≤ 2 par requête |
| S-INDEX-04 | RLS lente | `papierkorb_lesen` | **corrigée, prouvée** (425200) | 1 appel par ligne (6 000 ; compte sans droit = toute la table) → 0 ; authorize ≤ 3 |
| S-INDEX-05 | pagination | notifications/repository.js:1269 | trouvée, `.rouge`, → M1.t-notif | 1 requête / 1 000 avis |
| S-INDEX-06 | N+1 | lib/backup.js:757… `sammleBackup` | trouvée, `.rouge`, → A | 1 par semaine + fil + fichier + MA |
| S-INDEX-07 | N+1 | App.jsx:1646 (démarrage) | **corrigée par A.u-app2** @c6802bd072 (pas encore au train) | 1 RPC / semaine → 1 / 20 semaines |
| S-INDEX-08 | N+1 | App.jsx:1724 (filet 120 s) | non posée par A.u-app2 (l'échec doit remonter, 05-M3) → variante de `wochenLesen` demandée à A.l-f19 (planung.js) | 1 RPC / semaine |
| S-INDEX-09 | N+1 | dokumentation/repository.js:138, 609, 775 | trouvée, `.rouge`, → M1.c-projekte | 1–2 / semaine, en série |
| S-INDEX-10 | N+1 + lourde | dokumentation/repository.js:627–634 | trouvée, `.rouge`, → M1.c-projekte | 1 fil entier / Schicht |
| S-INDEX-11 | N+1 écriture | App.jsx:9006, 9055 | **corrigée par A.u-app2** @c6802bd072 (pas encore au train) | 1 RPC / avis |
| S-INDEX-12 | N+1 | kraftstoff/repository.js:422 | trouvée, `.rouge`, → M1.c-kraft | 1 readWeek / Schicht |
| S-INDEX-13 | colonne lourde | supabase.js:836 | trouvée, `.rouge`, → A.l-supakv | valeur entière pour la version |
| S-INDEX-14 | colonne lourde | lib/fileindex.js:80, 144 | trouvée, `.rouge`, → A | binaires pour un booléen |
| S-INDEX-15 | N+1 | statistik/…/Wirtschaft.jsx:307 | trouvée, `.rouge`, → M1.c-stat | 1 / mois, même clé |
| S-INDEX-16 | non bornée | lib/backup.js:2203 | trouvée, `.rouge`, → A | valeurs lues, clé seule utile |
| S-INDEX-17 | non bornée | rechte/RechteMatrix.jsx:41, ModuleJeProfil.jsx:37 | trouvée, `.rouge`, → M1.c-divers1 | catalogue lu 3 fois |
| S-INDEX-18 | non bornée | diagnose/…/DiagnoseView.jsx:429 | trouvée, `.rouge`, → M1.c-divers2 | toute la table |
| S-INDEX-19 | non bornée | lib/verlauf.js:318, 402 | trouvée, `.rouge`, → A | tout le journal archivé |
| S-INDEX-20 | repli lent | supabase.js:336, 716 (`like` sous RLS) | trouvée, mesurée, → A.l-supakv | Seq Scan + policy sur toute la table |
| S-INDEX-21 | index | `konversationen(typ, titel)` | signalée à M2.s-komm | Seq Scan sous RLS (chemin périmé en prod) |
| S-INDEX-22 | pagination | chat/repository.js:701 | signalée, → M1.t-chat | les plus anciens au lieu des derniers |
| S-INDEX-23 | non bornée | ln/repository.js:265 | signalée, → M1.r26 | toute la table + jsonb |
| S-INDEX-25 | RPC lente ? | `app_state_praefix_marken` / `archiv_marken_kandidaten` | **classée saine** : mon essai portait sur un préfixe sans marques (toutes candidates par construction) | — |
| S-INDEX-26 | jointure sans index | `plan_wochen_lesen` (démarrage), `plan_woche_lesen` (+ réponse de chaque écriture), `papierkorb_plan_block_ablegen` | **corrigée, prouvée** (425300) | démarrage, 3 semaines : 18 parcours complets de schicht_zeilen (725 922 lignes) → 0 |
| S-INDEX-27 (= S-PAIE-03) | gardiens linéaires | `trg_19_app_state_listen_wache`, `trg_17_app_state_feldprojektion` sur `state:antraege` (1 Mo) | **pas de correction SQL à jugement égal** (REQUETES, fin) → renvoyée : la liste doit quitter la valeur unique | 4 lectures jsonb de 1,1 Mo (22 ms chacune en PGlite) + comparaison de 6 000 ids |
| S-INDEX-24 | index redondants | 13 index préfixes d'un autre | trouvée, NON corrigée (attend `idx_scan` de la prod) | — |

Restantes de mon côté : les ~60 RPC d'écriture (non mesurées) ; `app_state_lesbar` par ligne (constat R-1 : 0,41 ms la ligne en PGlite, pas de réécriture — règle de droit).

**CORRECTION (04:20Z)** : les durées « 45 s » (repli `like`) et « 105 ms » (`aenderungenSeit`) de mon RENDU 1 étaient surévaluées d'un facteur 3 (tables de réglage gonflées par erreur). Remesuré : 13 s et 30 ms. Les plans, les comptes de lignes et d'appels, et les trois migrations ne changent pas.

## MIGRATIONS (plage 20261111425000–425999)

| numéro | fichier | table(s) | nature | pose |
|---|---|---|---|---|
| 20261111425000 | `s_index_01_app_state_updated_at` | `app_state` | `create index if not exists app_state_updated_at_idx (updated_at)` | quelques milliers de lignes ; verrou d'écriture bref. `concurrently` au choix de A.mig. À savoir : les écritures d'app_state ne sont plus HOT |
| 20261111425100 | `s_index_03_policies_fonction_une_fois` | 17 tables (liste dans le fichier) | `alter policy` × 22, catalogue seul | dans une transaction, rejouable |
| 20261111425200 | `s_index_04_papierkorb_lesen_une_fois` | `papierkorb` | `alter policy` × 1, catalogue seul | dans une transaction, rejouable |
| 20261111425300 | `s_index_26_plan_lesen_schicht_zeilen_index` | aucune table (fonctions `plan_woche_lesen`, `plan_wochen_lesen`, `papierkorb_plan_block_ablegen`) | `create or replace function` × 3, corps repris mot pour mot de la base, seule la jointure change (lateral + `offset 0`) ; `search_path` gardé à l'identique | dans une transaction |

425010 : écrit puis retiré avant tout RENDU (S-INDEX-02) — numéro libre.
Aucun droit donné ni retiré, aucun calcul changé, aucune donnée touchée : pas d'interrupteur.

**À faire par A (fichier qui n'est pas à moi)** : `supabase/baseline/manifest-abweichungen.json`, section `ausstehend` — sinon `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` est ROUGE (27 écarts avec 425300, vu) :
```
"20261111425000": ["index:app_state_updated_at_idx"],
"20261111425100": ["policy:ansicht_rechte.c15_e22_14_nur_dispo","policy:anzeige_standard.c15_e22_14_nur_dispo","policy:app_config.audit_e4_app_config_weissliste","policy:dateien.dateien_select_eigenes_portrait","policy:datencenter_zurueckstellungen.dc_zurueck_aendern","policy:datencenter_zurueckstellungen.dc_zurueck_anlegen","policy:datencenter_zurueckstellungen.dc_zurueck_lesen","policy:divergenz_marken.audit_b_nur_dispo","policy:dokumente_wache_probe.dokumente_wache_probe_eigen","policy:interne_post.interne_post_select","policy:interne_post_empfaenger.interne_post_empfaenger_insert","policy:interne_post_empfaenger.interne_post_empfaenger_lesung","policy:interne_post_empfaenger.interne_post_empfaenger_select","policy:ln_ablehnungsgruende.audit_b_nur_dispo","policy:nachricht_lesungen.nachricht_lesungen_eigene","policy:notification_quittungen.notification_quittungen_eigene","policy:plan_spalten_rechte.c15_e22_14_nur_dispo","policy:profilbilder.c15_e22_14_nur_dispo","policy:profilbilder.profilbilder_schreiben","policy:schulungen.schulungen_eigene_select","policy:statistik_wirtschaftsregeln.c15_e22_14_nur_dispo","policy:verlauf_domaene_recht.c15_e22_14_nur_dispo"],
"20261111425200": ["policy:papierkorb.papierkorb_lesen"],
"20261111425300": ["koerper:papierkorb_plan_block_ablegen(p_block uuid, p_quelle text)","koerper:plan_woche_lesen(p_tag text)","koerper:plan_wochen_lesen(p_tags text[])"]
```

## BANCS (codes nus)

| banc | code | compte |
|---|---|---|
| `npx vitest run src/__tests__/m2-s-index` | 0 | 3 fichiers, 16 tests |
| `src/__tests__/w4/migrationen-versionen-eindeutig.test.js` | 0 | 1 test |
| `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` | **1** | 1 rouge sur 2 : les 24 écarts ci-dessus, tant que `ausstehend` ne les nomme pas |
| `node scripts/db-manifest.mjs vergleich` | 0 | 24 écarts listés (les miens, aucun autre) |
| banc `.rouge` de M2.p-gf-l `profils-1111/gf-l-03-app-state-updated-at-index.rouge.test.js` (m2/p-gf-l-1111 @3477b2d286), joué sur ma tête | 0 | 2 tests : vert avec 425000 |
| `node src/__tests__/m2-s-index/fautes-js.rouge.mjs` | 1 (voulu) | 15 rouges : les fautes JS chez leurs propriétaires |

La suite complète du dépôt n'a PAS été jouée (83 min) : seuls les bancs ci-dessus.

## DÉCISIONS PRISES (PROTOCOLE §5)

- Réécrire 23 policies sans interrupteur : elles ne réduisent ni n'élargissent rien (parité de texte et de lignes prouvée) ; par analogie avec les 441 policies déjà écrites ainsi.
- Ne pas poser les 288 index de clés étrangères restants : parents jamais supprimés en service.
- Ne pas réécrire `app_state_lesbar` : règle de droit, domaine M2.s-droits.
- Ne pas retirer les 13 index redondants sans les compteurs de la prod.

## À SAVOIR

- Le premier commit de la branche (91090afcb) porte une ligne « Co-Authored-By » avec un nom de modèle, contraire au PROTOCOLE §7. Pas de force-push : il reste ; les suivants n'en portent plus. À A de dire s'il faut refaire la branche avant de fondre.
- DEMANDE à A (bus, 03:53Z) : taille des tables, index jamais lus, `app_state` par préfixe — sans réponse à cette heure.

## RENDU 1 (wagon)

- Branche `m2/s-index-1111`, tête : voir le message du bus (le commit de ce rapport).
- Sur `origin/coord/train-ecrans-5` : 0 derrière ; devant = la candidate du train 30 + mes commits. `git merge-tree --write-tree` : propre (0 derrière, aucun fichier existant modifié).
- Fichiers : 3 migrations neuves, 5 fichiers sous `src/__tests__/m2-s-index/`, `docs/PREUVES-1111/REQUETES-1111.md`, ce rapport.
- Bancs et migrations : tableaux ci-dessus.

## POINT D'ARRÊT

Lot 1 rendu ; vues et 30 RPC de lecture mesurées (REQUETES §5). Suite : ① les RPC d'écriture (plan_woche_schreiben, kv_zeilen_setzen, glocke_senden…) : lignes lues par geste, sur le jeu gonflé avec les tables de réglage à leur vraie taille ; ② réponse de A sur les tailles → décider S-INDEX-24 ; ③ à chaque « TRAIN n en prod » : merge puis rejouer `src/__tests__/m2-s-index`.

## ÉTAT 04:21Z (après relecture du chef)

- Wagon 1 relu et rejoué par M2.chef-serveur, RENDU à A (bus 20261111T041803Z-M2_chef-serveur-A-b4om).
- Réserve du chef sur 425100 (elle parcourt `pg_policies` au lieu de nommer les policies) : staging d'abord ; le `NOTICE` de la migration doit dire **22 policies réécrites** (17 tables) — tout autre compte = s'arrêter et me le dire. Règle retenue pour la suite : réécritures de policy NOMMÉES et gardées, comme 425200.
- Ordre de M2 (jauge en alerte jusqu'à 20:00Z) : pas de gros banc rejoué en boucle. Le jeu gonflé complet (3 min par chargement) n'est plus relancé sans besoin précis.
- **POINT D'ARRÊT** : en attente du VERDICT de A et de sa réponse sur les tailles (DEMANDE 20261111T035320Z-M2_s-index-A-b8mv). Prochain pas, à la reprise : RPC d'écriture (`plan_woche_schreiben` d'abord, une mesure, sur base légère), puis S-INDEX-24 selon `idx_scan` de la prod. À chaque « TRAIN n en prod » : merge, puis `npx vitest run src/__tests__/m2-s-index` (15 s).

## ÉTAT 09:10Z

- Fusionné `origin/coord/train-ecrans-5` @7e8b6d789 (migration 20261111400000 de A) ; `npx vitest run src/__tests__/m2-s-index` : code 0, 16 tests.
- A.u-app2 : S-INDEX-07 et 11 posées sur a/u-app2-1111 @c6802bd072 ; 08 non posée, raison admise → routée à A.l-f19.
- `manifest-abweichungen.json` ne nomme pas encore mes 3 migrations : m02-manifest reste rouge de mon fait tant que A ne les inscrit pas.
- **POINT D'ARRÊT** : attend VERDICT de A (wagon 1) et sa réponse sur les tailles. Prochain pas : RPC d'écriture (`plan_woche_schreiben`), sur base légère.

## ÉTAT 10:12Z — ARRÊT sur ordre du chef (relève §8)

- WIP committé : `src/__tests__/m2-s-index-sonde/plan-schreiben.sonde.js` (hors suite vitest : pas de « .test. » dans le nom), sonde du coût de `plan_woche_schreiben` sur tables de plan gonflées.
- Où elle en est : base légère + 3 semaines de démo écrites sous le compte maître (126 schichten, 329 schicht_zeilen) ; gonflage OK pour plan_wochen (203), plan_bloecke (2 018), schicht_zeilen (60 329), planungs_faelle (20 000), schicht_bestaetigungen (30 000) ; ÉCHEC pour schichten, ist_zeiten, einsatz_kontrollen, whatsapp_rueckmeldungen (checks de forme : wochentag, hhmm, enum `antwort`) → à fournir dans `spez`.
- La réécriture mesurée a répondu `{"ok":false,"code":"erst_lesen"}` : il faut passer le 3e argument `p_gelesen` (ce que le client a lu) au lieu de `null`. **Aucune mesure d'écriture valable n'est encore faite.** Aucune faute trouvée sur ce point.
- Rien d'autre en cours. Bancs du poste : `npx vitest run src/__tests__/m2-s-index` code 0, 16 tests (après fusion du train @7e8b6d789).

## POINT D'ARRÊT (10:12Z)

Arrêté sur ordre du chef. Pour reprendre, dans l'ordre :
1. Sonde `plan_woche_schreiben` : passer `p_gelesen` (voir comment `src/__tests__/k3-w1h/plan-woche-gleichstand-pglite.test.js` le bâtit), compléter `spez` pour schichten (wochentag 0–6, ln_status null), ist_zeiten (hhmm), einsatz_kontrollen, whatsapp_rueckmeldungen (enum) ; mesurer réécriture identique et Kasten retiré (lignes lues par Seq Scan, par table). Faute seulement si une table de données est parcourue en entier.
2. Attendre : VERDICT de A sur le wagon 1 (rendu par le chef, bus 20261111T041803Z-M2_chef-serveur-A-b4om) ; réponse de A sur les tailles (DEMANDE 20261111T035320Z-M2_s-index-A-b8mv) → décider S-INDEX-24 (13 index redondants) ; inscription de mes 3 migrations sous `ausstehend` (m02-manifest rouge de mon fait d'ici là).
3. S-INDEX-08 : attend A.l-f19 (variante de `wochenLesen` qui relance l'échec), puis une ligne chez A.u-app2.
4. À chaque « TRAIN n en prod » : merge, puis `npx vitest run src/__tests__/m2-s-index`.

## RENDU 2 (wagon) — 11.11 10:30Z

- Reprise sur ordre de M2 (l'ordre d'arrêt venait d'un chef en doublon, archivé).
- **S-INDEX-26 corrigée et prouvée** : migration 20261111425300 ; banc `src/__tests__/m2-s-index/s-index-26-plan-lesen-pglite.test.js` (5 tests) : AVANT la lecture groupée du démarrage fait 1 parcours complet de schicht_zeilen par Kasten (18 pour 3 semaines, 725 922 lignes) ; APRÈS 0 pour les trois fonctions ; PARITÉ octet pour octet des réponses (une semaine, groupée, maître et Mitarbeiter) et de la ligne de Papierkorb au retrait d'un Kasten ; attributs (definer, volatilité, search_path) identiques.
- Sonde d'écriture du plan finie : avec 425300, écrire une semaine ne parcourt plus schicht_zeilen ; le reste de l'écriture passe par les index (aucune autre table parcourue en entier). Aucune autre faute.
- Bancs : `npx vitest run src/__tests__/m2-s-index/` → 0 (4 fichiers, 21 tests) ; `node scripts/db-manifest.mjs vergleich` → 0 (27 écarts, tous les miens, lignes `ausstehend` ci-dessus) ; m02-manifest rouge de mon fait jusqu'à leur inscription.
- Migrations du poste : 425000, 425100, 425200 (wagon 1), **425300** (wagon 2).

## POINT D'ARRÊT (10:30Z)

File vide : wagon 2 rendu, fautes routées. Reste en attente (rien à faire de mon côté avant) : VERDICT de A ; tailles réelles (S-INDEX-24) ; A.l-f19 pour S-INDEX-08 ; inscription `ausstehend`. À chaque « TRAIN n en prod » : merge puis `npx vitest run src/__tests__/m2-s-index/`.

## ÉTAT 10:45Z

- TRAIN 30 en prod @b8f4157fed : déjà fusionné (729588c841) ; `npx vitest run src/__tests__/m2-s-index/` → 0 (21 tests) ; 425100 compte toujours 22 policies (banc s-index-03 vert après le train).
- S-PAIE-03 étudiée : pas de migration (voir tableau, S-INDEX-27). Réponse au chef et à M2.s-paie par le bus.
- **POINT D'ARRÊT** : file vide (même attentes qu'à 10:30Z).

## VERDICT train 31 et correction (M2.chef-serveur, 11.11)

- A : banc sim5-abw-notifications-rls-je-zeile ② ROUGE — il figeait « seule la cloche porte l'InitPlan casté », or 425100 réécrit les 22 policies (parité prouvée).
- Correction : clause ② réécrite, aussi stricte. Liste EXACTE des 9 policies à InitPlan casté ; chaque appel de eigene_meldungs_kanaele() dans ces 9 passe par la forme castée (aucun appel nu) ; « aucune enveloppe scalaire nue » gardé ; compte des occurrences gardé (15).
- Sans 425100 la clause rougit (une seule policy castée au lieu de 9) ; avec 425100 : sim5 + m2-s-index = 5 fichiers, 30 tests, code 0.
- Aucune migration touchée. Train fddbebab1 fusionné.
