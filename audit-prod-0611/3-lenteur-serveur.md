# Volet 3 : lenteur et serveur (production josan-app)

Contrôle du 06.11.2026, en lecture seule. Code lu : worktree `cfb9bb5b4` (`scratchpad/prod`). Mesures faites sur la prod réelle.

## 0. À lire avant le reste : la prod n'est plus sur `cfb9bb5b4`

- `curl https://josan-cockpit.de/` charge **`index-CIGEn6Je.js`**, pas `index-odfgNwxK.js`.
- D'après `SYNC/ETAT-refonte.md` (branche `coord/sync-fenetres`), la prod est passée à **`d61b5c158`** à 08:34 UTC. C'est la 2e passe des titres de carte en casse normale. Le retour arrière prévu est `cfb9bb5b4` / `index-odfgNwxK.js`.
- L'écart `cfb9bb5b4..d61b5c158` ne touche que l'interface : 23 fichiers, +61/−60 lignes (NavFaden, styles de la refonte, Unterkunft). Rien ne change sur le réseau, les lectures ou les minuteries. Les constats sur le code restent donc valables.
- Les tailles de bundle ci-dessous sont celles de **`d61b5c158`**, c'est-à-dire ce que les utilisateurs chargent aujourd'hui.

## 1. Méthode et budget

- **Requêtes vers la prod : 25 au total.**
  - Site statique : 8 GET (la page et les 7 fichiers JS du chemin critique).
  - Supabase : 17 requêtes, dont 2 POST de jeton (compte `p-rolle-einsatzleiter`), 13 GET app_state / app_config et 3 RPC `plan_woche_lesen`.
- Les envois sont séquentiels, sans rafale.
- Interdits respectés : aucune écriture, aucun SQL, aucune autre RPC, aucun navigateur.
- Aucune valeur n'a été affichée : seulement des tailles, des versions, des dates, des statuts et des temps.
- Fichiers de travail :
  - script : `scratchpad/audit/mesure-lenteur.mjs`
  - résultats : `scratchpad/audit/mesure-lenteur.json`
  - bundle : `scratchpad/audit/bundle/`
- Les temps sont mesurés depuis ce conteneur, à travers son proxy. Ils incluent le RTT du conteneur. Chez un utilisateur en Allemagne, l'ordre de grandeur est le même, mais les valeurs absolues diffèrent.
- **Limite du compte de test :** einsatzleiter est un rôle Dispo. Huit clés lues au démarrage sont absentes ou cachées pour lui : `app:stammdaten`, `state:lohnsaetze`, `state:lohnkonditionen`, `state:antraege`, `state:finanzen`, `state:dispoprofiles`, `state:zeitbefunde`, `app:demoglobal`. Un compte master, chefin ou lohn lit donc **plus** que ce qui est mesuré ici. En particulier, la taille de `app:stammdaten` n'a pas pu être mesurée.

## 2. Le démarrage (question 1)

### 2.1 Ce que le code charge, dans l'ordre

| Étape | Lecture | Fichier:ligne |
|---|---|---|
| main.jsx | Lectures groupées allumées (`lesenBuendeln(true)`). Le Service Worker s'enregistre, puis `reg.update()` toutes les **60 s** et à chaque retour de visibilité. La Versionswache tourne toutes les **5 min**. `registerNachfuehrung` est importé. | `src/main.jsx:12`, `:133`, `:174` ; `src/lib/versionsWache.js:29` |
| AuthGate | Session et profil (`profiles`, 1 requête, 2 si l'ancien schéma est détecté). Les rechte se lancent avec le profil. Le chunk App part dès que le jeton est là. | `src/AuthGate.jsx:594-595` |
| backendFlag | `app_config` avec `read_from`, `kv_spiegel`, `kollision_spur` et `schreib_quittung` en **1 GET**. La lecture est **refaite toutes les 5 min** tant que la session vit. | `src/data/backendFlag.js:62`, `:76` |
| App, vague 1 | `app:demoglobal` et `plan:index` sont lus dans la même vague (`flaggeUndIndex`). | `src/legacy/App.jsx:1501` ; `src/lib/ladeplan.js:277` |
| App, vague 2 (en parallèle) | **Fenêtre des semaines** (−240/+420 j) : `sGetViele` des copies KV **et** RPC `plan_wochen_lesen`, donc chaque semaine est lue **deux fois**, sous deux formes. **Stammdaten** : `app:stammdaten` + `state:lohnsaetze`, avec le rapprochement des fiches. **Lohn** : 2 clés. **`app:ui`**. Les **25 clés `state:` de BOOT_ZUSTAND** sont lues en 1 lecture groupée, mais celles en `kvs:<d>=tables` passent par la porte `kv_tabellen_lesen` et les autres par app_state : 2 allers. | `App.jsx:1517`, `:1525`, `:1575` ; `planung.js:1296-1316` ; `ladeplan.js:249-266` |
| `setLoaded(true)` | L'écran apparaît **seulement quand toutes ces lectures ont répondu**. | `App.jsx:1636` |
| Après l'écran | Semaines hors fenêtre par vagues de 20 (`archivPlanen`). Abonnements temps réel : `app_state_rt` sur `app_state_signal`, `tabellen_rt`, broadcast privé. Les minuteries du §3 démarrent. | `App.jsx:1643`, `:1827` ; `src/supabase.js:509-530` |

Il y a 3 canaux temps réel, ouverts sur une seule WebSocket.

Écouteurs posés au démarrage :
- `visibilitychange`, à 3 endroits : main.jsx, App.jsx:1826 et MaUhr ;
- `online` / `offline` et `pointerdown` / `keydown` (OfflineLeiste) ;
- `pagehide` ;
- `message` du Service Worker ;
- `vite:preloadError` (neuladung).

**Nombre de requêtes avant l'écran pour un compte Dispo, d'après le code :** environ 12 à 20 requêtes HTTP Supabase, en 3 ou 4 vagues, plus la WebSocket. La dernière mesure en navigateur date du 30.10 (`docs/perf/STAND-30-10.md`, banc local) : 19 à 23 requêtes pour Dispo et 36 à 37 pour Mitarbeiter. Une partie de ces requêtes a été regroupée depuis, par AUD-X-003 et le lot A2 du 04.11, qui sont en prod. Le navigateur étant interdit, ce chiffre n'a pas été remesuré.

### 2.2 Octets des données au démarrage, mesurés en prod

Compte einsatzleiter :

| Lecture | Octets décodés | Sur le fil (gzip) | Temps |
|---|---|---|---|
| `app_config` (4 lignes, dont `read_from` à 194 interrupteurs non-`kv`) | 12 224 | n.m. | 180 ms |
| Les 32 clés de la vague (25 `state:` + stammdaten/lohn/ui/demo/index), 24 présentes | **691 230** (valeurs : 635 011) | **101 285** | 545 ms (Node), 1,15 s (curl, TLS compris) |
| Copies KV des 10 semaines de la fenêtre | **321 429** (valeurs : 263 591 ; max 81 304, médiane 5 619) | n.m. | 286 ms |
| `plan_woche_lesen`, semaine courante (la même porte que `plan_wochen_lesen`, semaine par semaine) | 41 126 | n.m. | 147–153 ms |

**Total estimé avant l'écran : environ 1,1 à 1,3 Mo de JSON décodé, soit environ 0,2 Mo sur le fil**, pour un compte Dispo sans stammdaten lisibles. Ce total compte les semaines deux fois (copies KV et tables). La mesure locale du 30.10 donnait environ 75 Ko gz : le monde réel pèse environ 2 à 3 fois plus.

Les plus grosses clés de la vague :

| Clé | Taille | Version | Part de la vague |
|---|---|---|---|
| `state:msgs` | **416 729 o** | v129 | **66 %** |
| `state:conf2` | 165 553 o | v502 | 26 % |
| `state:anwesen` | 19 611 o | v254 | |
| `state:ist` | 16 233 o | v300 | |

Les 20 autres clés font moins de 5 Ko chacune, dont 9 à 2 octets (`[]` ou `{}`).

L'index compte **11 semaines** : 10 dans la fenêtre, 1 plus tard.

### 2.3 Le bundle servi en prod

Le site est un Worker Cloudflare d'assets statiques : `wrangler.jsonc` sans script, `not_found_handling: single-page-application`. Les assets sont compressés en Brotli et servis avec `Cache-Control: public, max-age=31536000, immutable`.

| Fichier | Sur le fil (br) | Décodé |
|---|---|---|
| page `/` (index.html) | 2 986 | 6 062 |
| `index-CIGEn6Je.js` | 106 676 | 350 929 |
| `rolldown-runtime-DAXXjFlN.js` | 685 | 1 269 |
| `vendor-start-1h9gZp2k.js` | 136 164 | 471 627 |
| `App-CgtX4l81.js` (importé statiquement : geteilt, stil, index) | 446 302 | 1 484 848 |
| `geteilt-wGWmHH_Z.js` | **1 005 582** | **3 169 769** |
| `stil-C125Q1Vk.js` (le style est écrit en JS, il n'y a aucun fichier CSS) | 261 395 | 1 371 360 |
| `vendor-CHZwzTl8.js` | 21 483 | 55 680 |
| **Chemin critique jusqu'au premier écran Dispo ou MA** | **1 981 273 o (1,98 Mo)** | **6 911 544 o (6,9 Mo de JS à analyser)** |

S'y ajoutent les polices `inter-latin.woff2` (préchargée, environ 48 Ko) et `inter.css`, non mesurées.

Le fichier `stil` a **grossi de +234 Ko bruts, soit +21 %**, par rapport au build du 05.11 (1 137 118 → 1 371 360 o). C'est l'effet de la refonte K3. Le temps de réponse des assets est de 0,2 à 0,7 s par fichier depuis ici.

## 3. Lectures et écritures répétées (question 2)

| # | Gravité | Constat | Preuve, coût avec les tailles de prod | Fichier:ligne |
|---|---|---|---|---|
| 3.1 | **majeur** | **Deux minutes après chaque connexion, l'app refait tout le démarrage, puis recommence toutes les 30 min.** Le premier tic de `versionsTout` a `basis=false` et lance donc `alles()`, qui appelle `planifie({})`. Il en résulte une passe complète (`tout`) : `listWeeks`, puis `readWeek` de **toutes** les semaines de l'index, par vagues de 6, chacune en RPC + GET KV (pas la lecture groupée). S'y ajoutent les ~30 clés relues et un `queryClient.invalidateQueries()` sur **toutes** les requêtes actives. | Avec 11 semaines, cela fait 22 requêtes de semaines et environ 3 à 5 lectures groupées de clés. Cela représente environ **1,0 à 1,2 Mo de JSON décodé par onglet et par passe**, dont 0,42 Mo pour `state:msgs`. `conf`/`conf2` sont épargnées si leur version n'a pas bougé. Par heure et par onglet Dispo, cela fait environ 2 à 2,4 Mo décodés. Sur un téléphone, il faut analyser environ 1 Mo de JSON et redessiner, au moment même où l'utilisateur commence à travailler (T+2 min). | `src/lib/versionsTout.js:29`, `:54` ; `App.jsx:1689`, `:1722-1724`, `:1796`, `:1824` |
| 3.2 | **majeur** | **Chaque sauvegarde du plan relit la semaine entière avant d'écrire, puis renvoie la semaine entière.** La file d'écriture se déclenche après 400 ms sans frappe. Elle appelle `writeWeekZusammengefuehrt` : `readWeek` (RPC `plan_woche_lesen` + GET de la copie KV) puis `plan_woche_schreiben(_zeile)` avec `p_woche` = la semaine compacte entière. Le serveur rend la semaine relue. | Semaine courante : 41 Ko (RPC) + copie KV (jusqu'à 81 Ko) lus, environ 41 Ko envoyés et environ 41 Ko rendus. Cela fait **≈ 150 à 200 Ko et 3 requêtes par pause de frappe**, plus 1 ligne de Verlauf en cas de fusion. Chaque autre onglet qui planifie relit ensuite la semaine sur l'écho : 2 requêtes et environ 80 à 120 Ko. | `App.jsx:2364` ; `src/lib/schreibfile.js:71` ; `src/data/repositories/planung.js:933-950`, `:890-900` |
| 3.3 | **majeur** | **`state:msgs` (417 Ko) grossit sans limite et part à chaque démarrage, à chaque passe complète et à chaque écho.** Chaque « Plan senden » **ajoute** un message complet par salarié (`[...p, ...add]`). Il n'y a ni purge ni plafond : on ne peut que supprimer à la main. `msgs` n'a pas de `lies_zeile`, donc la porte recompose la liste entière. | Mesure : 416 729 o, v129 (64 072 o gzip, 252–374 ms). La clé représente 66 % de la vague d'état du démarrage. Chaque Plan senden déclenche la relecture de 417 Ko dans **chaque** onglet Dispo ouvert. | `src/modules/einsatzsteuerung/planSenden.js:230` ; `src/lib/ladeplan.js:251` ; `App.jsx:1772` (`lade("state:msgs")`) |
| 3.4 | **majeur** | **`state:dokumente` (3,25 Mo) est toujours lu en entier.** La bascule D2 (`read_from["kvs:dokumente"]=tables`, levier n°5 de STAND-30-10) **n'est pas posée** en prod. `lies_zeile.dokumente=ein` recompose la même valeur entière à partir des lignes. Le contrôle de version (`VERSIONS_GEPRUEFT`) n'évite la relecture que si **rien** n'a changé, or la clé change très souvent (v6164). | Mesure : 3 246 417 o de valeur, v6164, 873 ms pour un GET. Chaque écriture de document fait relire environ 3,2 Mo à chaque onglet bureau qui a une vue documents active. | `src/lib/storage.js:425` ; `src/lib/liesZeile.js:1-30` ; read_from mesuré |
| 3.5 | mineur | **Au démarrage, les semaines sont lues sous deux formes**, en copie KV et en tables, pour les rapprocher. | Le KV pèse 264 Ko pour 10 semaines, et le chemin tables lit les mêmes semaines par `plan_wochen_lesen`. C'est environ 2 fois les octets du plan, mais en 2 requêtes seulement. | `planung.js:1296-1316` |
| 3.6 | mineur (latent) | Si la fenêtre compte **plus de 60 semaines**, ou que la porte groupée échoue, `wochenLesen` repasse à « une semaine à la fois » : 2 requêtes par semaine. | Aujourd'hui 10 semaines, donc pas de risque. Le seuil est atteint après environ 14 mois de plan dans la fenêtre −240/+420 j. | `planung.js:1298` ; `supabase.js:275` (VIELE_MAX 60) |
| 3.7 | mineur | Toutes les 2 min, chaque onglet visible invalide les racines `bestaetigung`, `unbestaetigt`, `kraftstoff` et `fuhrpark`, **même si `tabellen_rt` est vivant**. Les requêtes actives de ces vues sont alors relues. | Le coût dépend de la vue ouverte (Bestätigungen, Kraftstoff). | `src/lib/versionsTout.js:40` ; `src/data/realtimeTabellenKarte.js:20` |
| 3.8 | mineur | Minuteries réseau permanentes par onglet : `reg.update()` du SW toutes les 60 s (GET `/sw.js`), `app_config` toutes les 5 min, `index.html?frisch` toutes les 5 min, et la présence du plan toutes les 30 s quand un Kasten est ouvert (lecture + écriture si quelque chose a changé). | `app_config` = 12 Ko × 12 par heure ≈ 144 Ko/h/onglet. Les autres coûtent quelques Ko. | `main.jsx:133` ; `backendFlag.js:76` ; `versionsWache.js:29` ; `App.jsx:7069` |
| 3.9 | mineur | Les **écritures** ne sont plus des blobs pour la plupart des domaines : `schreib_zeile.<d>=ein` est posé sur environ 120 domaines en prod, ce qui donne une écriture ligne par ligne via `kv_zeilen_setzen`. **Mais** le serveur réécrit la copie KV entière dans la même transaction, et chaque autre onglet relit la clé entière sur l'écho, sauf pour les domaines en `lies_zeile`, qui recomposent de toute façon la valeur entière. | `state:conf2` (166 Ko, v502) : chaque confirmation réécrit environ 166 Ko côté serveur (WAL) et fait relire 166 Ko à chaque onglet abonné. | `src/lib/schreibZeile.js:1-30` ; read_from mesuré |

Il n'y a **pas de polling quand le temps réel vit** :
- relevé de 20 s (`ABGLEICH_MS`) seulement si `app_state_rt` n'est pas SUBSCRIBED (`echtzeitAbgleich.js:29`, `:73`) ;
- cloche à 20 s et chat à **3 s** seulement si le canal est refusé (`notifications/hooks.js:31-35`, `chat/fadenNetz.js:17-23`).

## 4. Le serveur (question 3)

### 4.1 Temps de réponse en prod (3 essais chacun, séquentiels)

| Lecture | Essai 1 | Essai 2 | Essai 3 | Taille |
|---|---|---|---|---|
| GET petite clé `app:ui` | 137 ms | 146 ms | 138 ms | 27 o (105 o JSON) |
| RPC `plan_woche_lesen` (semaine courante) | 147 ms | 153 ms | 151 ms | 41 126 o |
| GET grosse clé de démarrage `state:msgs` | 252 ms | 374 ms | 360 ms | 439 829 o (64 Ko gz) |
| Pour info, 1 essai : vague groupée de 32 clés | 545 ms | | | 691 230 o |
| Pour info, 1 essai : `state:dokumente` | 873 ms | | | 3,6 Mo de JSON |
| Pour info, 1 essai : jeton | 409 ms | | | |

- **Aucune erreur sur les 25 requêtes** : 0 × 5xx, 0 × 429, 0 délai dépassé.
- Le serveur est sain. Les temps suivent la taille de la charge, pas une saturation.
- Le plancher d'environ 140 ms est le RTT depuis ce conteneur.

### 4.2 Ce que fait l'app quand le serveur est lent

| Gravité | Mécanisme | Fichier:ligne |
|---|---|---|
| mineur | **Délai de lecture : 30 s** (`mitLeseFrist` utilise `SCHREIB_FRIST_MS = 30000`, avec abandon réel du fetch). Lecture du plan : 30 s (`PLAN_LESE_FRIST_MS`). Après l'échec, la lecture se rabat sur la mémoire puis sur le miroir localStorage, avec un bandeau « Lesefehler ». | `storage.js:1854`, `:2519-2531` ; `planung.js:1241` |
| **majeur (expérience)** | **L'écran attend toutes les lectures du démarrage** avant `setLoaded(true)`. Une seule lecture lente bloque donc « wird geladen » jusqu'à **30 s**. LadeWache coupe le spinner et parle à 10 s, mais l'écran métier n'arrive pas avant. `boot-wache.js` affiche « Neu laden » après 12 s si le bundle n'a pas démarré (bouton seulement, pas de rechargement automatique). | `App.jsx:1525-1636` ; `public/boot-wache.js` |
| mineur | **Écritures** : délai de 30 s, **sans abandon** (doctrine `ausstand`). Ensuite, file hors ligne (localStorage / IndexedDB) **rejouée toutes les 10 s par onglet**, plus au retour en ligne et au premier geste. Il y a **un seul rejeu en vol par onglet** (`versandLaeuft`), mais **aucun recul exponentiel** sur 5xx ou délai. Le seul recul existe pour `teil_verweigert` (5 min). N onglets sur un serveur qui rame relancent toutes les 10 s. | `OfflineLeiste.jsx:211` ; `storage.js:1418-1430`, `:2584` |
| ok | TanStack Query : 2 nouvelles tentatives avec recul exponentiel (1 s, 2 s, plafond 30 s), `staleTime` 30 s, pas de relecture au focus. Les mutations n'ont pas de nouvelle tentative. | `src/data/queryClient.js:13-22` |
| ok | Les 429 sont traduits en message (`fehlerKlartext.js:100`, `ladeWache.js:15`, `geo.js:169`), mais sans `Retry-After` ni recul. | |

### 4.3 Fonctions serveur et Workers

- **Cloudflare** : un Worker d'assets seul (`wrangler.jsonc`, `wrangler.staging.jsonc`), sans code serveur. Il n'y a pas de dossier `workers/`.
- **Supabase Edge Functions** (`supabase/functions/`) :
  - `admin-accounts` (856 l.) : comptes, master et chefin seulement.
  - `assistent-ki` (204 l.) : reformulation par Cloudflare Workers AI, avec un délai de 10 s (`index.ts:172`).
  - `backfill` (1 143 l.) : remplit les tables depuis le KV, appelé par la Diagnose.
  - `kartenlink` (114 l.) : résout un lien court de carte, avec une liste blanche d'hôtes.
  - `konfig` (227 l.) : bascule de `read_from`.
  - `notify` (410 l.) : copie des notifications en table. Le client l'appelle en tâche de fond, sans attendre, à chaque notification (`notifications/repository.js:2337`).
  - `push-dispatch` (346 l.) : Web Push. Il est appelé par **pg_cron chaque minute** (`push_uhr_ticken`). L'incident d'empilement des workers pg_cron (34 échecs « job startup ») a été corrigé par `20261022221000_sim5_push_uhr_ticken_ohne_stau.sql`.
- **Toutes les fonctions refusent tout sauf POST et OPTIONS.** Il n'existe aucun GET de santé public, donc **aucune n'a été appelée**.

## 5. Ce qui avait déjà été mesuré (question 4)

### 5.1 Rapports trouvés

- **Dans l'arbre de prod :**
  - `docs/PERF-BOOT-MESSUNG.md` (29.10) ;
  - `docs/perf/STAND-30-10.md` (30.10, banc local, « kein Prod-Wert ») ;
  - `docs/R34-PERF-BOOT-RENDU.md` ;
  - `docs/R35-PERF-RENDU.md` ;
  - les bancs `src/__tests__/perf-0311/` (lot **PERF 03.11**, 25 bancs) et `src/__tests__/perf-0511/` (lot **chantier LENTEUR 05.11**, 7 bancs).
- **Hors de la prod**, sur d'autres branches :
  - `docs/BUSINESS-AUDIT-20261104/PERF.csv` (mesures « avant » sur staging du 04.11, 10 lignes BLOQUANT) ;
  - `docs/BUSINESS-AUDIT-20261104/PROPOSITION-DISPO-FROID.md` (05.11) ;
  - `docs/KONZEPT-FRONTEND-REFONTE-2026-11-05/rapports/lesen-daten-perf.md`.

### 5.2 Corrigé et présent dans `cfb9bb5b4` (vérifié par `git merge-base --is-ancestor` et dans le code)

- **Lectures du démarrage** :
  - la vague des 25 états en 1 lecture (R3.3 P1, `ladeplan.js:249`) ;
  - drapeau et index dans la même vague (EXT-27 H3) ;
  - fenêtre des semaines en `plan_wochen_lesen` groupé ;
  - `app:ui` dans la vague (R3.5) ;
  - lectures groupées partout (AUD-X-003, `main.jsx:12`) ;
  - part du Mitarbeiter avec la ligne (`75c5a0f87`).
- **Egress** :
  - clé absente non relue (LOT H, `storage.js:427`) ;
  - en-tête de version avant valeur pour `VERSIONS_GEPRUEFT` (dont `state:dokumente`, `app:stammdaten`), sans en-tête quand le temps réel est muet (PERF-0311 ②) ;
  - filet de 2 min « versions d'abord » (EGRESS-TOUT) ;
  - `state:notifv2` n'est plus écrit en KV.
- **PERF 03.11** :
  - côté client : feuille injectée une fois, formateurs `Intl` gardés en cache, fichier déposé une fois, registres de la Diagnose chargés à la demande, moins de lectures par geste en Kraftstoff et Lohn ;
  - côté serveur : migrations RLS app_state, lese_form_cache, publication realtime réduite, policy notifications, archive du journal, dokumente lire/écrire, `kv_zeilen_form` incrémental, déclencheur `WHEN`. Les fichiers sont présents ; leur application en base n'a pas été vérifiée, car le SQL était interdit. Les interrupteurs `read_from` correspondants sont posés (`verlauf=tables`, `notifications:kv=aus`, `dokumente:cas=fiche`, `lies_zeile.*`).
- **Lot A2 perf du 04.11** (train 8) :
  - plan lu une fois par semaine ;
  - badges du chat à l'ouverture ;
  - Verlauf ciblé et partagé ;
  - Unterkunft ;
  - Audit-Mappe ;
  - Akte ;
  - `glocke` groupée.
- **Chantier LENTEUR du 05.11**, présent par ses copies `f89bf3491`, `e76fcba93`, `eeb6daf3f`, `a77695644` :
  - Zentrale du menu Dispo mémorisée ;
  - phrases Beifahrer calculées seulement sur le plan ;
  - Diagnose ;
  - affichage démo.
- Autres correctifs du 05.11 :
  - `246639b3f` (chaîne AZK de Lohn) ;
  - `74dbc5721` (cloche : lecture en vol partagée) ;
  - hotfix de démarrage `1b1462205`.

### 5.3 Non corrigé dans `cfb9bb5b4`

- **Poids du bundle (leviers 1 à 3 de STAND-30-10, PROPOSITION DISPO-FROID C1–C5)** : rien n'est découpé. App importe toujours statiquement `geteilt` et `stil`. La proposition du 05.11 mesurait **6,2 s à froid sur téléphone 390 px, pour un seuil de 5 s**. La prod sert aujourd'hui 1,98 Mo br / 6,9 Mo de JS avant le premier écran. C'est **pire qu'au 05.11** (6,66 Mo bruts), à cause de `stil` +21 %. → **majeur**
- **MA schlank éteint en prod** : constaté dans le bundle, `$_({env:void 0, umgebung:…})` rend `false` hors staging. Un Mitarbeiter charge donc les mêmes 1,98 Mo que la Dispo. Le banc du 04.11 donnait un démarrage MA à froid de 5,6 à 6,4 s (BLOQUANT). → **majeur**
- **Levier 5, egress `state:dokumente`** : D2 n'est pas basculé (§3.4). → **majeur**
- **La passe complète à T+2 min et toutes les 30 min** (§3.1) n'est citée dans aucun rapport. → **majeur**
- `a20833299` (« registres de la Diagnose servis sans les champs inutiles ») n'est **pas** en prod. Il ne concerne que l'écran Diagnose. → mineur
- Le PERF.csv du 04.11 n'a **aucune mesure « après »** : ses 10 lignes BLOQUANT n'ont jamais été remesurées. Ce sont Verlauf à froid 20 s, Diagnose à froid 15 s, Stamm à chaud 8,4 s, démarrage Kraftstoff 9,3 s, LN-Management p95 11 s et MA à froid 5,6–6,4 s. Les correctifs du lot A2 portent sur certaines d'entre elles.

## 6. Synthèse des gravités

- **Bloquant** : aucun constat côté serveur. La prod répond vite et sans erreur.
- **Majeurs** :
  1. bundle de 1,98 Mo br / 6,9 Mo de JS, MA compris ;
  2. passe complète à T+2 min puis toutes les 30 min ;
  3. lecture de toute la semaine avant chaque sauvegarde du plan ;
  4. `state:msgs` à 417 Ko, sans limite, à chaque démarrage et à chaque écho ;
  5. `state:dokumente` à 3,25 Mo lu en entier ;
  6. écran bloqué jusqu'à 30 s si une seule lecture du démarrage traîne.
- **Mineurs** :
  - semaines lues deux fois ;
  - seuil latent de 60 semaines ;
  - invalidations toutes les 2 min ;
  - minuteries 60 s / 5 min ;
  - rejeu à 10 s sans recul ;
  - réécriture serveur de la copie KV entière à chaque écriture de ligne.
