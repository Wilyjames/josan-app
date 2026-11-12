# PROFILS-1111 · off-l — hors ligne + PWA, tous profils, axe L (lenteur mesurée)

Fenêtre M2.p-off-l · branche `m2/p-off-l-1111` · base : candidate du train 30 `2a8b95bc09` (prod encore au train 29 au moment des mesures).
Tout est joué EN LOCAL : build de prod réel (`vite build` + empreinte du SW), serveur local aux en-têtes de la prod (`public/_headers` : /assets et /fonts « immutable », le reste revalidé par ETag), double Supabase PGlite servi par un vrai serveur HTTP + WebSocket sur 127.0.0.1, Chromium Playwright, tout autre nom introuvable (0 requête vers l'extérieur sur toutes les passes). Monde de banc `scripts/r33/boot-bank/welt.mjs` (134 clés, 8,3 Mo, données inventées) : **taille réelle inconnue**.
Machine : Intel Xeon 2,30 GHz, 4 cœurs, 15 Go, Node 22, Linux 6.18. Téléphone = CPU ralenti ×4 (CDP `Emulation.setCPUThrottlingRate`), 390×844, tactile.

## Deux pièges du banc, écartés (à garder pour les autres fenêtres)
- `page.route` / `context.route` de Playwright **coupe le cache HTTP** du navigateur : tout « second démarrage » mesuré ainsi retélécharge tout (mesuré : 23 fichiers / 8,2 Mo au lieu de 7 fichiers / 7 Ko). D'où le double Supabase en vrai serveur local, sans interception.
- Une session CDP ouverte **après** `context.setOffline(true)` remet `navigator.onLine` à vrai dans la page : le « hors ligne » devient un « réseau mort ». La sonde force `Network.emulateNetworkConditions{offline:true}` sur sa propre session.

## Commandes exactes (pour la colonne « après »)
```
export TZ=UTC BANK_TMP=<dossier>
node scripts/profils-1111/off-l-bauen.mjs $BANK_TMP/off-l-dist-A
node scripts/profils-1111/off-l-demarrage.mjs --rolle mitarbeiter --cpu 4 --laeufe 5 --aus docs/PROFILS-1111/mesures/off-l-demarrage-mitarbeiter-cpu4-<train>.json
node scripts/profils-1111/off-l-demarrage.mjs --rolle mitarbeiter --cpu 1 --laeufe 3 --aus …-cpu1-<train>.json
node scripts/profils-1111/off-l-onglets.mjs --rolle mitarbeiter --cpu 4 --aus …
node scripts/profils-1111/off-l-maj.mjs --b-bauen --navigateur --laeufe 3 --aus …          # PR-off-l-02, code 1 = rouge
node scripts/profils-1111/off-l-03-reseau-mort.rouge.mjs                                   # PR-off-l-03, code 1 = rouge
npx vitest run src/__tests__/profils-1111/                                                 # PR-off-l-01, PR-off-l-04
node scripts/profils-1111/off-l-tableau.mjs docs/PROFILS-1111/mesures                     # les tableaux ci-dessous
```
(Les relevés de démarrage ont été pris avant la consigne `TZ=UTC` ; le décalage d'un jour des semaines du monde, P013-F6, ne change ni les temps ni les comptes de requêtes.)

## Écran par écran — Mitarbeiter (téléphone) et Einsatzleitung (bureau)

### Démarrage (froid en ligne / service worker / second démarrage / hors ligne / réseau mort / bascule)
Einsatzleitung 1440 px CPU×4 : 3 passes ; Mitarbeiter CPU×1 : 3 passes ; Mitarbeiter CPU×4 : 5 passes. Médiane [min–max].

| mesure (médiane [min–max], 3 passes) | einsatzleiter 1440px CPU×4 | mitarbeiter 390px CPU×1 | mitarbeiter 390px CPU×4 |
|---|---|---|---|
| **froid en ligne** — barre de navigation (ms) | 2469 [2375–2704] | 767 [743–800] | 1639 [1524–1671] |
| froid — réseau calme (ms) | 5402 [5276–5502] | 861 [843–902] | 1991 [1870–2035] |
| froid — première peinture (ms) | 500 [480–532] | 124 [120–132] | 364 [308–404] |
| froid — requêtes au site | 36 [36–36] | 32 [32–32] | 32 [32–32] |
| froid — Ko du site, bruts | 9274.1 [9274.1–9274.1] | 8198.7 [8198.7–8198.7] | 8198.7 [8198.7–8198.7] |
| froid — Ko du site, brotli q5 | 2430.4 [2430.4–2430.4] | 2137 [2137–2137] | 2137 [2137–2137] |
| froid — requêtes Supabase | 30 [30–30] | 25 [25–25] | 25 [25–25] |
| froid — Ko reçus de Supabase | 8399.4 [8399.4–8399.4] | 183.7 [183.7–183.7] | 183 [183–183] |
| froid — localStorage : lectures / Ko | 704 [704–704] / 965.8 [965.8–965.8] | 597 [597–597] / 145 [145–145] | 588 [588–588] / 143.9 [143.9–143.9] |
| froid — localStorage : écritures / Ko | 106 [106–106] / 48.2 [48.2–48.2] | 103 [103–103] / 48 [48–48] | 101 [101–101] / 48 [48–48] |
| froid — localStorage : ms bloquantes | 40 [39–54] | 3 [3–4] | 14 [10–16] |
| froid — tâches longues, somme (ms) | 3104 [2980–3282] | 0 [0–58] | 711 [685–774] |
| froid — commits React / composants rendus | 21 [21–21] / 1875 [1764–1875] | 17 [17–17] / 508 [508–508] | 16 [16–17] / 352 [344–353] |
| **SW** — register → activated (ms) | 145 [129–174] | 123 [98–143] | 59 [47–114] |
| SW — cache après 1re visite + vorrat : fichiers / Ko | 45 [45–45] / 8577.7 [8577.7–8577.7] | 40 [40–42] / 8560.2 [8560.2–8566.4] | 44 [42–44] / 9996.3 [8566.4–9996.3] |
| SW — 1re visite entière : requêtes / Ko bruts / Ko brotli | 59 [59–59] / 10109.7 [10109.7–10109.7] / 2652.5 [2652.5–2652.5] | 56 [56–56] / 10098.4 [10098.4–10098.4] / 2648.3 [2648.3–2648.3] | 56 [56–56] / 10098.4 [10098.4–10098.4] / 2648.3 [2648.3–2648.3] |
| SW — fichiers du build hors cache : n / Ko | 97 [97–97] / 14110.8 [14110.8–14110.8] | 102 [100–102] / 14128.3 [14122.1–14128.3] | 98 [98–100] / 12692.2 [12692.2–14122.1] |
| hors ligne juste après la 1re visite — fichiers refusés (504) | 1 [1–1] | 1 [1–1] | 1 [1–1] |
| **second démarrage** — barre de navigation (ms) | 2582 [2487–2742] | 791 [720–800] | 1484 [1439–1526] |
| second — réseau calme (ms) | 4156 [4131–4322] | 907 [833–923] | 1810 [1803–1949] |
| second — requêtes au site / Ko | 7 [7–7] / 7.3 [7.3–7.3] | 7 [7–7] / 7.3 [7.3–7.3] | 7 [7–7] / 7.3 [7.3–7.3] |
| second — requêtes Supabase / Ko | 28 [28–28] / 376 [376–376] | 25 [25–25] / 183.7 [183.7–183.7] | 25 [25–25] / 183 [183–183] |
| second — localStorage : lectures / écritures / ms | 689 [689–689] / 105 [105–105] / 55 [49–71] | 597 [597–597] / 103 [103–103] / 4 [4–4] | 588 [588–588] / 101 [101–101] / 13 [10–14] |
| second — tâches longues (ms) | 1774 [1763–2049] | 0 [0–110] | 687 [662–796] |
| **réseau mort, onLine vrai** — écran utilisable | jamais (3/3 bloqué) | jamais (3/3 bloqué) | jamais (5/5 bloqué) |
| réseau mort — écran « Keine Verbindung zum Server » à (ms) | 7910 [7902–7958] | 7303 [7302–7309] | 7626 [7550–7694] |
| **froid hors ligne** — écran utilisable | jamais | jamais | jamais |
| hors ligne — déconnecté (passes) à (ms) | 3/3 10329 [10145–10358] | 3/3 9762 [9730–9770] | 0/5 — |
| hors ligne — tentatives Supabase en 20 s | 34 [34–34] | 22 [22–22] | 22 [22–22] |
| **bascule** → hors ligne : commits / composants | 7 [7–7] / 652 [652–652] | 3 [3–3] / 119 [119–119] | 3 [3–3] / 86 [86–86] |
| bascule → en ligne : commits / composants / requêtes | 7 [7–7] / 652 [652–652] / 0 [0–0] | 3 [3–3] / 113 [113–113] / 0 [0–0] | 3 [3–3] / 80 [80–80] / 0 [0–0] |

Lecture :
- **Froid en ligne** (téléphone) : barre de navigation à 1,6 s, 32 fichiers / 8,2 Mo bruts (2,1 Mo brotli), 25 requêtes Supabase (183 Ko), 711 ms de tâches longues. Au démarrage, 588 lectures et 101 écritures de localStorage (144 Ko lus, 48 Ko écrits), dont **321 lectures de `ausstand:*`** (la file vide relue : voir PR-off-l-01) ; 14 ms bloquantes au total, pas une cause de lenteur à elle seule.
- **Service worker** : activé en 59 ms ; après la 1re visite + le vorrat du MA, 44 fichiers / 10 Mo en cache. **98 fichiers du build (12,7 Mo) jamais en cache** : voulu pour les écrans hors MA (décision du parcours 070 : borne SW 140, build à 133). Rien n'est précaché pour rien dans le vorrat du MA. Ce qui manque : `/boot-wache.js` (PR-off-l-04).
- **Second démarrage** : 7 requêtes au site, 7 Ko (le cache marche) ; les **25 requêtes Supabase / 183 Ko se refont toutes** à chaque démarrage, même 2 s après le précédent : pas de lecture conditionnelle (version) au démarrage. Noté, pas une fiche (= domaine de M2.s-index / A.l-perf, requêtes au démarrage).
- **Froid hors ligne** (mode avion, onLine faux) : jamais d'écran utilisable ; CPU×1 : déconnecté 3/3 à 9,8 s = **P010-1 = P020-F4 = P060-F1 = P100-07** (connue, wagon `a/l-horsligne-1111` pas encore fondu). CPU×4 : « wird geladen » jusqu'à la fin des 20 s. 22 tentatives Supabase en 20 s alors que le réseau est annoncé absent.
- **Réseau mort, onLine vrai** : jamais d'écran utilisable, « Keine Verbindung zum Server » à 7,3–7,7 s, 8/8 passes : **PR-off-l-03**.
- **Einsatzleitung (bureau, CPU×4)** : barre à 2,5 s mais réseau calme seulement à 5,4 s ; hors ligne : déconnectée 3/3 à ~10,3 s = P010-1 = P020-F4 (connue).
- **Bascule en ligne ↔ hors ligne**, app ouverte au repos : 3 commits React par sens (86–119 composants), 1 mutation du DOM, 0 requête au retour : sobre, rien à signaler.

### Les onglets du Mitarbeiter (1re ouverture en ligne, puis rouverts hors ligne), CPU×4
| écran | en ligne, 1re ouverture (ms · fichiers · Ko · req. Supabase) | hors ligne (ms · 504 · tentatives) | l'écran dit |
|---|---|---|---|
| Heute | 465 · 2 · 383 · 5 | 0 · 0 · 0 | — |
| Plan 1 | 117 · 1 · 0 · 3 | 118 · 0 · 5 | — |
| Stunden | 95 · 1 · 0 · 2 | 40 · 0 · 3 | — |
| Team 1 | 516 · 1 · 0 · 9 | 192 · 0 · 6 | — |
| Tank | 203 · 3 · 32 · 10 | 22 · 0 · 3 | — |
| Material | 315 · 2 · 29 · 0 | 24 · 0 · 2 | — |
écrit : /tmp/claude-0/-home-user-josan-app/4c276dc3-6288-5723-b77e-90403ba30735/scratchpad/m/off-l-onglets-mitarbeiter-cpu4.json

Tous les onglets du MA, une fois ouverts, se rouvrent hors ligne sans fichier refusé (vorrat du MA complet). Hors ligne, chaque onglet retente encore 2 à 6 requêtes Supabase alors que `navigator.onLine` est faux (sans effet visible : elles échouent tout de suite).
À faire au passage 2 : les profils Dispo (la sonde ne reconnaît pas encore leur navigation de bureau, voir POINT D'ARRÊT).

### Mise à jour de version quand UN écran change — PR-off-l-02
Build B = build A + un espace dans une chaîne de `src/modules/ma/MeineUnterschriften.jsx` (vrai changement : 503 o dans un chunk de 3 Ko).
- **103 fichiers sur 133 changent de nom** → 10,4 Mo bruts (2,9 Mo brotli) à retélécharger. Dans 100 d'entre eux, seuls 8 à 230 caractères changent : les NOMS des chunks qu'ils importent.
- Navigateur (3 passes, Mitarbeiter, cache chaud) : la page passe sur la nouvelle version en 1,44 s ; **50 requêtes, 7,4 Mo bruts (2,0 Mo brotli)** retéléchargés, dont 29 fichiers /assets ; les 29 anciens (7,4 Mo) restent au cache jusqu'à la borne (voulu, `sw.js:33-36`).
- Les plus gros renommés : `geteilt` 3,4 Mo (728 caractères changés), `App` 1,4 Mo, `geteilt-spaet` 1,3 Mo, `excel` 491 Ko (16 car.), `original` 432 Ko (24 car.), `index` 403 Ko (215 car.).
- Cause : chaque chunk importe le bundle d'entrée par son nom haché (`import … from "./index-<empreinte>.js"`, et `./geteilt-<empreinte>.js`) ; or l'entrée porte la liste des écrans paresseux par nom haché (`App.jsx:700` `faul(() => import(…MeineUnterschriften.jsx))` et la carte de `faulVorladen`). Un nom de feuille change → l'entrée change → tout ce qui l'importe change → et ainsi de suite.

### Rejeu de la file hors ligne — PR-off-l-01
Navigateur : profil chefin, app ouverte, N entrées déposées dans `ausstand:schreiben` (forme exacte de `storage.js#ausstandMerken`, clés `chat:konv:` que la chefin a le droit d'écrire — des clés `state:` inventées sont refusées par la RLS, 403), puis l'événement `online`. Toutes les entrées arrivent en base.

**Rejeu de la file** (chefin, CPU×1, 3 passes, 200 o par entrée)

| mesure | 10 entrées | 100 entrées | 500 entrées |
|---|---|---|---|
| durée jusqu'à la file vide (ms) | 209 [207–314] | 1820 [1780–1889] | 9879 [9155–10073] |
| ms par entrée | 21 [21–31] | 18 [18–19] | 20 [18–20] |
| requêtes Supabase | 21 [21–21] | 201 [201–201] | 1001 [1001–1001] |
| requêtes par entrée | 2 [2–2] | 2 [2–2] | 2 [2–2] |
| taille de la file (Ko) | 3.4 [3.4–3.4] | 33.8 [33.8–33.8] | 169.7 [169.7–169.7] |
| réécritures de la file entière | 10 [10–10] | 100 [100–100] | 500 [500–500] |
| Ko écrits dans la file (× sa taille) | 15.1 [15.1–15.1] (×5 [5–5]) | 1672.6 [1672.6–1672.6] (×50 [50–50]) | 42386.2 [42386.2–42386.2] (×250 [250–250]) |
| relectures de la file entière | 52 [52–53] | 340 [339–341] | 1644 [1630–1646] |
| Ko relus (× sa taille) | 97.5 [97.5–98.2] (×29 [29–29]) | 5918.9 [5872.6–5942.3] (×175 [174–176]) | 140295.3 [139324.4–140665.8] (×827 [821–829]) |
| localStorage, ms bloquantes | 1 [1–1] | 9 [8–10] | 93 [93–98] |
| tâches longues : somme / la plus longue (ms) | 0 [0–0] / 0 [0–0] | 0 [0–0] / 0 [0–0] | 0 [0–0] / 0 [0–0] |
| commits React | 5 [5–5] | 6 [6–7] | 17 [14–17] |
| arrivées au serveur | 10 [10–10] | 100 [100–100] | 500 [500–500] |

**Rejeu de la file** (chefin, CPU×4, 3 passes, 200 o par entrée)

| mesure | 10 entrées | 100 entrées |
|---|---|---|
| durée jusqu'à la file vide (ms) | 445 [441–446] | 3412 [3346–3641] |
| ms par entrée | 45 [44–45] | 34 [34–36] |
| requêtes Supabase | 21 [21–21] | 201 [201–201] |
| requêtes par entrée | 2 [2–2] | 2 [2–2] |
| taille de la file (Ko) | 3.4 [3.4–3.4] | 33.8 [33.8–33.8] |
| réécritures de la file entière | 10 [10–10] | 100 [100–100] |
| Ko écrits dans la file (× sa taille) | 15.1 [15.1–15.1] (×5 [5–5]) | 1672.6 [1672.6–1672.6] (×50 [50–50]) |
| relectures de la file entière | 49 [49–51] | 358 [355–360] |
| Ko relus (× sa taille) | 100.8 [100.2–104.5] (×30 [30–31]) | 6132.8 [6108.2–6174.7] (×182 [181–183]) |
| localStorage, ms bloquantes | 4 [4–5] | 43 [38–45] |
| tâches longues : somme / la plus longue (ms) | 69 [66–74] / 69 [66–74] | 72 [71–73] / 72 [71–73] |
| commits React | 3 [3–4] | 8 [7–8] |
| arrivées au serveur | 10 [10–10] | 100 [100–100] |

Lecture : le rejeu est **séquentiel**, **2 requêtes par entrée** (GET de la version, puis POST), ~20 ms par entrée sur un réseau local à 0 ms : sur un téléphone en 4G (~100 ms d'aller-retour), 500 entrées ≈ 500 × 2 × 100 ms ≈ **100 s**, estimation, pas mesuré. Et en plus, le disque : la file entière est réécrite après CHAQUE entrée (×250 sa taille à 500 entrées : **41 Mo écrits**) et relue 1 644 fois (**137 Mo relus**, ×827) : 93 ms bloquantes au total en CPU×1. Banc vitest (60 entrées) : ×29,5 / ×92,6.

## Fautes de cette fenêtre
| n° | gravité | écran / geste | chiffre (avant, train 30) | cause | propriétaire | banc .rouge |
|---|---|---|---|---|---|---|
| PR-off-l-01 | MAJEUR | retour du réseau, file de N entrées | ×29,5 écrit / ×92,6 relu pour 60 entrées ; 321 lectures de la file à chaque démarrage | `src/lib/storage.js:934-936`, `:955`, `:1335-1336`, `:3065-3066` | A.l-storage | `src/__tests__/profils-1111/off-l-01-file-quadratique.rouge.test.js` (3 rouges, 1 témoin) |
| PR-off-l-02 | MAJEUR | toute mise à jour de version | 1 écran de 3 Ko → 103/133 fichiers renommés, 7,4 Mo / 50 requêtes retéléchargés | entrée importée par nom haché + liste des écrans paresseux dans l'entrée (`vite.config.js:32-40`, `scripts/lib/chunk-plan.mjs`, `App.jsx:700`) | A.l-perf | `scripts/profils-1111/off-l-maj.mjs` (code 1 si > 3 renommés) |
| PR-off-l-03 | MAJEUR | Wi-Fi sans Internet, réouverture | jamais d'écran ; bloquant à 7,3–7,7 s, 8/8 | `src/AuthGate.jsx:616-623`, `:648-653` (n'essaie pas `profilErinnert`) | A | `scripts/profils-1111/off-l-03-reseau-mort.rouge.mjs` |
| PR-off-l-04 | mineur | hors ligne après la 1re visite | 1 fichier en 504 : `/boot-wache.js` | `public/sw.js:88` (KERN) | A.l-perf | `src/__tests__/profils-1111/off-l-04-coquille-boot-wache.rouge.test.js` |

Connues, citées sans fiche : P010-1 = P020-F4 = P060-F1 = P100-07 (froid hors ligne déconnecté) ; P100-06 = P070-01 (`hartNeuLaden.js:26-38`) ; voisin non mesuré : `public/boot-wache.js:13-27`, son « Neu laden » vide les caches sans le garde `onLine` que hartNeuLaden a reçu.
