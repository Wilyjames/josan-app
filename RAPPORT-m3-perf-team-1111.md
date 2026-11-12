# RAPPORT m3/perf-team-1111 — ouverture de Team (bouton du haut)

Poste : M3.perf-team (fenêtre de M3.chef-perf). Base : origin/coord/train-ecrans-5 @f2390e145f (express 32m).

## Mesure (boot-bank, CPU×4, RTT 250 ms, 6 connexions, `--pfad anker:dispoteam.kopf --vor-klick-ms 10000`)

Outil : copie locale de `scripts/r33/boot-bank/bank.mjs` de origin/m3/perf-mesure-1111 (non commitée), avec deux ajouts :
`kaskade` (début / fin de chaque requête et fichier, en ms depuis le clic) et `--read-from <json>` (interrupteur allumé dans le monde PGlite).

### Cascade AVANT (Dispo, une course, 2369 ms, 25 requêtes)

| départ | fin | requête |
|---:|---:|---|
| 745 | 1000 | GET têtes (state:chatindex, anschlaege, anschlag_lesungen, koordination) |
| 790–842 | 1043–1814 | 18 RPC Team + foto:d + plan:index, **toutes parties ensemble**, servies en 4 vagues par la file de 6 connexions |
| 1010 | 1817 | app_state_eigen_viele_lesen[state:chatindex] (attend la tête, puis attend une connexion libre) |
| 1838 | 2090 | chat:konv (fils de chantier, après plan:index) |
| 1844 | 2102 | app_state_eigen_lesen[app:stammdaten] (**attend chatindex** : lecture en série dans `abteilungPosteingang`) |
| 2115 | 2369 | chat:konv (Postfach des Abteilungen, après stammdaten) |

Constats :
1. 745 ms entre le clic et la 1re requête : rendu de l'écran (867 nœuds, tâches longues 476 ms). Hors des fichiers du poste.
2. Aucune requête en double, aucune lecture d'une rubrique fermée : au bureau (1600×1000) Team s'ouvre sur « Ganzes Team » ouvert,
   et angeheftet, termine, umfragen, bearbeitet, team_namen servent au fil affiché ; team_alle_zitate et team_reaktionen_lesen
   (fil Alle, fermé) ne coûtent rien de plus une fois groupés. Différer ne gagnait donc que 2 requêtes : non retenu.
3. Le coût : le NOMBRE (18 RPC → 4 vagues) et une CHAÎNE de 4 allers-retours (tête chatindex → valeur → stammdaten → chat:konv).

## Correctifs

1. **Lecture groupée** — `src/modules/dispoteam/teamBuendel.js` (neuf), posé par `kommServer.js` sur `supabase.rest.fetch` :
   les lectures RPC Team (liste fermée `PORTEN`, 20 portes = les 18 de `TEAM_LESER` + 2 replis) d'une même fenêtre de 30 ms
   partent en UNE requête `team_buendel_lesen`. Chaque appelant reçoit SA part comme Response (même corps ; erreur avec code,
   message et statut PostgREST). Un seul appel : part tel quel. Requête groupée refusée / réseau / illisible : chaque appel
   repart seul. RPC absente (404, PGRST202, 42883) : plus de regroupement dans la page.
   **Interrupteur `read_from["lesen:team_buendel"]` = "an", AUS par défaut** : éteint, rien ne change (prouvé par le banc ③).
2. **Migration `team_buendel_lesen(p_aufrufe jsonb) returns json`** — numéro `20261111431000` (accordé par A, bus 20261111T231218Z-A-M3_perf-team-gs80 ; DEMANDE
   bus 20261111T224924Z-M3_perf-team-A-l1ve). SECURITY INVOKER (chaque porte garde ses droits), un `IF` par porte (une porte
   absente d'une base ne fait tomber que son appel), un bloc BEGIN/EXCEPTION par appel, 40 appels au plus, grant authenticated.
   Lecture seule : n'appelle que des portes de lecture déjà posées.
3. **`src/modules/chat/repository.js` · `abteilungPosteingang`** : `state:chatindex` et `app:stammdaten` lus ensemble
   (`Promise.all`, mêmes replis) au lieu de l'un après l'autre. Un aller-retour de moins, sans interrupteur (même lecture, même résultat).

## Chiffres avant / après (même machine, même scénario ; médiane de 3)

### CHIFFRE À PUBLIER — arbre fusionné, état prod (frische_15s EIN), demande de A

Avant = prod 32p @a6d314d568 ; après = m3/perf-team-1111 @61ce2763a4 (32p fusionné) ; read_from lesen:frische_15s = an des deux côtés
(+ lesen:team_buendel = an après). Médiane de 3, même machine, même scénario.

| profil | avant ms | médiane | après ms | médiane | gain | requêtes |
|---|---|---:|---|---:|---:|---|
| Dispo | 1987 / 2063 / 2088 | **2063** | 1325 / 1370 / 1474 | **1370** | −693 ms (−34 %) | 22 → **5** |
| Büro | 2039 / 2043 / 2121 | **2043** | 1276 / 1302 / 1417 | **1302** | −741 ms (−36 %) | 22 → **5** |
| GF | 1955 / 1963 / 2025 | **1963** | 1220 / 1316 / 1503 | **1316** | −647 ms (−33 %) | 22 → **5** |

Ko de l'écran identiques (6 / 6 / 6), nœuds identiques. Objectif ≤ 8 requêtes : tenu. ≤ 1,2 s : non (reste le rendu, à M3.perf-rendu, et la chaîne storage.js).

### Première série (prod 32m, frische éteint dans le monde du banc)

Builds mesurés : avant = prod 32m @f2390e145f ; après = m3/perf-team-1111 @7e055e43a1 (avant les fusions 32n/32o/32p, qui ne touchent pas ces fichiers).

| profil | avant ms (3 courses) | médiane | après ms (3 courses, interrupteur an) | médiane | gain | requêtes avant → après |
|---|---|---:|---|---:|---:|---|
| Dispo (einsatzleiter) | 2302 / 2365 / 2422 | **2365** | 1498 / 1504 / 1529 | **1504** | −861 ms (−36 %) | 25 → **8** |
| Büro (verwaltung) | 2325 / 2334 / 2363 | **2334** | 1483 / 1496 / 1540 | **1496** | −838 ms (−36 %) | 25 → **8** |
| GF (chefin) | 2320 / 2344 / 2390 | **2344** | 1484 / 1496 / 1523 | **1496** | −848 ms (−36 %) | 25 → **8** |

- Interrupteur AUS sur le build après (Dispo, une course) : 25 requêtes, 2185 ms (seul le parallèle chatindex/stammdaten joue).
- Nœuds DOM inchangés (867 / 783 / 1093). Ko de l'écran : Dispo 9 → 12, Büro 9 → 12, GF 6 → 6. Les +3 Ko : `app:stammdaten`
  est lu deux fois (2,7 Ko) maintenant que le Postfach le demande en même temps qu'un autre lecteur — storage.js ne partage pas
  le vol entre `sGet` et `sGetViele` ; aucune requête de plus (la seconde lecture part avec chatindex). Signalé, pas corrigé (storage.js = A).
- Essai NON gardé, préchargement au clic dans DispoTeamKopf.jsx (sGet chatindex, stammdaten, plan:index) : 1292 ms (une course).

Cascade APRÈS (Dispo) : têtes 636→892 · stammdaten 642→903 · foto 657→921 · plan:index 699→957 · **team_buendel_lesen 709→991** ·
valeur chatindex+stammdaten 909→1172 · chat:konv b 974→1228 · chat:konv a 1191→1445.

## Bancs

- `src/modules/dispoteam/__tests__/perf-team-buendel-1111.test.js` (monde PGlite boot-bank, toutes migrations, double PostgREST) :
  ① compte des 25 requêtes de l'ouverture rejouées, Dispo / Büro / GF : ≤ 8 ; ROUGE avec `BUENDEL_AUS=1` (chemin de prod) : 25.
  ② mêmes données : chacune des 18 parts = la porte seule (statut, JSON ; seule l'horloge serveur `jetzt` / `stand` est mise à part).
  ③ garde-fous (AUS, hors liste, argument inconnu, un seul appel, RPC absente, panne, refus d'une seule porte, null) et contrat client ↔ migration.

Codes nus (arbre @7e055e43a1 + fusion 32o) :
- perf-team-buendel-1111 : 13/13 vert ; `BUENDEL_AUS=1` : 3 rouges (25 requêtes > 8) — le rouge attendu.
- src/modules/dispoteam : 0 (595 passés, 1 ignoré) · src/modules/chat : 0 (484) · src/__tests__/hotfix-* : 0 (301) ·
  src/__tests__/wortlaut-* : 0 (427) · src/modules/diagnose : 0 (171) · v10.loi : 0 (8) ·
  gate-sweep (ERZEUGEN=1) : 0 (40 ; fichiers régénérés drehbuch / gate-sweep.json NON pris) · scripts/v10/lauf4/kontrollen.mjs : 0 · npm build : 0.
- eslint sur mes fichiers : 0. eslint src/modules/dispoteam : 1 erreur DÉJÀ EN PROD, fichier non touché :
  `dispoteam-modern-browser.test.js:1:11 no-redeclare 'process'`.
- design.klassen-existieren : sans objet (aucune classe neuve).

## Ce qui reste pour ≤ 1,2 s (hors de mes fichiers)

1. **~640 ms entre le clic et la 1re requête** (rendu de l'écran, tâches longues ≈ 450 ms sous CPU×4) : les lectures partent
   après le premier rendu. Piste : lancer au clic, dans DispoTeamKopf.jsx (branches ouvertes : a/lot-g-p002-5-verdict, m2/zero-pr-dispo-l-04),
   les lectures du Postfach et de plan:index — mesuré 1292 ms.
2. **storage.js lit une clé absente du cache en DEUX allers-retours** (tête, puis valeur) : chatindex coûte 2 RTT avant chat:konv.
   Une lecture tête+valeur en un aller (ou la valeur gardée par le préchargement) ramènerait la chaîne à 2 RTT ≈ 1,15–1,2 s. Fichier de A.
3. Avec 1 et 2 : estimation ≈ 1,0–1,2 s. Non mesuré sur arbre fusionné : à dater de la fonte.

## Fichiers

- neufs : `src/modules/dispoteam/teamBuendel.js`, `src/modules/dispoteam/__tests__/perf-team-buendel-1111.test.js`,
  `supabase/migrations/20261111431000_team_buendel_lesen.sql`
- modifiés : `src/modules/dispoteam/kommServer.js` (+5 lignes), `src/modules/chat/repository.js` (abteilungPosteingang, 7 lignes)
- non touchés : KommTeam.jsx, KommRubriken.jsx, DispoTeamKopf.jsx, src/lib/**, App.jsx, styles.js, roles.js

## POINT D'ARRÊT

Fait (tête 61ce2763a4 + ce rapport) : correctif client + migration 20261111431000 + banc ; mesures avant/après ; suites vertes ; fusion prod 32p (@a6d314d568) propre.
Attend : relecture A.mig ; pose staging puis prod par A ;
puis A allume read_from["lesen:team_buendel"] après preuve. Le parallèle chatindex/stammdaten agit sans interrupteur.
Suite possible (à trancher par M3.chef-perf) : préchargement au clic (DispoTeamKopf, avec ses porteurs) et lecture tête+valeur (storage.js, A).
