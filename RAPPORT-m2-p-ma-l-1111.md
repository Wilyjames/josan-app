# RAPPORT — M2.p-ma-l · n°43 enrichi · Mitarbeiter (téléphone 360×740) · axe L = lenteur mesurée

Branche `m2/p-ma-l-1111`, depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30). Chef : M2.chef-profils-a.
Je trouve et je prouve ; je ne corrige pas l'app. Aucun fichier de l'app, aucune migration, aucun banc existant touché.

## Fait (état du 11.11, ~04:25Z)
- Banc local de lenteur : `scripts/profils-1111/ma-l-banc.mjs` (build de PROD local servi par un vrai serveur http, double Supabase
  = `scripts/r33/boot-bank/pgrest.mjs` sur PGlite avec toutes les migrations, cache HTTP réel, CPU ×4, 360×740, réseau bloqué hors 127.0.0.1).
- Sonde écran par écran : `ma-l-sonde.mjs` (démarrage froid/chaud, connexion, repos, 16 écrans/gestes à froid et à chaud :
  temps jusqu'à l'écran utilisable, requêtes, poids, doublons, GET vides, cascade, ms de base, fichiers brut/gzip, commits React, tâches longues, TBT).
- Sonde serveur : `ma-l-serveur.mjs` (rejeu de chaque requête du MA sur PGlite : temps, index par `enable_seqscan = off`, select *, sans limite, N+1).
- `ma-l-chunks.mjs` (inventaire des morceaux brut/gzip/brotli), `ma-l-seuils.mjs` (le juge : seuils → PR-ma-l-NN, sortie 1 tant que rouge), `ma-l-tableau.mjs`.
- Jeu gonflé local (avenant 2) : `--gonfle` = 86 MA, 2 ans de semaines, listes ×20 — INVENTÉ, taille réelle inconnue.
- Banc vitest `.rouge` : `src/__tests__/profils-1111/ma-l-einzel-lesung-kaskade.rouge.test.js` (PR-ma-l-02).

## Chiffres « avant » (train 30 @2a8b95bc09, VITE_MA_SCHLANK=an, 360×740, CPU ×4, RTT 150 ms, 1,5 Mo/s)
Détail écran par écran : `docs/PROFILS-1111/ma-l.md` ; relevés : `docs/PROFILS-1111/mesures/ma-l-ecrans-train30-petit.json` (5 passages, 16 écrans),
`ma-l-ecrans-train30-gonfle-complet.json` (jeu gonflé 86 MA / 2 ans, INVENTÉ, taille réelle inconnue, 3 passages, 16 écrans, complet).

Les 3 pires lenteurs (médiane, petit monde → gonflé) :
1. démarrage cache vide + session → Plan : 4 618 → 9 463 ms ; 24 → 136 requêtes ; 2 228 Ko gzip de code.
2. démarrage à chaud → Plan : 3 125 → 7 682 ms ; 24 → 136 requêtes ; TBT 678 → 1 710 ms.
3. connexion → Plan : 2 288 → 7 045 ms ; 25 → 139 requêtes ; cascade 9 → 31.
Gonflé, au geste : Team 1 401 / à chaud 745 ms (tâche longue 358 ms), Tank 1 241, Profil 1 183 / 460, Heute 1 006, Plan à chaud 429 ms (= PR-ma-l-02).
Au geste (petit monde, 1re ouverture) : Tank 1 226 ms, Team 1 141, Profil 1 110, Heute 820 (chacun ≈ 410–520 Ko gzip : geteilt-spaet) ; à chaud : Team 465, Plan 415, Profil 410, le reste ≤ 263 ms.
0 requête hors 127.0.0.1.

## Fautes (trouvées 8 · routées 8 · corrigées 0 · prouvées 0 · restantes 8)
| n° | gravité | quoi | destinataire | id bus | état |
|---|---|---|---|---|---|
| PR-ma-l-01 | MAJEUR | 2 228 Ko gzip de code avant le Plan (budget 600) | A.l-perf | 20261111T091418Z-M2_p-ma-l-A_l-perf-8j7h | routée |
| PR-ma-l-02 | MAJEUR | `src/supabase.js:234` : clé partagée lue en 2 allers-retours en série (inclut les GET toujours vides) | A.l-supakv | 20261111T091421Z-M2_p-ma-l-A_l-supakv-3par | routée, banc vitest rouge |
| PR-ma-l-03 | MAJEUR | `faulVorladen.js` : au repos, 14 écrans Dispo/Büro (514 Ko gzip) chez le MA | A.l-perf | 20261111T091423Z-M2_p-ma-l-A_l-perf-mu0i | routée |
| PR-ma-l-04 | MAJEUR | écrans MA (Heute, Team, Tank, Material, Profil) tirent geteilt-spaet entier = **PR-verw-l-03** (fait neuf) | A.l-perf | 20261111T091425Z-M2_p-ma-l-A_l-perf-eu4c (réponse à PR-verw-l-03) | routée |
| PR-ma-l-05 | mineur | `rechte.js:60` : droits de tous les rôles lus à la connexion (121 Ko) | A.l-revue-c | 20261111T091427Z-M2_p-ma-l-A_l-revue-c-ygsz | routée |
| PR-ma-l-06 | mineur | Team : `team_fuer_dich_lesen` deux fois | M1.t-mateam | 20261111T091429Z-M2_p-ma-l-M1_t-mateam-q0e7 | routée |
| PR-ma-l-07 | MAJEUR | démarrage à chaud 3,1 s / 7,7 s, TBT 678 / 1 782 ms | A.l-perf | 20261111T091517Z-M2_p-ma-l-A_l-perf-w2lx | routée |
| (= S-INDEX-07) | — | 1 `plan_woche_lesen` par semaine au démarrage (App.jsx:1646) : fait neuf MA | A.u-app2 | 20261111T091519Z-M2_p-ma-l-A_u-app2-6yag (réponse) | déjà chez A.u-app2 |
Faits neufs envoyés en réponse (pas de fiche neuve) : PR-ma-l-02 réouverture du Plan 429 ms → A.l-supakv, 20261111T093921Z-M2_p-ma-l-A_l-supakv-whej ; PR-ma-l-06 Team 1 401 / 745 ms, tâche longue 358 ms → M1.t-mateam, 20261111T093926Z-M2_p-ma-l-M1_t-mateam-kt3e.
Correspondance avec le juge `ma-l-seuils.mjs` : ses lignes 08 (GET vides) et 10 (réouverture) relèvent de PR-ma-l-02, 09 (tâche longue Team) de PR-ma-l-06, et ses doublons de démarrage (plan:index ×3, dokumente_wahlkoepfe_seit ×4) sont dans PR-ma-l-07. Sur le relevé gonflé complet : 9 rouges sur 10 (03 vert seulement parce que le préchargement part après la fenêtre de 13 s).
Non ouvertes (déjà tenues) : FaulerBildschirm +300 ms = PR-gf-l-02 ; renommage des fichiers à chaque train = PR-off-l-02.
Serveur (index, EXPLAIN) : `scripts/profils-1111/ma-l-serveur.mjs` écrit, NON joué (ordre d'arrêt) — à jouer au prochain train.

## Bancs (liste + codes nus)
- `node --check scripts/profils-1111/*.mjs` → 0
- `npx vitest run src/__tests__/profils-1111/ma-l-einzel-lesung-kaskade.rouge.test.js` → 1 (1 rouge voulu, 2 garde-fous verts)
- `TZ=UTC node scripts/profils-1111/ma-l-sonde.mjs --dist <dist-an> --laeufe 5` (petit monde) → passage coupé au dernier écran par le redémarrage de la session, résumé tiré du journal ; 0 requête étrangère
- `TZ=UTC node scripts/profils-1111/ma-l-sonde.mjs --dist <dist-an> --laeufe 3 --gonfle --json …-gonfle-complet.json` → 0 (16 écrans, 0 requête étrangère, 0 erreur de page)
- `node scripts/profils-1111/ma-l-seuils.mjs --mesures docs/PROFILS-1111/mesures/ma-l-ecrans-train30-gonfle-complet.json` → 1 (9 rouges sur 10)
- `node scripts/profils-1111/ma-l-seuils.mjs --mesures <relevé>` : juge, sortie 1 tant qu'une faute est rouge (le relevé complet de la sonde est requis : les résumés de journal n'ont pas la liste des requêtes)

Train 30 en prod @b8f4157fed fusionné dans la branche (merge 81cbcacef) ; train 30 = candidate, l'« avant » reste valable.

## POINT D'ARRÊT
« avant » fait, en attente du prochain train. Au train n : `git merge` de la tête, `npm`-build `VITE_MA_SCHLANK=an` (URL du double : voir en-tête de ma-l-banc.mjs),
`TZ=UTC node scripts/profils-1111/ma-l-sonde.mjs --dist <dist> --laeufe 3 [--gonfle] --tete <sha> --json docs/PROFILS-1111/mesures/ma-l-ecrans-<train>.json`,
puis `ma-l-seuils.mjs` sur ce relevé, `ma-l-serveur.mjs` (jamais joué encore), vitest PR-ma-l-02 ; « après » dans `docs/PROFILS-1111/ma-l.md`.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:55Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 2 passed (3)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:36Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:40Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:04Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 0, verts : 1, bancs cassés : 0.
- `ma-l-einzel-lesung-kaskade.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
