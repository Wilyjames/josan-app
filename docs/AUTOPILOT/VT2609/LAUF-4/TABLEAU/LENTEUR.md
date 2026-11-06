# LOT LENTEUR — plan chiffré (avant code)

Branche `coord/lenteur`, partie de `0da52d588` (= `k3/deploy-t21`, la prod, vérifié).
Mesures locales : `vite build` de 0da52d588 (sans `VITE_MA_SCHLANK`, comme la prod), fermeture des imports statiques par chunk, Brotli q9.
Les octets de données viennent de l'audit 3-lenteur-serveur.md (prod, 06.11).

| # | Point | Coût mesuré | Gain attendu | Risque | Fichiers | Jeton App.jsx |
|---|---|---|---|---|---|---|
| 2 | MA schlank éteint | MA : premier écran après **1,664 Mo br / 6,93 Mo bruts** (7 chunks : App 374k, geteilt 851k, stil 195k…). Coque : **0,224 Mo br / 0,83 Mo bruts** (MaSchlank, index, vendor-start) | onglets du MA visibles après 0,22 Mo au lieu de 1,66 Mo (≈ −87 % avant la première peinture, local 30.10 : 2,0–2,2 s au lieu de 5,6–6,4 s). Le contenu reste la pleine App : temps « utilisable » inchangé tant que (1) n'est pas fait | faible : code en staging depuis le 28.10, bancs r355 ; changement d'une règle (`maSchlankEntscheid` : prod → AN, `VITE_MA_SCHLANK=aus` reste l'interrupteur de secours) | `src/lib/maSchlank.js` (+ banc) | aucun |
| 7 | écran bloqué 30 s | `setLoaded(true)` attend 6 lectures (`App.jsx:1517-1636`) ; une seule à 30 s (`mitLeseFrist`, `PLAN_LESE_FRIST_MS`) bloque tout | écran métier après ≤ 8 s même si une lecture traîne (repli miroir + bandeau « Lesefehler » déjà existants) | **moyen-haut** : touche la sémantique « lecture tombée » (lot serene-h3) et storage.js (h2-bis : +498 lignes) ; une valeur de repli ne doit jamais être réécrite au serveur | `src/lib/ladeplan.js` (`bootVorab` avec délai de démarrage, valeur « tombée » = null comme aujourd'hui) | probablement 0 ; sinon 1517, 1636 |
| 5 | `state:msgs` 417 Ko | 66 % de la vague d'état ; +1 message complet par MA à chaque Plan senden (`planSenden.js:230`) ; relu par chaque onglet Dispo à chaque écho | a) Plan senden **remplace** le message « plan » non lu du même MA pour la même semaine au lieu d'empiler ; b) ARCHIVAGE (pas de suppression) des messages lus > N jours vers une clé d'archive : décision requise (N) | conflit **certain** avec ma-erreichbarkeit (planSenden.js +345) ; b) = déplacement de données → décision coordinateur | `planSenden.js` (après merge ma-erreichbarkeit), nouveau `lib/msgsArchiv.js` | à voir, 0 visé |
| 3 | passe complète T+2 min puis /30 min | ≈ 1,0–1,2 Mo décodés et 22 requêtes de semaines + 3–5 lectures groupées par onglet et par passe ; ≈ 2–2,4 Mo/h/onglet | 1er tic : comparer les versions du relevé aux versions lues au démarrage → relecture ciblée (0 Mo si rien n'a bougé). Passe /30 min : relevé avec marge élargie au lieu de tout relire | faible-moyen : `versionsTout.js` seul ; l'horloge en retard (S060-2) reste couverte par la marge | `src/lib/versionsTout.js` (+ getter de versions dans storage.js, 1 ligne) | aucun |
| 4 | relecture de la semaine avant chaque sauvegarde | ≈ 150–200 Ko et 3 requêtes par pause de frappe | sauter `readWeek` quand la version serveur = version de la base (en-tête seul) : ≈ 41 Ko et 1–2 requêtes | **haut** : cœur de la fusion H2 ; h2-bis réécrit `planung.js` (+76). À faire APRÈS la pose de h2-bis, ou à leur confier | `src/data/repositories/planung.js` | aucun |
| 1 | bundle | chemin critique Dispo 1,66 Mo br / 6,93 Mo bruts local (prod 1,98 Mo) ; `geteilt` 851k br à lui seul | leviers STAND-30-10 1–3 / DISPO-FROID C1–C5 ; objectif : `stil` et les bureaux non visités hors chemin critique | haut, long ; App.jsx imports statiques → jetons sur les lignes d'import | `vite.config.*`, modules | liste après analyse (lignes d'import) |
| 6 | `state:dokumente` 3,25 Mo | 873 ms, relu en entier à chaque écriture de document | bascule D2 (`read_from["kvs:dokumente"]=tables`) : le code existe (`lib/dokument/einDokument.js`) ; geste de configuration, pas de code. Je fournis le contrôle de parité | moyen (parité) | aucun ou banc | aucun |
| 8 | Realtime 45 % | cumul depuis le 22.10, avant les allègements des 03.11/05.11 | remesure seulement ; pas d'action avant `pg_stat_statements_reset` (geste du propriétaire, lot hygiène prio 11) | — | — | — |
| 9 | PATCH app_state, 13 Go temp, 52 déclencheurs | requête SQL ci-dessous | inventaire des déclencheurs → proposition (migration, numéro à demander) | moyen | migration | — |
| 10 | 10 lignes BLOQUANT de PERF.csv | jamais remesurées | remesure par les bancs locaux existants (`scripts/k4/boot-messung.mjs`, perf-0311/0511) après chaque point | — | — | — |

Mineurs : semaines lues deux fois et invalidations /2 min rangées avec 3 ; seuil de 60 semaines latent (rien) ; rejeu 10 s sans recul : recul exponentiel dans `OfflineLeiste.jsx` (petit, sûr) ; `a20833299` à cherry-pick (Diagnose).

## Conflits relevés (diff 0da52d588...)
- h2-bis : `planung.js`, `storage.js`, `AuthGate.jsx`, App.jsx → points 4 et 7.
- ma-erreichbarkeit : `planSenden.js`, App.jsx → point 5.
- dispoteam-modern : App.jsx seulement. hotfix-schicht : branche absente.

## Ordre proposé
2 → 3 → 7 (si accord sur la sémantique de repli) → 5a (après ma-erreichbarkeit) → mineur rejeu → 1 → 6 → 4 (après h2-bis) → 8/9/10.

## Point 7 — reporté à serene-H3 (ordre du coordinateur) : mesure et piste
- Mesure (code 0da52d588) : `setLoaded(true)` (`App.jsx:1636`) attend, dans l'ordre, l'index (`flaggeUndIndex`), la fenêtre des semaines (`wochenLesen`, délai `PLAN_LESE_FRIST_MS` 30 s, `planung.js:1241`), `vorab.sd`, `vorab.zust` (25 clés groupées, `mitLeseFrist` 30 s, `storage.js:2519`), `vorab.mig`, `vorab.lohn`, `vorab.ui`. Toutes partent ensemble (`bootVorab`, `ladeplan.js:223`) ; la plus lente fixe l'écran : une seule à 30 s = 30 s d'écran « wird geladen ».
- Piste : un délai de DÉMARRAGE (≈ 8 s) dans `bootVorab`, qui rend pour la lecture en retard ce qu'une lecture tombée rend aujourd'hui (repli miroir + bandeau « Lesefehler »), la lecture continuant en fond et posant sa valeur à l'arrivée. Condition : la valeur de repli ne doit jamais repartir au serveur comme une écriture (c'est exactement la sémantique « lecture tombée » de H3). 0 jeton App.jsx si fait dans `ladeplan.js`.

## État
- 06.11 : plan envoyé ; ordre reçu : 2 → 3 → recul du rejeu → 1 → 6 ; 7 à H3 ; 5a après ma-erreichbarkeit T8 ; 5b archivage des lus > 90 j derrière interrupteur éteint ; 4 après h2-bis.
- 06.11 : point 2 `22fa17d13` (MA schlank prod AN), point 3 `dd59e031d` (premier tic ciblé). Premier RENDU.
- 06.11 : mineur rejeu `2afd68410` (recul 20 s → 5 min, lib/rejeuRecul.js). RECTIFICATIF merge-tree : le premier RENDU disait 0 partout (mauvais code de sortie lu). Réel : h2-bis 18 conflits et ma-erreichbarkeit 1 conflit, tous DÉJÀ présents entre la base 0da52d588 et ces branches ; mes commits n'ajoutent aucun fichier ni aucune zone de conflit (OfflineLeiste : la même zone unique, l. 71, imports). dispoteam-modern 0.
- 06.11 : relecture T2 corrigée. M-1bis `93e71f4b6` + `53d57e078` (signal collant lesungGefallen, posé après `gemeldet = true` pour ne pas croiser ma-erreichbarkeit). B-1 `a26d80420` (lib/faulVorladen.js : les 14 écrans faul au repos après le profil ; chargé à la demande, sinon +63 ko br au démarrage ; hors ligne : avant 0/14 en cache, après 14/14, banc scripts/lenteur/faul-offline.mjs). Mineurs : rejeu plafonné à 60 s `5f8c9a40d` ; D2 = SQL, parité +1 h/+24 h `d05c3a41a`. Constat : 55 autres écrans faul d'App, antérieurs au lot, ne sont toujours pas précachés (même trou hors ligne, déjà en prod).

## Point 6 — D2 (`state:dokumente`) : ce que la bascule changera, et ce qu'elle ne changera pas
- Le code par fiche (`lib/dokument/einDokument.js`, portes `dokument_lesen` / `dokument_kette_lesen`) n'est branché que dans `DokumentAnsicht.jsx` et `MaDokument.jsx` (+ `useVersionenArchiv`, `befaehigungen`, `listenLeser`).
- 12 fichiers lisent encore le CATALOGUE ENTIER (`dokumentAblage.liste()`) : PhaseCSchirme, GfCockpit (veille), maKatalog (repli), koepfe, nachweisPaketVorbereiten, ln/postfach, ln/menueQuellen… Ceux-là relisent toujours 3,25 Mo, quel que soit `read_from["kvs:dokumente"]`.
- Donc : la bascule allège l'ouverture d'UNE fiche ; la relecture de 3,25 Mo à chaque écriture de document (requête `["dokumente"]` invalidée par `ablage.js:118`) reste tant qu'une vue liste est montée. Le vrai levier = faire lire aux listes les TÊTES (`dokumente_koepfe_stand_lesen` existe, rang 13 du top SQL) au lieu du catalogue : chantier à part, à cadrer.
- Parité avant bascule : requêtes `d2_parite_comptes`, `d2_mode_serveur`, `d2_kv_spiegel_dokumente` (LENTEUR-requetes.json), comptes seulement. Critère proposé : `kv_sans_miroir = 0` et `contenu_different = 0` (sinon `dual` d'abord, qui compte les écarts sans rien gêner).


## Mesures prod rendues par le coordinateur (06.11 ~18:14 UTC, lecture seule)
- `state:msgs` : 504 messages, 475 662 o. Messages Dispo « allgemein » lus : 177 pour 380 594 o (80 % du poids). Doublons même MA + même jour (Dispo) : 55 groupes, 298 en trop, 254 483 o dans ces groupes → 5a (remplacer au lieu d'empiler) vaut environ la moitié du poids. 5b (> 90 j) ne touche rien aujourd'hui (le plus ancien message date d'octobre 2026).
- `state:dokumente` : 1 445 859 o (pas 3,25 Mo), v6648 ; `kvs:dokumente` = null (D2 non basculé) ; `dateien` = dual.
- `app_state` : 52 déclencheurs, 49 par ligne ; 9 sans clause WHEN (ma_eigene, teilrecht, feldprojektion, eventlog_stand_neu/upd/weg, signal, kv_zeilen_form_weg, schreib_quittung) → piste du point 9.
- `pg_stat_statements` ABSENT en prod : le « 45 % Realtime » et les blocs temporaires (points 8 et 9) ne sont pas remesurables par cette voie. Rien n'est bâti dessus.

## Point 6 — plan de bascule D2 avec les chiffres prod (06.11 ~18:27 UTC)
- Parité : kv_n 527 = miroir_n 527 ; kv_sans_miroir 0 ; miroir_sans_kv 0 ; contenu_different 0. `read_from["kvs:dokumente"]` = null (kv), `kv_spiegel.dokumente` = an (le miroir est alimenté à chaque écriture).
- Critère de parité rempli. Le geste et ses contrôles sont dans LENTEUR-KIT-D2.md : ni `konfig` ni `scripts/w4/lese-schalter.mjs` n'acceptent ce domaine (liste blanche, verrou), donc le geste est une écriture SQL ; les contrôles du miroir (§1 b et c du kit) restent à jouer. Retour arrière : remettre `kv` (le serveur lit le même interrupteur ; un client en retard sur la carte, 5 min, reçoit au pire la fiche du KV).
- Effet attendu : l'ouverture d'UNE fiche (DokumentAnsicht, MaDokument) ne lit plus `state:dokumente` (1,45 Mo en prod, pas 3,25). Les 12 lecteurs du catalogue entier ne changent pas (voir plus haut) : c'est le chantier des TÊTES, à cadrer.
- Geste : coordinateur, par SQL (une écriture `app_config.read_from`, LENTEUR-KIT-D2.md §2 — `konfig` refuse les domaines `kvs:*`), staging d'abord ; parité rejouée à +1 h et +24 h (kit §3).

## Point 1 — livré
- `e547b14f8` : 14 écrans en `faul()` sur 13 lignes d'import (jetons 160 203 214 225 252 294 367 438 519 520 527 531 597). 348 et 570 sont restées statiques : les bancs b4-…-phase-b et s79 figent leur `import … from` (fichiers d'autres lots). La Lage (accueil de tous les profils Dispo, `startAnsicht`) reste statique.
- Chemin critique Dispo/MA : 6 927 224 → 6 555 139 o bruts ; 1 664 450 → 1 572 524 o br (−5,5 %) ; 7 → 6 chunks.
- Option offerte au coordinateur : adapter les deux bancs b4/s79 pour qu'ils acceptent la forme `faul`, ce qui ajouterait SchichtDetail (72k) et MonatsAbschluss (22k).

## Relecture PREUVE-LENTEUR-1 (d27525c96 rejeté) — corrections
- M-1 : `51f14f332`. Au premier tic : lecture tombée signalée (Lesefehler, session morte) → `alles()` ; relevé sans colonne `version` → `alles()` ; clé du démarrage (`BOOT_SCHLUESSEL`) sans version connue → relue. La sonde du relecteur est reprise telle quelle dans `l3b-lecture-tombee.test.js`.
- m-1 : `tabellen(sichtbar)` du premier tic couvert par l3b (mutant M5 tué).
- m-2 (préchargement d'App pour un rôle non-MA sans merker) : non modifié, coût chiffré. En prod, `vorladenZiel` rend `null` sans merker : App ne part qu'avec le profil (`AuthGate.jsx:610`) au lieu de partir dès le masque. Le surcoût est le temps de frappe du formulaire pendant lequel App (1,57 Mo br) aurait pu descendre : environ 0,8 s à 2 Mo/s, plus l'analyse. Il ne se paie qu'UNE fois par appareil (le merker est posé au premier profil). Précharger App sans merker ralentirait en échange le premier démarrage de chaque MA (85 comptes sur environ 100) : c'est donc gardé ainsi.
- m-3 : un écrivain dont l'horloge retarde de plus de ~8 min échappe au premier relevé ; la passe complète des 30 min le rattrape, comme pour les tics suivants (commenté dans `versionsTout.js`).
- m-4 : le SECOURS du point 2 est un interrupteur de BUILD (`VITE_MA_SCHLANK=aus`, rebâtir et redéployer), pas un geste à chaud ; il éteint aussi staging (un seul build). Staging est AN par défaut depuis le 28.10 (merker `v2:ma_schlank` lisible là seulement). La seule ligne neuve (prod → `istProdHost`) ne s'évalue que sur l'hôte réel : couverte par l2, pas par un déploiement staging.
- Décisions du coordinateur (06.11) : 348 et 570 restent statiques, jetons rendus ; bascule D2 validée sur le principe, jouée par lui après le train 22 → kit `LENTEUR-KIT-D2.md`.

## Point 5a — préparé, non branché (dépend de ma-erreichbarkeit)
- Livré : `src/lib/planMitteilung.js` (pur, sans import) et son banc l5a. Un nouvel envoi de plan retire l'envoi PRÉCÉDENT du même MA pour la même semaine (`planTag`), seulement s'il vient de la Dispo et n'est pas encore lu par le MA (`rm !== true`). Les messages retirés sont RENDUS (`ersetzt`) pour l'archive, jamais effacés.
- Branchement, 2 lignes dans `planSenden.js` (fichier de ma-erreichbarkeit, l. 503 de leur tête 2198378ad) : `planTag: week.tag` dans l'objet poussé ; `setMsgs((p) => planMitteilungenEinfuegen(p, add).liste)`, et l'écriture de `ersetzt` dans la clé d'archive.
- Dépendances : 1) `planSenden.js` (ma-erreichbarkeit) : le branchement se pose au-dessus de leur tête, après leur pose ; 2) la clé d'archive des messages retirés = celle du 5b (à créer derrière son interrupteur éteint). Sans archive, les retirés seraient perdus : on ne branche donc pas avant le 5b. `state:wa_ohne` (leur option a) n'est pas touché.
- Limite : les 298 doublons déjà en prod n'ont pas de `planTag` et ne sont pas touchés. Leur sortie relève du 5b (archivage).

## 5a ANNULÉ (coordinateur, 06.11 ~18:51)
Le lot hygiène garde A-a (Plan senden n'ajoute pas une Mitteilung identique à la dernière ; sans clé nouvelle). `c951efb61` (lib/planMitteilung.js) reste NON branché. `8aaad2830` (archive `state:msgs_archiv`, banc PGlite, brouillon de migration) est retiré par le revert `2af9051c6`. La branche locale `coord/lenteur-5a` n'est pas poussée.
Constat gardé (banc PGlite du 06.11) : une clé `state:*` NOUVELLE, écrite par un profil Dispo, est refusée même au master par le verrou S1 (`schreiben_scharf`, migration 20261103180290) tant qu'elle n'a pas de ligne dans `app_state_schreibmatrix_ergaenzung`. À savoir pour tout futur lot qui crée une clé.

## Points 8, 9, 10 — plan chiffré (sans code)
Contrainte : `pg_stat_statements` est absent en prod ; staging et prod sont interdits aux lots. Restent les vues standard de Postgres, en lecture seule (`LENTEUR-8-9-requetes.json`, jouées par le coordinateur), et les bancs LOCAUX.

### 8 — Realtime (45 % du temps base au 22.10, non remesurable par pg_stat_statements)
- Modèle de coût : Realtime relit le WAL de chaque changement d'une table publiée, puis évalue la RLS pour CHAQUE abonnement. Coût ≈ (changements/s sur les tables publiées) × (abonnements sur ces tables).
- Côté client, aujourd'hui : 3 canaux par onglet. `app_state_rt` sur `app_state_signal` (1 abonnement), `tabellen_rt` sur 11 tables (`realtimeTabellenKarte.js`), et `role_permissions` (`rechte.js:149`), soit 13 abonnements `postgres_changes` par onglet.
- Mesure demandée : r8_1 à r8_5 (tables publiées ; abonnements par table, depuis `realtime.subscription`, sans la colonne `claims` ; changements par table publiée depuis `stats_reset` ; connexions par application).
- Leviers, à chiffrer avec r8 :
  - (a) retirer de la publication les tables publiées qu'aucun client n'écoute (gain = leurs changements × abonnés, sans risque client) ;
  - (b) `role_permissions` : 1 abonnement par onglet pour une table qui ne change presque jamais. Le remplacer par le relevé de 5 min déjà en place (`backendFlag`) retire 1 abonnement sur 13 ;
  - (c) `app_state_signal` : 1 ligne par écriture KV, évaluée pour chaque onglet. Passer ce signal en broadcast serveur (`realtime.send` dans le déclencheur, canal privé déjà en place) supprime la relecture du WAL et la RLS par abonné pour le plus gros flux. C'est une migration et un changement client : le plus gros gain, et le plus gros risque.
- Coût du lot : lecture r8 (coordinateur, 1 passe) ; (a) migration seule ; (b) ≈ 1 fichier client + banc ; (c) migration + `supabase.js` + bancs, à cadrer après r8.

### 9 — PATCH app_state (CAS), 52 déclencheurs, fichiers temporaires
- Mesure demandée : r9_1 à r9_6 (`track_functions` ; fonctions les plus chères par `pg_stat_user_functions`, seulement si `track_functions` ≠ none ; `temp_files` / `temp_bytes` de `pg_stat_database` ; écritures et mises à jour HOT d'app_state ; écritures du signal ; déclencheurs avec fonction, portée et WHEN).
- Mesure LOCALE proposée (banc PGlite, toutes les migrations, données inventées) : temps d'un UPDATE d'app_state sur une valeur de 417 Ko (taille de `state:msgs`), 100 fois, avec tous les déclencheurs, puis chaque déclencheur désactivé tour à tour. On obtient le coût de chacun, classé, sans toucher la prod. Les 9 déclencheurs sans WHEN en premier.
- Leviers attendus : une clause `WHEN` (ou un court-circuit d'entrée) sur les déclencheurs qui ne concernent qu'un préfixe de clé ; `alter function … set work_mem` sur les 2 ou 3 fonctions qui débordent (si r9_2 les nomme). Ce sont des migrations : numéros à demander.
- Coût : banc PGlite ≈ 1 fichier, quelques minutes par passe ; migrations ensuite, une par levier.

### 10 — les 10 lignes BLOQUANT de PERF.csv (staging du 04.11, navigateur)
- Elles ont été mesurées dans un navigateur sur staging, ce qui est interdit aujourd'hui. Il n'existe aucun « après » comparable sans staging.
- Remesurable EN LOCAL avec l'outil existant (`scripts/k4/boot-messung.mjs` → `r355/boot-zeit.mjs` : monde de banc PGlite, Playwright, localhost seulement, données inventées) :
  - démarrage par rôle (Kraftstoff 9,3 s ; LN p95 11 s) ;
  - MA à froid 390/412 px (5,6–6,4 s), avant (0da52d588) et après (coord/lenteur), avec `ma_schlank` et sans.
- Pas d'outil local pour les écrans Verlauf / Diagnose / Stamm et le 1er Chat MA. Il faudrait étendre boot-zeit avec une navigation vers la vue, ce qui est un outil de mesure et non du code d'app.
- Limite : les chiffres locaux ne sont pas ceux du staging ; ils donnent l'écart avant/après, pas la valeur absolue.
- Coût : boot-messung ≈ 1 build par variante, puis 3 passes × rôles × 2 appareils. Environ 15 à 30 min de machine, peu de jetons (sortie JSON).

### Ordre proposé
r8 + r9 (lecture seule, coordinateur) → 10 local (boot + MA, avant/après) → banc PGlite des déclencheurs (9) → leviers 8a/8b → 9 (migrations) → 8c à cadrer.

## Point 8 — analyse après les chiffres prod (06.11 18:56Z), sans code
- CORRECTION de mon plan : il n'y a PAS 13 abonnements `postgres_changes` par onglet. `tabellen_rt` (11 tables) est mort : `starteTabellenRealtime` n'est plus importé nulle part, et ses tables ont quitté la publication (migration 20261105030400). Par onglet, il reste 4 canaux sur UNE WebSocket :
  - `app_state_rt` → `postgres_changes` sur `app_state_signal` (`supabase.js:514`), après la connexion ;
  - `rechte_rt` → `postgres_changes` sur `role_permissions` (`rechte.js:148`), ouvert dès le chargement du module, même avant la connexion ;
  - broadcast privé (`data/broadcast.js`) et présence `dispoteam` (`dispoteam/hooks.js:65`, Dispo seulement) : sans publication, hors du décodeur WAL.
- Prod le confirme : publication = 2 tables ; 3 abonnements serveur (role_permissions 2, signal 1) au moment de la lecture.
- Volumes (depuis le démarrage du cluster, `stats_reset` null) : signal 80 626 mises à jour ; role_permissions 1 425 insertions / 94 suppressions ; app_state 86 985 mises à jour (85 786 HOT), 61,5 Mo dont l'essentiel en TOAST.
- Leviers du plan, chiffrés avec ces données :
  - 8a (publication) : déjà minimale (2 tables) → gain nul, abandonné.
  - 8b (`rechte_rt`) : ≈ 1 500 changements au total sur la vie de la base → l'évaluation par abonné est négligeable → gain non chiffrable, abandonné.
  - 8c (signal en broadcast) : 80 k changements × abonnés présents (1 à quelques-uns) ; sans `pg_stat_statements`, ni le temps par changement ni la part de Realtime ne se mesurent → non proposé.
- Hypothèse restante, à MESURER avant tout levier : le décodage logique lit TOUT le WAL, y compris les réécritures d'`app_state` (valeurs de centaines de Ko, TOAST), même si `app_state` n'est pas publiée. Si c'est le poste dominant, le levier n'est pas Realtime mais le volume WAL d'`app_state` : ne plus réécrire la copie KV entière à chaque écriture de ligne (mineur 3.9 de l'audit), ne plus réécrire `plan:praesenz:*` à l'identique (lot hygiène, prio 8). Requêtes ajoutées : r8_6 (slots et retard), r8_7 (`pg_stat_replication_slots` : octets décodés et débordés), r8_8 (`pg_stat_wal`), r8_9 (TOAST d'app_state). Deux lectures à 24 h d'intervalle donnent le débit WAL et la part décodée par le slot Realtime.
- Constat annexe (aucune correction nécessaire) : `versionsTout` saute l'invalidation des racines chat/notifications quand `tabellen_rt` est « SUBSCRIBED ». Ce canal ne s'ouvre plus jamais, la condition est donc toujours fausse et le filet de 2 min les relit : comportement correct, code mort à nettoyer un jour.

## Point 10 — mesure locale (06.11, boot-zeit, monde de banc, RTT 150 ms, 1,5 Mo/s ; 390 = CPU ×4)
A = prod `0da52d588` (ma_schlank aus) ; B = `4940c13b4` (ma_schlank an, comme en prod après le point 2). Médianes « Boot » (ms, depuis page.goto).

| cas | rôle / appareil | A | B | écart |
|---|---|---|---|---|
| appareil NEUF (aucune rôle mémorisée) | mitarbeiter / 390 | 4 141 | 4 779 | +638 |
| | kraftstoff / desktop | 4 323 | 5 346 | +1 023 |
| | lnb / desktop | 4 776 | 5 890 | +1 114 |
| | verwaltung / desktop | 4 787 | 5 743 | +956 |
| | master / desktop | 4 820 | 5 727 | +907 |
| rôle déjà mémorisée (`josan:letzteRolle`, cas courant) | mitarbeiter / 390 | 4 245 | 4 113 | −132 |
| | kraftstoff / desktop | 4 156 | 4 156 | 0 |
| | lnb / desktop | 4 350 | 4 469 | +119 |
| | verwaltung / desktop | 4 796 | 4 861 | +65 |
| | master / desktop | 4 696 | 4 675 | −21 |

- Cause du recul « appareil neuf » : avec ma_schlank AN et sans rôle mémorisée, `vorladenZiel()` rend `null` (lib/maSchlank.js:79) → ni le préchargement à la Maske ni celui au jeton (AuthGate l.98, l.539) ne partent ; App + `geteilt` (946 Ko) attendent le profil (départ ≈ 2 580 ms au lieu de ≈ 820 ms). Ce n'est ni B-1 (1 Ko au démarrage) ni le point 1 (JS gz en baisse : 2 343 → 2 310).
- Ce recul ne touche que la PREMIÈRE connexion sur un appareil (ou après effacement du stockage) ; ensuite le lot est neutre pour la Dispo (±120 ms, bruit) et gagne 132 ms pour le MA.
- Levier possible (non codé, à décider) : sans rôle mémorisée, précharger `app` (le cas Dispo, le plus lourd) au lieu de rien — coût pour un MA neuf : le chunk App téléchargé pour rien une fois.
- Mesure « rôle mémorisée » : copie locale de boot-zeit avec un `addInitScript` qui pose la clé ; non commitée.

## Point 8 (complément demandé) — les 58 autres écrans faul d'App.jsx, hors ligne
- Antérieurs au lot : 58 `faul(() => import(…))` en plus des 14 du point 1. Même trou que B-1 : un écran jamais ouvert en ligne ne s'ouvre pas hors ligne (le SW ne précache que KERN). Déjà en prod.
- Coût pour les rendre tous disponibles hors ligne (en plus du démarrage et de B-1) : 51 fichiers, 541 953 o br.
- Ceux qui comptent pour un MA hors ligne (rendus dans MA / MaAntraege / MaChat) : 14 — MaNkErklaerungen, MaStellungnahme, KraftstoffBereich, SakraLnBereich, MaDokument, KundenModusSperre (déjà dans geteilt-spaet, couvert par B-1), SakraMappe, MaChatSchichten, MaAbweichungMelden, AssistentFrage, MeineUnterschriften, MaSonstigeAntraege, MaAnschlaege, MaterialMaBereich : 13 fichiers, 104 819 o br. Dont AssistentFrage (53 815), SakraMappe (6 606), MaAbweichungMelden (2 139) déjà chargés au démarrage du MA (boot-zeit) → reste ≈ 42 Ko br.
- Proposition pour le lot à part : étendre faulVorladen à la liste MA (≈ 42 Ko br au repos) ; les 44 écrans Dispo restent à la demande.
- CONTRAINTE B-1bis (relecture T3, acceptée en ad4ddf8e8 sur coord/lenteur) pour ce lot à part :
  - précharger par `fetch()` des URL de chunks, JAMAIS par `import()` : un import tombé émet `vite:preloadError` → `hartNeuLaden` efface les caches josan-cockpit-* → l'app ne s'ouvre plus hors ligne ;
  - les URL viennent du build : ajouter les chemins à `FAUL_ZIELE` (src/lib/faulVorladen.js) ; le plugin scripts/lib/faul-karte.mjs écrit le chunk qui CONTIENT chaque écran + la fermeture de ses imports + CSS (build en erreur si un écran n'a pas de chunk) ;
  - ne pas partir hors ligne (attendre `online`, replanifier au repos), jamais si `connection.saveData` ;
  - `installiereChunkNeuladung` ne recharge jamais hors ligne (src/lib/neuladung.js) — ne pas défaire ;
  - bancs à garder verts : lenteur-0611/l1b, l1c ; scripts/lenteur/faul-offline.mjs et scripts/lenteur/sonde-coupure.mjs (coupure juste après la connexion) ; borne SW MAX_ASSETS 140 (132 fichiers au build actuel) ;
  - surveiller : `faul()` reste dans App.jsx (jeton par ligne), et un écran déplacé dans la fermeture statique de AuthGate ferait grossir le démarrage (chunk-plan HÜLLE, mesuré +63 ko br).
