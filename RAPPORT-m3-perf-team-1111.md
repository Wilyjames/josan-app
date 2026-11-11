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
2. **Migration `team_buendel_lesen(p_aufrufe jsonb) returns json`** — NUMÉRO PROVISOIRE `20261111990000` (DEMANDE à A,
   bus 20261111T224924Z-M3_perf-team-A-l1ve). SECURITY INVOKER (chaque porte garde ses droits), un `IF` par porte (une porte
   absente d'une base ne fait tomber que son appel), un bloc BEGIN/EXCEPTION par appel, 40 appels au plus, grant authenticated.
   Lecture seule : n'appelle que des portes de lecture déjà posées.
3. **`src/modules/chat/repository.js` · `abteilungPosteingang`** : `state:chatindex` et `app:stammdaten` lus ensemble
   (`Promise.all`, mêmes replis) au lieu de l'un après l'autre. Un aller-retour de moins, sans interrupteur (même lecture, même résultat).

## Chiffres avant / après (même machine, même scénario ; médiane de 3)

CHIFFRES_ICI

## Bancs

- `src/modules/dispoteam/__tests__/perf-team-buendel-1111.test.js` (monde PGlite boot-bank, toutes migrations, double PostgREST) :
  ① compte des 25 requêtes de l'ouverture rejouées, Dispo / Büro / GF : ≤ 8 ; ROUGE avec `BUENDEL_AUS=1` (chemin de prod) : 25.
  ② mêmes données : chacune des 18 parts = la porte seule (statut, JSON ; seule l'horloge serveur `jetzt` / `stand` est mise à part).
  ③ garde-fous (AUS, hors liste, argument inconnu, un seul appel, RPC absente, panne, refus d'une seule porte, null) et contrat client ↔ migration.

BANCS_ICI

## Ce qui reste pour ≤ 1,2 s (hors de mes fichiers)

RESTE_ICI

## Fichiers

- neufs : `src/modules/dispoteam/teamBuendel.js`, `src/modules/dispoteam/__tests__/perf-team-buendel-1111.test.js`,
  `supabase/migrations/20261111990000_team_buendel_lesen.sql` (numéro provisoire)
- modifiés : `src/modules/dispoteam/kommServer.js` (+5 lignes), `src/modules/chat/repository.js` (abteilungPosteingang, 7 lignes)
- non touchés : KommTeam.jsx, KommRubriken.jsx, DispoTeamKopf.jsx, src/lib/**, App.jsx, styles.js, roles.js

## POINT D'ARRÊT

POINT_ICI
