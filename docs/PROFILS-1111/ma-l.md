# PROFILS-1111 · Mitarbeiter · axe L (lenteur mesurée) — M2.p-ma-l

Candidate du train 30 `2a8b95bc09`, build de PROD local (`VITE_MA_SCHLANK=an`, comme la prod), téléphone 360×740, CPU ×4,
réseau modèle 4G (RTT 150 ms, 1,5 Mo/s partagés, 6 connexions), réseau bloqué hors 127.0.0.1 (0 requête étrangère), `TZ=UTC`.
Sonde rejouable telle quelle : `scripts/profils-1111/ma-l-sonde.mjs` (définitions dans son en-tête), juge : `ma-l-seuils.mjs`.

**Définitions.** « utilisable » = marqueur de l'écran présent, plus de texte de chargement, aucune requête en cours, DOM immobile
700 ms ; le temps donné est celui de la dernière mutation après le geste. « froid » = 1re ouverture (cache HTTP vide, session présente) ;
« chaud » = 2e ouverture, même session. « GET vides » = lectures de ligne `app_state` revenues `[]` (clé partagée cachée par la RLS).
« cascade » = plus longue chaîne de requêtes l'une après l'autre.

## 1. Petit monde du boot-bank (5 passages, médiane / pire)

| écran | cas | utilisable ms (méd / pire) | requêtes | Ko brut | doublons | GET vides | cascade | ms base | fichiers | Ko gzip / brut | commits React | tâches > 50 ms (n · max ms) | TBT ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| demarrage | froid | 1005 / 2571 | 0 | 0 | 0 | 0 | 0 | 0 | 18 | 4006 / 9569 | 3 | 2 · 208 / 235 | 290 / 349 |
| demarrage | chaud | 3125 / 3175 | 24 | 183.6 | 0 | 9 | 8 | 236 | 1 | 4 / 7 | 15 / 16 | 5 · 269 / 306 | 678 / 822 |
| connexion | froid | 2288 / 2296 | 25 | 184.2 | 0 | 9 | 9 | 288 | 4 | 71 / 306 | 15 / 17 | 3 · 285 / 295 | 392 / 489 |
| repos | froid | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 514 / 1734 | 6 | 1 · 71 / 73 | 21 / 23 |
| demarrage-session | froid | 4618 / 4888 | 24 | 184 | 0 | 9 | 9 | 249 | 20 | 2228 / 8026 | 16 / 18 | 5 · 269 / 351 | 739 / 881 |
| heute | froid | 820 / 835 | 5 | 0.1 | 0 | 2 | 3 | 14 | 4 | 522 / 1747 | 14 | 0 · 0 / 146 | 0 / 96 |
| heute | chaud | 84 / 114 | 1 | 0 | 0 | 0 | 1 | 3 | 0 | 0 / 0 | 4 / 6 | 1 · 85 / 116 | 35 / 66 |
| plan | froid | 432 / 461 | 2 | 0 | 0 | 1 | 2 | 6 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| plan | chaud | 415 / 423 | 2 | 0 | 0 | 1 | 2 | 5 | 0 | 0 / 0 | 6 | 0 · 0 | 0 |
| plan-woche | froid | 246 / 253 | 1 | 0.1 | 0 | 0 | 1 | 4 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| plan-woche | chaud | 22 / 32 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 1 | 0 · 0 | 0 |
| stunden | froid | 74 / 84 | 2 | 0.3 | 0 | 1 | 1 | 15 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| stunden | chaud | 32 / 38 | 2 | 0.3 | 0 | 1 | 1 | 15 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| urlaub | froid | 48 / 51 | 2 | 0 | 0 | 1 | 2 | 5 | 0 | 0 / 0 | 1 | 0 · 0 / 50 | 0 |
| urlaub | chaud | 29 / 40 | 2 | 0 | 0 | 1 | 2 | 6 | 0 | 0 / 0 | 1 | 0 · 0 | 0 |
| team | froid | 1141 / 1221 | 8 | 0.5 | 1 | 1 | 2 | 21 | 5 | 429 / 1466 | 11 / 12 | 2 · 90 / 95 | 48 / 71 |
| team | chaud | 465 / 491 | 5 | 0.2 | 1 | 1 | 2 | 12 | 0 | 0 / 0 | 4 | 0 · 0 / 69 | 0 / 19 |
| chat | froid | 35 / 102 | 0 / 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 1 / 3 | 0 · 0 | 0 |
| chat | chaud | 14 / 22 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 3 | 0 · 0 | 0 |
| einreichen | froid | 17 / 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 1 | 0 · 0 | 0 |
| einreichen | chaud | 11 / 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 3 | 0 · 0 | 0 |
| antraege | froid | 217 / 224 | 1 | 0 | 0 | 0 | 1 | 2 | 0 | 0 / 0 | 2 | 0 · 0 | 0 |
| antraege | chaud | 205 / 209 | 1 | 0 | 0 | 0 | 1 | 2 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| tank | froid | 1226 | 10 | 1.7 | 0 | 5 | 5 | 31 | 5 | 409 / 1396 | 9 / 10 | 0 · 0 | 0 |
| tank | chaud | 25 / 35 | 2 | 0 | 0 | 1 | 2 | 5 | 0 | 0 / 0 | 2 | 0 · 0 | 0 |
| material | froid | 565 / 574 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 407 / 1393 | 4 / 5 | 0 · 0 | 0 |
| material | chaud | 23 / 24 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 3 | 0 · 0 | 0 |
| glocke | froid | 17 / 22 | 3 | 0 | 0 | 1 | 2 | 7 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| glocke | chaud | 7 / 9 | 2 | 0 | 0 | 1 | 1 | 4 | 0 | 0 / 0 | 3 | 0 · 0 | 0 |
| menu | froid | 72 / 80 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| menu | chaud | 48 / 52 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |
| profil | froid | 1110 / 1176 | 5 | 0.1 | 0 | 1 | 1 | 11 | 5 | 418 / 1420 | 7 / 8 | 0 · 0 / 57 | 0 / 7 |
| profil | chaud | 410 / 415 | 5 | 0.1 | 0 | 1 | 1 | 11 | 0 | 0 / 0 | 6 / 7 | 1 · 104 / 125 | 54 / 75 |
| suche | froid | 80 / 109 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 1 | 0 · 0 / 82 | 0 / 32 |
| suche | chaud | 57 / 71 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 1 | 1 · 58 / 71 | 8 / 21 |
| suche-tippen | froid | 369 / 373 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 6 | 0 · 0 / 53 | 0 / 3 |
| suche-tippen | chaud | 263 / 298 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 | 4 | 0 · 0 | 0 |

Requêtes hors 127.0.0.1 : undefined · appels que le double ne sait pas : 0 · erreurs de page : 0

## 2. Jeu GONFLÉ local — 86 MA, 2 ans (+104 semaines), listes ×20 — INVENTÉ, **taille réelle inconnue** (3 passages)
Passage arrêté sur ordre du chef après Heute (économie) ; relevé : `mesures/ma-l-ecrans-train30-gonfle.json`.

| écran | cas | utilisable ms (méd / pire) | requêtes | doublons | cascade | Ko gzip code | TBT ms | tâche max ms |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| démarrage → connexion | froid | 2 584 / 3 940 | 0 | 0 | 0 | 4 006 | 756 | 351 |
| connexion → Plan | froid | 7 153 / 7 338 | 137 | 5 | 31 | 584 | 1 476 | 410 |
| démarrage à chaud → Plan | chaud | 7 725 / 8 003 | 136 | 5 | 31 | 4 | 1 782 | 411 |
| démarrage cache vide + session → Plan | froid | 9 435 / 10 321 | 136 | 5 | 31 | 2 228 | 1 601 | 314 |
| Heute | froid | 954 / 1 263 | 5 | 0 | 3 | 522 | 0 | 0 |
| Heute | chaud | 323 / 330 | 1 | 0 | 1 | 0 | 275 | 325 |

Cause principale du gonflé : 1 RPC `plan_woche_lesen` par semaine de l'index au démarrage (= S-INDEX-07, App.jsx:1646) ;
doublons : 4× `GET app_state plan:index&version=neq.*`, 4× `rpc/dokumente_wahlkoepfe_seit`.

## 3. Les 3 pires lenteurs
1. Démarrage cache vide + session → Plan : 4 618 ms (petit) / 9 435 ms (gonflé) ; 24 → 136 requêtes ; 2 228 Ko gzip de code.
2. Démarrage à chaud → Plan : 3 125 ms (petit) / 7 725 ms (gonflé) ; 24 → 136 requêtes ; TBT 678 → 1 782 ms.
3. Connexion → Plan : 2 288 ms (petit) / 7 153 ms (gonflé) ; 25 → 137 requêtes, cascade 9 → 31.
Écrans au geste (petit monde, 1re ouverture) au-dessus de 1 s : Tank 1 226 ms (409 Ko gzip), Team 1 141 ms (429 Ko), Profil 1 110 ms (418 Ko) —
chacun tire `geteilt-spaet` (377 Ko gzip). À chaud, tout écran ≤ 465 ms (Team 465, Plan 415, Profil 410 : au-dessus du seuil 300 ms).

## 4. Fautes : voir RAPPORT-m2-p-ma-l-1111.md (n°, destinataire, id bus, état).
