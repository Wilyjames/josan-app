# `perf:brotli_1221` — les /assets/ en brotli de qualité 11, préparé au build (clé de BUILD + clé du Worker)

**25.12.2026 : éteinte au build.** Les fichiers sortent directement du service de fichiers de Cloudflare, le Worker ne tourne plus que pour un fichier absent : personne ne servait plus les `.br`. La construction gagne environ deux minutes.

C2-VITESSE P10, 22.12.2026. Ordre du Chef (via COORD2) : « la Lage en moins de 3 s au téléphone ». Deux interrupteurs :

| | rôle | où |
|---|---|---|
| `VITE_PERF_BROTLI_1221` | **build** : écrit `<fichier>.br` (brotli qualité 11) à côté de chaque fichier texte de `dist/assets/` | environnement du build, sinon `build-schalter.json` ; lu par `scripts/pose/brotli-vorab-1221.mjs` (fin de `npm run build`) |
| `ASSETS_BROTLI_1221` | **Worker** : sert ce `.br` à la place de la compression de Cloudflare | `vars` de `wrangler.jsonc` / `wrangler.staging.jsonc` ; lu par `workers/assets-tor.js` |

Aucune lecture d'`app_config`, aucune migration, aucune donnée, aucun droit, aucun code de l'app.

## Le défaut (performance seulement, mesuré)
Cloudflare compresse nos `/assets/` lui-même, en brotli de niveau 4. Mesure COORD2 en prod (22.12) : `vendor-Dbd1nKM8.js`
sort à 358 252 octets (gzip 356 448). En qualité 11 : 310 072 octets (−13 %). Sur le démarrage entier (banc
`scripts/c2-vitesse/app.mjs --br <q>`, monde de banc, compte Chefin, build P4 AN, téléphone simulé CPU ×4, 9 Mbit/s,
RTT 60 ms, cache vide, médiane de 3, du clic « connexion » à la Lage) :

| | gzip-6 | brotli-4 (≈ prod) | **brotli-11** |
|---|---|---|---|
| octets sur le fil (session jusqu'au calme) | 6,83 Mo | 6,50 Mo | **5,29 Mo** |
| Lage froide 390 | 4,91 s | 4,74 s | **4,26 s** |
| Lage froide 1280 | 4,38 s | 4,34 s | **3,45 s** |
| Lage réseau rapide 390 / 1280 | 2,32 / 2,99 s | 2,32 / 2,57 s | 2,61 / 2,79 s (aucune différence : bruit) |

Le gain ne vient qu'à froid (réseau lent) ; avec cache, rien ne change (le navigateur a déjà les fichiers).

## Ce que font les interrupteurs
| | effet |
|---|---|
| **build AUS** (défaut ; variable absente ou autre que `an`) | aucun `.br` ; ceux qu'un build précédent aurait laissés dans `dist/assets/` sont retirés : `dist/` d'hier. |
| **build AN** | pour chaque `.js .mjs .css .json .svg .wasm` de `dist/assets/` d'au moins 1 024 octets, `<fichier>.br` (qualité 11), gardé seulement s'il est plus petit. Build h88 : 177 `.br`, 43,0 → 8,1 Mo bruts ; **+59 s de build**. |
| **Worker AUS** (défaut, `"ASSETS_BROTLI_1221": "aus"`) | la porte d'aujourd'hui, à l'identique (Cloudflare compresse comme avant). |
| **Worker AN** | pour un GET/HEAD d'un fichier texte sous `/assets/`, sans `Range`, dont le navigateur accepte `br` (jeton exact ; `br;q=0` refusé) : la porte demande `<fichier>.br` ; s'il existe (200 ou 304, jamais le repli HTML), il part **tel quel** (`encodeBody: "manual"`, Cloudflare ne recompresse pas) avec le `Content-Type` du fichier d'origine, `Content-Encoding: br`, `Vary: Accept-Encoding`, l'en-tête immuable et `nosniff`. Sinon : le chemin d'aujourd'hui. |

Les deux clés sont indépendantes et sans danger l'une sans l'autre : Worker AN sans `.br` → chemin d'aujourd'hui ;
build AN avec Worker AUS → des `.br` publiés que personne ne demande.

## Risques, et ce qui les tient
- **Cache.** Les réponses `.br` portent `Vary: Accept-Encoding` et l'en-tête immuable d'aujourd'hui ; un client sans
  `br` reçoit le chemin d'aujourd'hui (la compression de Cloudflare). Les noms sont hachés : aucun ancien contenu
  sous un même nom.
- **Content-Type.** Fixé par la porte d'après l'extension du fichier d'origine (jamais celui du `.br`) ; `nosniff` posé.
- **Fichiers sans `.br`.** Petits fichiers (< 1 Ko), polices, images, et les fichiers des deux builds précédents que
  `scripts/deploy-alte-assets.mjs` recopie APRÈS le build : chemin d'aujourd'hui, sans erreur.
- **Repli SPA.** Un `.br` absent rend le repli HTML du serveur d'assets : la porte l'écarte (jamais du HTML en br) et
  reprend le chemin d'aujourd'hui (404 propre sous `ASSETS_OHNE_LUECKE`).
- **Service Worker.** Les `.br` ne sont pas dans `BUILD_ASSETS` (écrite par Vite avant l'étape `.br`) : le SW demande
  `x.js`, reçoit le corps décodé par le navigateur et le range comme aujourd'hui.
- **Taille du déploiement.** ≈ 177 fichiers de plus (8 Mo) par build : loin des limites des assets Workers.
- **Range / HEAD / If-None-Match.** Range : chemin d'aujourd'hui. HEAD : en-têtes brotli sans corps. If-None-Match :
  transmis au `.br` ; 304 rendu avec les en-têtes brotli.

## Pose (COORD2) et vérification
1. Build avec `VITE_PERF_BROTLI_1221=an` (ou la ligne dans `build-schalter.json`) ; Worker `"ASSETS_BROTLI_1221": "an"`
   dans `wrangler.staging.jsonc` seul.
2. Staging : `curl -sH 'Accept-Encoding: br' https://<staging>/assets/vendor-Dbd1nKM8.js -D - -o x.br` → `content-encoding: br`,
   `content-type: text/javascript; charset=utf-8`, taille = celle de `dist/assets/vendor-Dbd1nKM8.js.br` (310 072 octets si
   le fichier n'a pas changé) ; `curl -s --compressed …` rend le fichier d'origine à l'octet ; sans `br` :
   `curl -sH 'Accept-Encoding: gzip'` → gzip de Cloudflare, comme aujourd'hui. L'app s'ouvre (Lage), hors ligne aussi.
   Aussi avec l'en-tête d'un vrai navigateur, `gzip, deflate, br, zstd` : même taille que le `.br`. À contrôler sur le vrai
   serveur : le simulateur local (`wrangler dev`) remet lui-même en gzip dès que « gzip » est nommé avant « br ».
3. Puis la prod (`wrangler.jsonc`).

**Retour** : `"ASSETS_BROTLI_1221": "aus"` (Worker) suffit ; la clé de build peut rester.

**Banc** : `src/__tests__/c2-vitesse-1221/brotli-1221.test.js` (la vraie porte devant un serveur d'assets simulé, `.br`
écrits par le vrai script ; AUS = aujourd'hui à l'octet ; sans `.br`, sans `br`, `br;q=0`, Range : aujourd'hui).

**24.12.2026** : allumée dans `build-schalter.json` et les deux wrangler (la clé était prête depuis le 22.12., oubliée). Contrôle local
avec `wrangler dev` : 358 fichiers de `dist/assets/`, tous rendus en brotli, chacun égal à l'original à l'octet ; 332 `.br`, 76,6 → 15,2 Mo.

Empfehlung: an
