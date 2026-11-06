# PREUVE-FAUL-T2 — coord/faul-hors-ligne-m 023358e58 → 540834a02 (contre-relecture m-1/m-2/m-3)

Relecteur adverse C.rel-faul, 06.11.2026. Tête relue : **540834a02** (remplace 51e060bac).

## VERDICT : ACCEPTÉ (540834a02) — m-1, m-2, m-3 fermés ; 0 bloquant, 0 majeur ; 2 mineurs non bloquants.

## Identité et portes
- `git diff 023358e58 540834a02 | git patch-id --stable` = `4d0738f3b984ea3263b02c2f413c574422d6a1ce` (conforme). 3 commits ; sw.js, test, TABLEAU.
- liens --plan --controle 0 ; refus-motif-leer 0 ; ESLint 0 ; build prod 0. Invariants 22520 / 1901 / 21440.
- merge-tree rc 0 : a1f95e4a4, coord/lenteur, coord/lenteur-suite, k3/deploy-t23, coord/notif-bout-en-bout.

## Bancs
| Banc | 540834a02 |
|---|---|
| lot + 12 voisins SW/chunk-plan | 111/111 |
| ma-offline offline | VERT 13/13 au cache, 13/13 hors ligne |
| ma-offline coupure (B-1bis) | VERT 0 navigation, 0 preloadError, 39/39 |

## Mutants relecteur sur le nouveau code (sondes/mut-faul-t1.sh)
Tués : N1 passes concurrentes, N2 jamais « fini », N3 sans FetchEvent.waitUntil, N4 sans budget, N5 sans pause, N6 déclenché hors ligne, N7 jamais déclenché, N8 rejet du chargeur. Survit : N9 (délai 8 s → 0).

## Jugement
- m-1 fermé : `.catch` sur la chaîne + `try` à l'appel ; install ne contient plus le vorrat.
- m-2 fermé : budget global 60 s, échéance min(15 s, reste) ; FetchEvent.waitUntil ≤ 68 s, loin de la limite de 5 min.
- m-3 fermé : install → kernVorladen seul, skipWaiting immédiat. Décision de B (hors install, premier fetch + 8 s) acceptée : conforme au 06.09 / 14.10.
- B-1bis : toujours fetch seul, aucun delete, aucun import(), rien hors ligne / saveData.

## Mineurs (non bloquants)
- n-1 public/sw.js (fetch, l. après `istSkript`) : le vorrat ne part qu'au premier fetch MÊME ORIGINE servi par le worker. Première visite sans aucun GET même origine après `clients.claim()` (page déjà chargée, seules des requêtes Supabase) → rien avant la prochaine ouverture. En pratique, la connexion MA charge des chunks paresseux, ce qui déclenche le vorrat ; le banc, lui, recharge avant de mesurer et ne couvre pas ce cas. Hypothèse la plus sûre notée ; un déclencheur de repli dans `activate` (sans attendre) le fermerait.
- n-2 délai VORRAT_VERZUG_MS non testé (N9 survit).
- Hors lot (INFO de B confirmée) : `if (url.searchParams.has("frisch")) return;` est dans le commentaire de la ligne `url.origin` (déjà à a1f95e4a4), donc inactif → à B.notif.
