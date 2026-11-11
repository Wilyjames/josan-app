# REQUÊTES-1111 — inventaire des requêtes que l'app envoie au serveur (M2.s-index)

État : 11.11.2026, branche `m2/s-index-1111`, base `claude/coord-trains-27-28-pamhni` @2a8b95bc09 (742 migrations).
Tout est mesuré EN LOCAL (PGlite, toutes les migrations du dépôt, jeu gonflé). Aucune lecture du staging ni de la prod.
Les durées sont celles de PGlite (3 à 5 fois plus lent qu'un vrai PostgreSQL) : elles servent à COMPARER, pas à prédire. Ce qui fait foi : la forme du plan, le nombre de lignes lues, le nombre d'appels.

## 1. Ce qui a été compté

| quoi | nombre |
|---|---|
| sites d'appel `.from(…)` dans `src` (hors tests) | 91, sur 33 tables |
| sites d'appel `.rpc(…)` | 139, 99 fonctions nommées |
| tables `public` | 393 |
| index `public` | 1 196 |
| policies RLS | 570 |
| vues | 6 |
| fonctions `public` | 1 359 |

Jeu gonflé : 341 tables remplies par un générateur (2 000 lignes chacune ; 20 000 à 120 000 pour schichten, zuweisungen, notifications, nachrichten, konversationen, leistungsnachweise, kv_zeilen, papierkorb, dateien, schicht_zeilen…), `app_state` à 32 000 clés. 51 tables non gonflées (checks de forme : team_*, dispo_chat_*, lohn_stundensaetze… — domaines des voisins).
Trois comptes : sans RLS (`su`), maître, Mitarbeiter.

## 2. Requêtes directes (`.from`) — plan par requête

« index » = le filtre ET le tri sont servis par un index. Les lignes « sain » ne demandent rien.

| n° | fichier:ligne | requête | plan (jeu gonflé) | verdict |
|---|---|---|---|---|
| AS-01 | src/supabase.js:229, 239, 377, 571, 905, 1105 | `app_state` `eq(key)` | Index Scan `app_state_key_prefix_idx` · 0,03–0,3 ms | sain |
| AS-02 | src/supabase.js:282, 295 | `app_state` `in(key, …)` | Bitmap Index Scan · < 1 ms + la policy par ligne rendue | sain (voir §5 R-1) |
| AS-03 | src/supabase.js:336, 716 | `app_state` `like(key, 'p%')` order key limit | sans RLS : Index Scan, 1,6 ms. **Sous RLS : Seq Scan, la policy jugée sur les 30 000 lignes, 13 s (maître), 7 s (Mitarbeiter)** (`like` n'est pas « leakproof » : PostgreSQL juge la policy AVANT le filtre) | repli seulement (la RPC `app_state_praefix_lesen` passe par l'index) → **S-INDEX-20**, à A.l-supakv |
| AS-04 | src/supabase.js:555 `aenderungenSeit` | `app_state` `gt(updated_at)` order updated_at limit 1000 | **Seq Scan + Sort, 31 940 lignes écartées** ; 5,6 ms sans RLS, 30 ms sous RLS | **S-INDEX-01, corrigé** (index) |
| AS-05 | src/supabase.js:655 | `app_state` `gte/lte(key)` order key | Bitmap Index Scan `app_state_pkey` | sain |
| CFG-01 | src/data/backendFlag.js:62, 178 ; planung.js:131 | `app_config` `in(key)` | Index `app_config_pkey` | sain |
| PRO-01 | src/AuthGate.jsx:594 | `profiles` `eq(id)` | clé primaire | sain (lu une fois ; 2e et 3e requête seulement si la colonne `droles` manque) |
| PW-01 | src/data/repositories/planung.js:637 | `plan_wochen` kopf not null, deleted_at null, order monday | Seq Scan 2 000 lignes, 0,6 ms | sain (une ligne par semaine : petite table) |
| MF-01, FS-01, AP-01 | src/data/repositories/stammdatenTabellen.js:503–584 | `ma_funktionen`, `fuehrerscheine`, `ansprechpartner` par mitarbeiter / baustelle | index (pkey, `ansprechpartner_baustelle_idx`) | sain ; aucun appelant hors tests |
| SCH-01 | src/lib/eigene-unterweisungen.js:57 | `schulungen` order datum desc limit 100 | Seq Scan + top-N ; **Mitarbeiter : 2 660 ms, la policy appelle `eigene_mitarbeiter_id()` par ligne (20 000 appels)** | **S-INDEX-03, corrigé** |
| RP-01, RK-01 | src/lib/rechte.js:60, 63 | `role_permissions`, `rechte_katalog` order + range | Index Only Scan (pkey) | sain (pagination par 1 000) |
| CI-01 | src/modules/antraege/checkinStatus.js:82 | `ma_checkin_status` `in(zuweisung_ref)` | Index Scan pkey (profile_id, zuweisung_ref) | sain |
| SC-01 | bestaetigung:299, chat:634, kraftstoff:2550, ln:230 | `schichten` `eq(source_key)` | Index Scan `schichten_source_key_key` | sain |
| ZU-01 | bestaetigung/repository.js:304 | `zuweisungen` schicht_id + mitarbeiter_id | Index Scan `zuweisungen_schicht_idx` | sain |
| KO-01 | chat/repository.js:637, 892 | `konversationen` typ + ref_id | Index Scan `konversationen_schicht_unique` | sain |
| KO-02 | chat/repository.js:648, 653 | `konversationen` typ + titel | Seq Scan sous RLS (3–4 ms sur 20 000) ; aucun index sur `titel` | signalé à M2.s-komm (**S-INDEX-21**) ; chemin « tables » périmé en prod |
| NA-01, NA-02 | chat/repository.js:701, 879 | `nachrichten` par konversation_id | Bitmap Index Scan `nachrichten_source_id_unique` | sain pour l'index ; `order asc limit` rend les plus ANCIENS (S-INDEX-22, M1.t-chat) |
| KT-01 | chat/repository.js:851, 875 | `konversation_teilnehmer` | Index Scan | sain |
| NO-01 | notifications/repository.js:1269 | `notifications` empfaenger + order created_at desc, range | Bitmap Index Scan `notifications_empfaenger_updated_idx` + tri en mémoire | index présent ; **lecture non bornée → S-INDEX-05** |
| NO-02…04 | notifications/glockeZeilen.js:100 ; repository.js:1299–1343 | `notifications` empfaenger / quelle_id / an | index (`…_empfaenger_updated_idx`, `…_quelle_idx`, `…_an_idx`) | sain |
| PS-01 | notifications/repository.js:1665 | `push_subscriptions` `eq(endpoint)` | Index Scan unique | sain |
| PK-01 | papierkorb/repository.js:17 | `papierkorb` order entfernt_am desc limit 200 | Index Scan `papierkorb_entfernt_am_idx` ; **compte sans droit : 30 000 lignes jugées une à une, 3 422 ms** ; maître 40 ms | **S-INDEX-04, corrigé** |
| KA-01, KTX-01, TB-01, MA-01 | kraftstoff/repository.js:2564–2602 | par clé unique | Index Scan unique | sain |
| LN-01, LN-02 | ln/repository.js:227, 233 | `leistungsnachweise` source_key / schicht_id | Index Scan unique | sain |
| LN-03 | ln/repository.js:265 | `leistungsnachweise` + `schichten!inner`, sans filtre ni limite, avec le jsonb `v2kv` | toute la table (PostgREST coupe à 1 000 sans erreur) | **S-INDEX-23**, M1.r26 ; chemin périmé en prod |
| DM-01 | diagnose/components/DiagnoseView.jsx:429 | `divergenz_marken` tout | Seq Scan, sans limite | **S-INDEX-18**, M1.c-divers2 (écran admin) |
| ST-01 | src/data/repositories/stammdatenTabellen.js:834 | `‹tabelle›` order source_key range | pagination sur index unique `source_key` | sain |

## 3. Catalogue

- **Clés étrangères sans index** : les parents qui perdent des lignes en service (schichten, zuweisungen, schicht_zeilen, plan_bloecke — `plan_woche_schreiben_kern` supprime des lignes à chaque retrait de jour ou de Kasten) ont TOUS leurs enfants indexés (index partiels `…_d01_idx … where col is not null`, lot perf/d01). Restent 288 colonnes sans index : 212 vers `profiles` (`created_by`, `…_von` : ne sert qu'à la suppression d'un compte), 23 vers `dateien`, 17 vers `mitarbeiter`, 10 vers `baustellen`, 26 ailleurs (parents archivés, jamais supprimés en service). **Rien à poser** : 288 index de plus ralentiraient chaque écriture pour un geste qui n'arrive pas.
  (Ma première lecture donnait « 16 enfants de schichten sans index » : fausse, elle ignorait les index partiels. Migration 425010 écrite puis RETIRÉE avant tout RENDU — numéro non pris.)
- **Index en double** (mêmes colonnes, même prédicat) : 0.
- **Index préfixe d'un autre** (redondants pour la lecture) : 13 — `bareme_ab_tag_idx`, `baustellen_hinweise_woche_idx`, `bestaetigung_erinnerungen_woche_idx`, `konversationen_baustelle_idx`, `lohn_stundensaetze_ma_idx`, `nachtraege_projekt_idx`, `plan_bloecke_woche_idx`, `sakra_kanal_lesungen_nachricht_idx`, `schicht_bestaetigungen_woche_idx`, `schicht_zeilen_schicht_idx`, `schichten_woche_idx`, `wochenplan_versand_woche_idx`, `zuweisungen_schicht_idx` (chacun couvert par un index unique ou composé qui commence par la même colonne). **S-INDEX-24, non corrigé** : retirer un index est irréversible à chaud et demande `idx_scan` de la prod (DEMANDE à A en cours) ; gain = un peu d'écriture, aucun en lecture.
- **RLS** : 441 policies enveloppent déjà `authorize()` dans un sous-select. 22 ne le faisaient pas → S-INDEX-03. `papierkorb` → S-INDEX-04. Restent des fonctions À ARGUMENT DE LIGNE, par nature par ligne : `app_state_lesbar(key)` (42 policies), `ist_teilnehmer(konversation_id)`, `ist_im_gleichen_schicht(id)`, `hat_zuweisung_auf_baustelle(baustelle_id)`, `verlauf_med_verdeckt(…)` → §5.

## 4. Fautes dans le JS (N+1, colonne lourde, lecture non bornée)

Aucun `select("*")` ni `.select()` sans colonnes dans `src` hors tests. `sGet` est micro-groupé (`lesenBuendeln`, lots de 60) : `Promise.all(xs.map(sGet))` coûte ⌈N/60⌉ requêtes, mais `for … await sGet` en coûte N.
Banc : `node src/__tests__/m2-s-index/fautes-js.rouge.mjs` (15 fautes, code 1 tant qu'il en reste).

| n° | type | fichier:ligne | coût | propriétaire |
|---|---|---|---|---|
| S-INDEX-05 | non bornée | src/modules/notifications/repository.js:1269 | 1 requête par 1 000 avis non retirés du compte, avec `text` + `daten`, au 1er affichage et toutes les 10 min | M1.t-notif |
| S-INDEX-06 | N+1 | src/lib/backup.js:757, 784, 815–838 (`sammleBackup`) | 1 par semaine + 1 par clé d'état + 1 par fil + 1 par fichier (binaire) + 1 par Mitarbeiter, en série ; avant chaque suppression de Baustelle | A |
| S-INDEX-07 | N+1 (démarrage) | src/legacy/App.jsx:1646 | mode tables : 1 RPC par semaine d'archive au lieu de 1 par vague de 20 | A.u-app2 |
| S-INDEX-08 | N+1 (filet 120 s) | src/legacy/App.jsx:1724 | mode tables : 1 RPC par semaine de `plan:index` | A.u-app2 |
| S-INDEX-09 | N+1 | src/modules/dokumentation/repository.js:138, 609–614, 775 | 1 à 2 par semaine, en série ; la statistique lit TOUT le plan | M1.c-projekte |
| S-INDEX-10 | N+1 + colonne lourde | src/modules/dokumentation/repository.js:627–634 | 1 fil de chat entier par Schicht, en série, pour un compte | M1.c-projekte |
| S-INDEX-11 | N+1 (écriture) | src/legacy/App.jsx:9006–9007, 9055–9056 | 1 RPC `glocke_zurueckziehen` par avis ; `zurueckziehenAlle(ids)` existe | A.u-app2 |
| S-INDEX-12 | N+1 | src/modules/kraftstoff/repository.js:422 | 1 `readWeek` par Schicht d'une période | M1.c-kraft |
| S-INDEX-13 | colonne lourde | src/supabase.js:836 (`setMitEntfernen`) | la valeur entière (plusieurs Mo) pour lire la version ; `kopf(key)` existe | A.l-supakv |
| S-INDEX-14 | colonne lourde | src/lib/fileindex.js:80–81, 144–145 | tous les binaires base64 pour un booléen | A |
| S-INDEX-15 | N+1 | src/modules/statistik/components/Wirtschaft.jsx:307 | la même clé `state:abschluss` 1 fois par mois affiché | M1.c-stat |
| S-INDEX-16 | non bornée | src/lib/backup.js:2203 | toutes les valeurs des morceaux de photo, seule la clé sert | A |
| S-INDEX-17 | non bornée + doublon | src/modules/rechte/RechteMatrix.jsx:41 ; ModuleJeProfil.jsx:37 | `rechte_katalog` lu 3 fois, sans `.range` dans les écrans | M1.c-divers1 |
| S-INDEX-18 | non bornée | src/modules/diagnose/components/DiagnoseView.jsx:429 | toute la table | M1.c-divers2 |
| S-INDEX-19 | non bornée | src/lib/verlauf.js:318, 402 | toutes les tranches du journal archivé pour une somme | A |
| S-INDEX-20 | repli lent | src/supabase.js:336, 716 | `like` sous RLS = Seq Scan + policy sur toute la table (13 s en PGlite sur 30 000 clés) si la RPC manque | A.l-supakv |
| S-INDEX-22 | pagination à l'envers | src/modules/chat/repository.js:701 | `order asc limit 300` rend les plus anciens messages | M1.t-chat (chemin périmé en prod) |
| S-INDEX-23 | non bornée + colonne lourde | src/modules/ln/repository.js:265 | toute la table avec `v2kv`, coupée à 1 000 sans erreur | M1.r26 (chemin périmé en prod) |
| — | à vérifier | src/legacy/App.jsx:1501–1517 (deux vagues de boot en série) ; src/lib/rechte.js:60 (toutes les lignes de tous les rôles) ; notifications/repository.js:1929 ; chat/hooks.js:85 ; kraftstoff/repository.js:2571 ; lib/dokument/nurPdf.js:168 | non envoyé comme faute : gain incertain ou chemin périmé | — |

Démarrage (lu dans le code) : `getSession` local → en parallèle `profiles` (1 lecture) + `role_permissions` (2 pages) + `rechte_katalog` → `app_config` (1 lecture, 4 clés) → vague 1 : drapeau démo + `plan:index` → vague 2 en parallèle : `plan_wochen_lesen` + KV des semaines de la fenêtre, Stammdaten, 25 clés d'état en un `getViele`, 2 clés Lohn, `app:ui` → arrière-plan : semaines d'archive (S-INDEX-07). `profiles` et `app_config` ne sont lus qu'une fois.

## 5. Constats sans correction de ma part

- **R-1 · `app_state_lesbar(key)` coûte PAR LIGNE** : 30 000 lignes lues sous RLS = 12,4 s en PGlite (0,41 ms la ligne pour le maître, 0,25 pour le Mitarbeiter) ; la RPC `app_state_praefix_lesen` sur 5 000 clés d'un préfixe = 1,7 s (2 ms sans RLS). CORRECTION du 11.11 04:20Z : ma première mesure (46 s, 1,4 ms la ligne) était FAUSSE d'un facteur 3 — mon générateur avait gonflé les tables de réglage `app_state_lesematrix` et `app_state_ma_leseliste` à 2 000 lignes (elles en ont 45 et 19). Les chiffres ci-dessus sont remesurés à leur vraie taille. C'est une chaîne de règles de droit (portes c15, Lesematrix, part du Mitarbeiter). Je ne la réécris pas : elle décide QUI LIT QUOI (domaine M2.s-droits), et le lot PERF du 03.11 l'a déjà resserrée. Ce qui compte : ne jamais lire `app_state` en masse SOUS la policy — par clé, `in(…)`, ou par la RPC de préfixe (index). Les deux lectures de masse restantes sont le repli `like` (S-INDEX-20) et, avant S-INDEX-01, `aenderungenSeit`.
- **R-2 · fonctions de policy à argument de ligne** (`ist_teilnehmer`, `ist_im_gleichen_schicht`, `hat_zuweisung_auf_baustelle`) : 0,1 à 0,4 ms la ligne en PGlite ; sans gravité tant que la requête filtre d'abord par un index (c'est le cas de toutes les lectures du §2).
- **Vues (6) et 30 RPC de lecture** : jouées sur le jeu gonflé avec les compteurs `pg_stat` (lignes lues par Seq Scan, par table). Les 6 vues : sain (agrégats sur de petites tables). `stammdaten_fichen_lesen` lit tout `mitarbeiter`, `push_abdeckung` tout `push_subscriptions`, `baustelle_loeschen_vorschau` une vingtaine de tables par nom de Baustelle : voulu (compte ou aperçu complet), gestes rares. `kv_tabellen_lesen*`, `glocke_meldungen`, `verlauf_*`, `dokument_*`, `plan_wochen_lesen`, `app_state_eigen_viele_lesen` : aucun Seq Scan d'une table de données. **S-INDEX-25, regardé et CLASSÉ SAIN** : `app_state_praefix_marken` a pris 1,1 s sans RLS dans mon essai, mais l'essai portait sur un préfixe (`chat:konv:`) dont AUCUNE clé n'a de marque : `archiv_marken_kandidaten` (R3.2) tient alors les 5 000 clés pour candidates, par construction (« sans marque = à lire »). Sur son vrai préfixe (journal archivé, clés marquées) elle ne juge que les candidates ; index `eventlog_archiv_marken_pkey (quelle, marke)` et `…_marke_idx (marke, quelle)` présents. Pas de faute. Non jouées (décor PGlite ou droits) : `chat_ungelesen_tabellen`, `betriebsdaten_zaehlen`, `app_speicher_statistik`, `ma_status_lesen`, `push_erreichbarkeit`, `planbar_medizinisch`. Les ~60 RPC d'écriture ne sont pas mesurées.
- **Taille réelle des tables** : inconnue (DEMANDE à A du 11.11 03:53Z, sans réponse à cette heure).

## 6. Plans avant / après des requêtes corrigées

### S-INDEX-01 — `aenderungenSeit` (migration 20261111425000)
```
select key, version, updated_at from app_state where updated_at > $1 order by updated_at asc limit 1000
AVANT  Limit → Sort → Seq Scan on app_state            Rows Removed by Filter: 29 940   (30 ms sous RLS, 5,6 ms sans)
APRÈS  Limit → Index Scan using app_state_updated_at_idx on app_state   (plus de Sort, plus de ligne écartée par la date)
```
Appelée toutes les 20 s par onglet visible quand le temps réel n'est pas vivant, et à chaque tour du filet de 2 min.

### S-INDEX-03 — 22 policies (migration 20261111425100)
```
select id, thema, datum from schulungen order by datum desc limit 100      (compte Mitarbeiter)
AVANT  Seq Scan on schulungen   Filter: (… OR (mitarbeiter_id = eigene_mitarbeiter_id()))   → 1 appel PAR LIGNE (20 000 lignes : 2 660 ms)
APRÈS  Seq Scan on schulungen   Filter: (… OR (mitarbeiter_id = (InitPlan 3).col1))        → 1 appel par requête
```
Même forme pour les 21 autres (`auth.uid()`, `authorize('…')`, `eigene_meldungs_kanaele()`, `c15_e22_14_zu()`), sur 17 tables.

### S-INDEX-04 — `papierkorb` (migration 20261111425200)
```
select … from papierkorb order by entfernt_am desc limit 200
AVANT  Index Scan using papierkorb_entfernt_am_idx   Filter: papierkorb_darf_lesen(domaene)
       compte sans droit : Rows Removed by Filter: 30 000 → 30 000 appels, 3 422 ms ; maître : 40 ms
APRÈS  Index Scan using papierkorb_entfernt_am_idx   Filter: ((InitPlan 1).col1 OR ((domaene = 'dokumente') AND (InitPlan 2).col1 AND (InitPlan 3).col1))
       0 appel de la fonction ; authorize() ≤ 3 par requête
```

### S-INDEX-26 — lire une semaine du plan (migration 20261111425300)
Trouvée le 11.11 à 10:15Z par la sonde d'écriture du plan (`src/__tests__/m2-s-index-sonde/plan-schreiben.sonde.js`).
```
plan_wochen_lesen(3 semaines)   — lecture groupée du DÉMARRAGE (planung.js wochenLesen, jusqu'à 60 semaines)
AVANT  dans le lateral par Kasten : Hash Join (z.schicht_id = s2.id) → Seq Scan on schicht_zeilen, 1 fois PAR KASTEN
       banc (schicht_zeilen 40 329 lignes) : 18 parcours, 725 922 lignes lues ; sonde (60 329) : 18 parcours, 1 085 922 lignes
APRÈS  left join lateral (… offset 0) : Index Scan schicht_zeilen_schicht_id_zeilen_index_key par case — 0 parcours, 0 ligne lue en séquence
plan_woche_lesen(1 semaine)     — et la réponse de CHAQUE plan_woche_schreiben
AVANT  selon les estimations : sonde (30 000 schichten, 2 000 Kästen) Hash Join + Seq Scan, 2 parcours (120 658 lignes) par lecture ; banc : index (0)
APRÈS  0 parcours dans les deux jeux
papierkorb_plan_block_ablegen   — un Kasten retiré : même chose (sonde : 1 parcours de plus) → 0
```
Leçon (pour la relecture) : la seule réécriture en `lateral` ne suffisait pas — le planificateur aplatit la sous-requête en jointure et revient au Seq Scan selon ses estimations (vu au banc : 3 parcours APRÈS). `offset 0` empêche l'aplatissement ; le résultat ne change pas (parité octet pour octet).
Hors de mon fichier, même motif : `scripts/k4/planfolger-veraltet-liste.mjs:68` (script de diagnostic en lecture, geste rare) — noté, pas routé.

### S-PAIE-03 (reçue de M2.s-paie par le chef, 09:16Z) — gardiens d'app_state sur une liste de 1 Mo : PAS DE CORRECTION SQL À JUGEMENT ÉGAL
Mesure (PGlite, `state:antraege` 6 000 demandes, 1 168 291 octets) : lire le texte 11 ms ; `::jsonb` 22 ms ; `::json` 8,6 ms ; ids anciens − ids nouveaux (`app_state_listen_ids` × 2 + except) 39 ms.
- `trg_19_app_state_listen_wache` (interdit qu'une entrée disparaisse hors geste de retrait) lit l'ancienne et la nouvelle valeur et compare les 6 000 ids : linéaire PAR NATURE (il faut voir toute la liste pour savoir ce qui manque).
- `trg_17_app_state_feldprojektion` (restreint ce qu'une session écrit) relit les deux valeurs pour les comparer / les valider, même quand la session a tout le droit (« ganz »).
Pistes écartées, et pourquoi :
1. Fusionner les deux gardiens (une lecture partagée) : `trg_17_c15_e21_entscheiden` (clé `state:antraege`) passe ENTRE les deux et peut changer la valeur → l'ordre des jugements changerait.
2. Valider par `::json` au lieu de `::jsonb` pour la session « ganz » : `json` accepte des textes que `jsonb` refuse (`\u0000`, nombres hors bornes de numeric) → l'erreur « Speicher ist nicht lesbar » ne tomberait plus dans ces cas : jugement changé.
Correction qui reste (pas SQL, pas à M2.s-index) : ne plus faire de `state:antraege` UNE valeur de 1 Mo — écriture par entrée en lignes (tables / kv_zeilen) ; tant que la liste est une valeur, chaque gardien est proportionnel à toute la liste. Renvoyé au chef et à M2.s-paie.
