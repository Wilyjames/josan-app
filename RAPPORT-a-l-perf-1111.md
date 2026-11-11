# RAPPORT a/l-perf-1111 — A.l-perf : LENTEUR GLOBALE (bundle, chunks, imports paresseux, requêtes au démarrage, cache)

Branche `a/l-perf-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30 ; au départ, `origin/coord/train-ecrans-5` @ac82d59cc9 ne la contenait pas).
`origin/a/audit2-perf-1011` @b6b2b94e50 EST ancêtre de la candidate (vérifié `git merge-base --is-ancestor`, code 0) : rien n'en est refait.

## 1. Mesures « AVANT » (candidate 2a8b95bc09, aucune correction)

Outil : `scripts/l-perf/demarrage-mesure.mjs` (fichier NEUF ; à rejouer à l'identique « après »).
Sortie complète : `scripts/l-perf/mesures/avant-2a8b95bc09.txt` (tableau des chunks, statiques par cas avec horaires, doubles, couverture V8).
Commande : `BANK_TMP=<scratch> node scripts/l-perf/demarrage-mesure.mjs --neu-bauen --json avant.json --verbose` → code 0.
Local seulement : build servi par un serveur statique 127.0.0.1, Supabase = double PGlite (monde de la boot-bank, données inventées), 0 requête vers l'extérieur.

### Build (`npm run build` → code 0, 13,7 s)
| | avant |
|---|---|
| fichiers sous `assets/` | 133 (122–123 JS, 6 CSS, 5 autres) |
| JS total | ≈ 20,9 Mo brut / ≈ 4,97 Mo gz (gzip 9) |
| CSS total | 215 Ko brut / 35 Ko gz |
| index.html charge d'office | `index` (121 Ko gz) + modulepreload `rolldown-runtime` (1) + `vendor-start` (133) + `/fonts/inter.css` + `/boot-wache.js` = 255 Ko gz |

Les plus gros (Ko brut / Ko gz) : `geteilt` 3413/1082 · `App` 1406/430 · `pdf.worker.min` 1282/381 · `geteilt-spaet` 1300/376 · `stil` 1765/294 · `exceljs.min` 908/248 · `seiten-abdeckung` 1645/243 · `gate-sweep` 3551/231 · `original` 432/178 · `excel` 491/159 · `pdf` 471/141 · `vendor-start` 465/133 · `jspdf` 383/122 · `index` 403/121 (suite : fichier de mesures).

### Démarrage (médiane de 3 ; RTT 150 ms, 1,5 Mo/s, 6 connexions ; 390 = CPU ×4 ; froid, sans SW)
| cas | largeur | masque (ms) | login→utilisable | utilisable (ms) | statiques | JS n | JS Ko gz | req. Supabase | Ko SB | vagues | doubles |
|---|---|---|---|---|---|---|---|---|---|---|---|
| connexion | 1440 | 1108 | – | repos 3585 | 17 | 9 | 2070 | 0 | 0 | 0 | 0 |
| connexion | 390 | 1118 | – | repos 4043 | 18 | 9 | 2070 | 0 | 0 | 0 | 0 |
| Mitarbeiter | 390 | 1133 | NON MESURÉ (1) | NON MESURÉ (1) | (42) | (31) | (4289) | 45 | 74 | 15 | 5 |
| Einsatzleitung | 1440 | 1113 | 2065 | 4140 | 26 | 15 | 2475 | 28 | 81 | 8 | 0 |
| Lohn | 1440 | 1079 | 2020 | 4031 | 27 | 16 | 2500 | 26 | 79 | 9 | 0 |

(1) Défaut de l'OUTIL, pas de l'app : l'écran du Mitarbeiter porte `nav.mx-tabbar`, que le sélecteur « utilisable » ne connaissait pas ; la course a donc attendu jusqu'au délai, et ses chiffres entre parenthèses comptent en plus le préchargement au repos (faulVorladen, à ~11 s). Sélecteur corrigé dans le script (dernier commit) ; LA LIGNE MITARBEITER EST À REJOUER « avant » sur 2a8b95bc09 avant toute correction.

### Constats (mesurés, pas encore corrigés)
- **C1 — `geteilt-spaet` (376 Ko gz) part AVANT « utilisable » pour Einsatzleitung et Lohn**, avec `vendor` (20 Ko gz), tiré à ~3,3 s par `ZentraleBand` / `DispoTeamLeiste` (écrans faul que App monte sans geste) ; 11 % seulement en est exécuté. `scripts/lib/chunk-plan.mjs` (HUELLE_DAZU) ne nomme que `planFolger.js`. Piste : mettre l'enveloppe statique de ces deux modules dans la « Hülle » (donc dans `geteilt`), banc de structure « aucun module monté sans geste ne dépend de geteilt-spaet ». Gain attendu : ~400 Ko gz et une vague de moins pour les profils de la Disposition. À MESURER (taille de `geteilt` après).
- **C2 — couverture à « utilisable » : 36–41 % du JS chargé est exécuté** ; `geteilt` 15–18 % de 3402 Ko, `App` 12–17 % de 1398 Ko, `vendor-start` 23–32 %, `index` 49–59 %. Le plus gros levier est là (imports statiques d'App.jsx vers les couches de données des modules) ; la plupart des remplacements seront dans App.jsx → à écrire en RENDU « FAUTE perf … » pour A.u-app2. Pas encore attribué par module (prévu : build avec sourcemap + couverture par module).
- **C3 — l'écran de connexion télécharge 2070 Ko gz de JS** (App + geteilt + stil préchargés pendant la saisie : voulu, AuthGate) ; le masque est à ~1,1 s alors que `index` + `vendor-start` sont arrivés à ~0,56 s : ~0,5 s entre les deux, cause non cherchée.
- **C4 — `index.html` servi deux fois** au démarrage (une URL sans fichier retombe sur la coquille, à ~650 ms) et `favicon.png` deux fois ; URL d'origine non relevée.
- **C5 — connexion à 390 : `rail-bg.mp4` (1768 Ko) part après le préchargement** ; pas à 1440. Fichier d'AuthGate (pas à moi) : à router si confirmé.
- **C6 — doubles Supabase, Mitarbeiter** : lecture `chat:konv:*` ×3 et ×2, `rpc/dokumente_ketten_lesen` ×2 (mêmes racines), `plan:index` ×2. Appelants non identifiés ; hors de mes fichiers → RENDU « FAUTE » à leurs propriétaires une fois localisés.
- **C7 — outil** : sans SW et en `no-store`, le préchargement au repos (faulVorladen) re-télécharge `index`, `vendor-start`, `stil`, `geteilt` : artefact du banc (en prod le SW/cache HTTP répond) ; à neutraliser dans le script ou à mesurer avec SW.

## 2. Fait
- Script de mesure NEUF `scripts/l-perf/demarrage-mesure.mjs` + mesures « avant » (ci-dessus).
- Aucune correction d'app. Aucun fichier existant modifié.

## 3. Défauts trouvés / corrigés
Trouvés : C1 à C7 ci-dessus. Corrigés : aucun.

## 4. Migrations
Aucune.

## 5. Bancs (codes nus)
- `npm run build` : 0
- `node scripts/l-perf/demarrage-mesure.mjs --neu-bauen --json … --verbose` : 0 (ligne Mitarbeiter invalide, voir (1))
- Aucun banc vitest écrit ni joué (aucune correction). Bancs de mes fichiers et fumée hors ligne : PAS joués.

## 6. Messages du bus
- `20261111T034845Z-A_l-horsligne-A_l-perf-x6a9` (FAUTE P070-05 = P100-06, texte de FaulerBildschirm.jsx:115-126) : NON traité, NON acquitté. FaulerBildschirm.jsx n'est pas à moi (M1.c-components) ; la partie `chunkFehlerArt` dans `src/lib/chunkFehler.js` (mon fichier) reste à faire/trancher.

## POINT D'ARRÊT (relève demandée par A.chef-lib, 11.11 ~08:32Z)
Reprendre ici, dans l'ordre :
1. Rejouer la ligne Mitarbeiter « avant » : `node scripts/l-perf/demarrage-mesure.mjs --profils mitarbeiter:390 --json …` sur 2a8b95bc09 (le sélecteur est corrigé, non rejoué).
2. C1 : HUELLE_DAZU (`scripts/lib/chunk-plan.mjs`, vérifier son propriétaire dans AGENTS §4) + banc de structure rouge/vert + mesure après.
3. C2 : attribution par module (sourcemap) → remplacements App.jsx en RENDU « FAUTE perf » à A.u-app2 ; ce qui est dans main.jsx est à moi.
4. C4, C6 : localiser, router. Message x6a9 du bus : acquitter « routée à M1.c-components », traiter la part chunkFehler.js.
5. Bancs obligatoires avant tout RENDU (liste du poste) : aucun n'est encore joué.
