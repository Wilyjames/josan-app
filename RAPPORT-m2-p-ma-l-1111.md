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

## Premiers chiffres « avant » (train 30 @2a8b95bc09, VITE_MA_SCHLANK=an, petit monde, RTT 150 ms, 1,5 Mo/s, CPU ×4, 5 passages)
| mesure | médiane (ms) | requêtes | code téléchargé |
|---|---:|---:|---|
| démarrage à froid → formulaire de connexion | 1 000 à 2 500 | 0 | 18 fichiers, 4 006 Ko (dont vidéo 1 769 Ko) |
| connexion → Plan utilisable | ≈ 2 320 | 25 (184 Ko brut, 9 GET vides, cascade de 9) | 71 Ko gzip |
| démarrage à chaud (cache HTTP + session) → Plan | ≈ 3 030 | 24 | 0 (4 × 304) ; TBT ≈ 780 ms |
| démarrage cache vide + session → Plan | ≈ 4 650 | 24 | 2 228 Ko gzip / 8 026 Ko brut (20 fichiers) |
| repos (13 s sans geste) | — | 0 | 13 JS, 514 Ko gzip / 1 734 Ko brut préchargés (écrans Dispo) |
| Heute, 1re ouverture / réouverture | ≈ 820 / ≈ 80 | 5 / 1 | 522 Ko gzip (`geteilt-spaet` 377, `jspdf` 122) / 0 |
Le tableau complet (16 écrans) arrive dans `docs/PROFILS-1111/ma-l.md` et `docs/PROFILS-1111/mesures/ma-l-*.json`.

## Fautes (provisoire — aucune encore routée ; vérification des doublons sur le bus avant chaque envoi)
| n° | gravité | quoi | destinataire prévu | état |
|---|---|---|---|---|
| PR-ma-l-01 | MAJEUR | 2 228 Ko gzip de code avant le Plan utilisable (budget posé : 600 Ko) ; `geteilt` 1 083 Ko gzip | A.l-perf | à router |
| PR-ma-l-02 | MAJEUR | lecture d'UNE clé partagée : GET vide puis RPC, en série (`src/supabase.js:230-234`) | A.l-supakv | banc rouge écrit, à router |
| PR-ma-l-03 | MAJEUR | au repos le MA télécharge 13 écrans Dispo/Büro (514 Ko gzip) — `src/lib/faulVorladen.js` | A.l-perf | à router |
| PR-ma-l-04 | MAJEUR | Heute, 1re ouverture : tout `geteilt-spaet` (377 Ko gzip) — `scripts/lib/chunk-plan.mjs` | A.l-perf | à router |
| PR-ma-l-05 | mineur | droits de TOUS les rôles lus au démarrage du MA (2 requêtes, 111 Ko brut) — `src/lib/rechte.js:60` | A.l-revue-c | à router |
| PR-ma-l-06 | mineur | Team : `team_fuer_dich_lesen` deux fois (`useTeamFuerDich.js:49`, `useTeamMaChats.js:72`) | M1.t-mateam | à confirmer par le relevé |
| PR-ma-l-07 | à confirmer | démarrage à chaud ≈ 3,0 s (seuil 3,0 s), TBT ≈ 780 ms | A.l-perf | à confirmer |
| PR-ma-l-08 | mineur | 9 GET `app_state` toujours vides au démarrage du MA (RLS) | A.l-supakv | à router |

## Bancs (codes nus)
- `node --check scripts/profils-1111/*.mjs` → 0
- `ma-l-sonde.mjs` (3 écrans, 1 passage, essai) → 0 ; 0 requête hors 127.0.0.1
- relevé complet petit monde : en cours ; jeu gonflé, serveur, seuils, vitest `.rouge` : à jouer

## POINT D'ARRÊT
Outils écrits et poussés. En cours : relevé « avant » complet du train 30 (petit monde, 5 passages). Suite : même relevé sur le jeu gonflé (3 passages,
avenant 3), `ma-l-serveur.mjs`, `ma-l-seuils.mjs`, vitest `.rouge`, `docs/PROFILS-1111/ma-l.md`, puis routage des fautes (une par message, sans doublon).
Pour reprendre : `TZ=UTC node scripts/profils-1111/ma-l-sonde.mjs --dist <dist> --variante an --laeufe 3 --gonfle --tete <sha> --json docs/PROFILS-1111/mesures/ma-l-ecrans-<train>-gonfle.json`.
