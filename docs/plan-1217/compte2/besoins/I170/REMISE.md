# REMISE I170 (compte 2) — fenêtre recyclée à 303k tokens, 19.12.2026 10:3xZ

## Livré (tout est PRÊT, COMPTE2, poussé)
| Lot | Branche @ sha | État |
|---|---|---|
| I170 fiches | c2-corrige-delta-n-1219 @054e3b5e0c, c2-seul-403-relance-n2-1219c @4fd7345187, c2-seul-wochen-ordnung-1219c @6a7d672e26, c2-langsam-geteilt-1219 @079fae2820 | PRÊT (delta-n : NE PAS POSER selon le bus 09:33Z ; langsam : CADUQUE) |
| I170 empreintes + I170b | c2-seul-empreintes-1219 @8103a0b46b | inscrit par COORD2 |
| I170c Planspiel | c2-seul-planspiel-wache-1219 @4daf10b3a1 (besoins/I170c : 3 patchs + LISEZ-MOI) | PRÊT 10:11Z |
| I170d zugang | c2-seul-zugang-parse-1219 @8e8ca85ed3 | SANS OBJET : même correctif déjà dans la tête (I177b 61754e8d81) |
| I170d post-pose | — | BLOQUÉ : 6/11 sous wache (woche.js en bouchon inerte → weekEinsaetze) = état d'I164e ; même chose au commit du banc c179229e1a ; BESOIN C1 (exception woche.js ou bouchon fonctionnel) |

## À reprendre : I170e (COORD2 10:27Z), sur l'essai b0d7d4449a — RIEN COMMENCÉ
1. keine-paie rouge : `echtZugang.jsx:20` importe `BueroEcht.jsx` en statique → supabase → backendFlag → lohnEntscheide1111 (entré par I167b 5ebeff53c7d). Remède : import paresseux (lazy/import() sous la clé AUS) ou sortir le relais de la chaîne ; clé AUS = octet d'avant.
2. V2Tafel 111→113 lignes (bbe301aa81, I148l, fix:v2_tafel_quellen_frische_1219 AUS) : vérifier que `zeiten: appStandZeiten()` ajouté SANS condition ne change pas l'octet AUS de tafelBild (sinon le mettre sous la clé) ; puis recaler les références de datum-anzeige-1219 ④ et audit06-1219.
Sous wache UTC+Berlin ; PRÊT avec sha à COORD2 (session_013TyqLHrk3FbtwnUwvU93ET).

## Outils utiles (à refaire dans la nouvelle fenêtre)
- Surveillant : `git show origin/reprise/c-paie-scripts-1219:scripts/paie-garde{,.wache}.mjs` dans $SCRATCH/wache ; `TZ=… node --import $SCRATCH/wache/paie-garde.wache.mjs node_modules/.bin/vitest run <f> --maxWorkers=1`.
- Bissection sous wache : script qui sort 125 si « garde de paie » dans le journal, 0 si vert, 1 si « Tests … failed ».
- Bancs qui chargent la paie via lib/roles.js ou data/backendFlag.js : `vi.mock` par nom (lohnKontoProfile, lohnEntscheide1111, lohn/lohnGruppeQuelle) ou import en premier de `src/__tests__/c2-vsk-1219/_ohnePaie.js`.
- Bancs Chromium (rolldown) : greffon I163i (82a63e2866) appliqué localement ; serveur vite : besoins/I170c/02 (`paieNamenVorab`).
- Disque : supprimer les worktrees jetables (le disque s'est rempli une fois).
