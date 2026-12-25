# START-DIFFERENZ — après une mise en ligne, un appareil ne recharge que la différence

LOTS-RESTES, 24.12.2026. Ordre du Chef par COORD (14:36, rapidité) : le premier démarrage après chaque mise en ligne rechargeait
environ 4 Mo, dont un seul fichier de 2,0 Mo.

## Pourquoi tout revenait
1. **Les noms.** Un module touché change le nom des gros paquets, et les noms courts sont redistribués dans tout le paquet. Entre zug15 et
   zug18, 37 modules sur 2.137 changent dans `geteilt`, et 98 % de ses octets sont « neufs ».
2. **Le cache vidé.** La garde de version (`versionsWache.js`) recharge après chaque mise en ligne par `hartNeuLaden`, qui effaçait tout le
   cache, fichiers compris.
3. **Le moteur du Zwilling** (`motor-teile`, 4 Mo, chargé en fond) : une dizaine de morceaux du même nom, découpés au remplissage.

## Ce qui se passe maintenant
| Où | Quoi |
|---|---|
| Publication, `scripts/deploy-alte-assets.mjs` | reprend les gros fichiers des 12 dernières versions (les petits : 2, comme avant) et écrit pour chacun `/delta/<neuf>.von-<empreinte>.gz`, la différence (`scripts/lib/asset-delta.mjs`), puis `/delta/liste.json` : ce qui existe. Environ 5 s par version reprise. |
| Cloudflare | sert la liste et les différences comme de simples fichiers. **Le Worker ne tourne pas** : 0 appel par appareil et par publication (25.12.2026 ; avant, chaque fichier l’appelait : 162 000 appels le 24.12. pour 100 000 permis, puis 429 pour tous). |
| Le téléphone, `public/sw.js` (`assetHolen`) | lit la liste une fois, demande la différence depuis SA version si elle existe, refait le fichier neuf, contrôle son empreinte SHA-256, le range. Au moindre écart, sur 404, 429, une panne ou une liste qui tarde plus de 3 s : le fichier entier, comme avant. |
| `src/lib/hartNeuLaden.js` | n'efface plus que les pages ; les fichiers à empreinte ne vieillissent pas. |
| `scripts/lib/worker-ohne-netz.mjs` | 8 morceaux `motor-teil-0…7`, choisis par le chemin du module : chacun a son nom. |

Le fichier refait est le même à l'octet près : rien ne change dans l'app elle-même. Sans service worker, sur un téléphone qui n’ouvre pas gzip lui-même (iPhone avant iOS 16.4), ou trop en retard : le
fichier entier.

**À partir de quand** : la version qui apporte ce lot se charge encore en entier (l'ancien service worker ne sait pas demander la différence).
Le gain commence à la mise en ligne suivante.

## Mesure
`scripts/start-differenz-1224/messen.mjs`, monde de banc inventé, clés de production, zug15 déjà sur l'appareil puis zug18 mise en ligne.
4G lente : 1,5 Mbit/s, 150 ms ; processeur du téléphone ralenti 4 fois.

| Compte, écran | App ouverte, avant → après | Chargé jusque-là | Chargé en tout (fond compris) |
|---|---|---|---|
| Chefin, 360 | 25,7 → **6,9 s** | 5,91 → **0,99 Mo** | 10,80 → **1,99 Mo** |
| Chefin, 1440 | 24,0 → **5,4 s** | 5,91 → **0,99 Mo** | 10,80 → **2,05 Mo** |
| Mitarbeiter, 360 | 17,9 → **5,3 s** | 2,92 → **0,63 Mo** | 4,39 → **0,91 Mo** |

Réseau coupé ensuite : l'app s'ouvre dans la nouvelle version, partout.

## Appareil vide (première installation, nouveau navigateur) — START-ERSTES-LADEN, même jour
| Quoi | Où |
|---|---|
| Le bureau ne tire plus l'assistant, le moteur des Abläufe et les écrans du Mitarbeiter entiers (0,77 Mo) pour les 0,11 Mo qu'il partage avec eux | `chunk-plan.mjs` : `geteilt-gemein-ma`, `geteilt-gemein` |
| Ce que la Lage lit juste après son ouverture ne tire plus tout le Planspiel (1,1 Mo, il vient plus tard, en fond) | `chunk-plan.mjs` : `BEGINN`, `geteilt-beginn` |
| La vidéo du fond de connexion (1,8 Mo) attend que l'app soit chargée | `ZugVideo.jsx`, `lib/codeUnterwegs.js` |

| Même 4G lente, app ouverte | avant → après |
|---|---|
| Chefin 360, connexion immédiate (deux passages) | 27,4 et 27,6 → **23,7 et 24,0 s** |
| Chefin 1440, connexion immédiate | 25,7 → **22,2 s** |
| Mitarbeiter 360, connexion immédiate | 19,4 → 19,5 s (pareil) |
| Chefin 360, 15 s pour taper son mot de passe, compté depuis le clic | 15,4 → **2,0 s** |
| Mitarbeiter 360, pareil | 7,1 → **1,9 s** |

## App.jsx en morceaux — START-APP-TEILE, même jour
`legacy/App.jsx` (1,8 Mo de source) portait tous les écrans : le premier écran attendait l'éditeur de plan, la paie, les finances et l'app du
Mitarbeiter. La source ne change pas ; le build range ses déclarations (`scripts/lib/app-teile.mjs`) :

| Morceau | Quoi | Quand il arrive |
|---|---|---|
| noyau | l'app et ce que plusieurs morceaux partagent | d'abord |
| `dispo` | la coque du bureau | au bureau, avec l'app |
| `ma` | l'app du Mitarbeiter | chez lui, avec l'app ; au bureau, seulement pour « ansehen als » |
| `spaet` | les grands écrans : plan à éditer, paie, finances, LN, matériel, Stammdaten… | juste après le premier écran ; tout de suite si on ouvre leur adresse |
| `beide` | ce qu'un geste ouvre : cloche, recherche, aide, document | après le premier écran |

Un écran pas encore arrivé montre l'attente habituelle de l'app (`faul`) et se charge à l'instant. Tous les morceaux sont dans la réserve hors ligne.

**Aussi réparé**
- « La clé est-elle allumée ? » tirait le catalogue des Abläufe (1,3 Mo de source) dans l'ouverture du bureau : les deux clés vivent à part, `lib/zwilling/jumeauSchalter.js`.
- Quatre petits modules de clés tiraient tout le dépôt des Tagesberichte et ses données d'exemple, chez tout le monde : `tagesbericht/fehlerAus.js`.
- Le service worker et les icônes (0,3 Mo) prenaient le réseau pendant la première ouverture : ils attendent que l'app soit là (`main.jsx`).
- « Mitarbeiter » ou « Disposition », touché avant le mot de passe, charge déjà le bon côté (`maSchlank.js`, `weltGewaehlt`). Aucun droit n'en dépend.
- Les deux logos (190 Ko) voyageaient avec la paie et DATEV : `export/brandText.js` porte les couleurs, formats et noms de fichiers ; le PDF prend le logo quand il se fait.
- `KennzahlenSchirm` tirait tout le bureau tardif dans la réserve hors ligne du Mitarbeiter (6,75 → 5,1 Mo) : il a son propre fichier (`FAUL_KLEIN`).
- « Zuerst: Rechnung überfällig » sur Finanzen menait à l'écran où l'on était déjà : il ouvre LN-Management, onglet Rechnungen (`zwillingRegler/etape5/genauHin1224.js`).

| 4G lente, appareil vide, connexion immédiate | zug15 | START-ERSTES-LADEN | START-APP-TEILE |
|---|---|---|---|
| Chefin 360 | 27,4 s | 23,7 s | **18,7 s** |
| Chefin 1440 | 25,7 s | 23,6 s | **18,4 s** |
| Mitarbeiter 360 | 19,4 s | 19,2 s | **15,6 s** |

Chargé avant le premier écran : 4,2 → 3,2 Mo (Chefin), 3,2 → 2,6 Mo (Mitarbeiter). `geteilt` : 2,14 → 1,09 Mo (mesuré sur zug32).
Le jour de la mise en ligne, tous les paquets changent de forme : l'app rouvre une fois en 10,3 s (Chefin) et 6,9 s (Mitarbeiter), puis comme avant (3 à 4 s).

**Les gardes du build** : un écran sorti n'est employé qu'en balise ; une variable n'est écrite que dans son morceau ; un écran de la liste qui n'existe plus
arrête le build et se nomme. La liste des feuilles (`BLAETTER`, `ma-leicht.mjs`) est souple : une feuille changée reste où elle est, le build le dit et continue.
Bancs : `src/__tests__/start-app-teile-1224/`.

## Le noyau du démarrage — START-KERN, même jour
Le premier écran prenait des modules ENTIERS pour une fonction ou deux (tout le moteur de la répartition pour deux libellés, la paie pour une clé). Au build,
`scripts/lib/start-kern.mjs` suit, déclaration par déclaration, ce que le démarrage lit, et range : `h` l'app elle-même, `g` bureau et téléphone, `m` le
téléphone, `b` le bureau, `r` le reste. Un module partagé entre plusieurs devient une façade du même nom et un fichier par part (`<nom>.teil-h.gebaut.jsx`…) ;
le démarrage va droit à sa part, tout autre lecteur a le module entier, comme avant. **La source ne change pas**, il n'y a pas de liste à tenir.

**Ce qui garde le sens du programme** : une déclaration n'existe qu'une fois ; celle qui écrit une variable reste avec elle ; ce qui agit au chargement (une
instruction, un appel inconnu, une lecture de la page) s'exécute au même moment et dans le même ordre. Une erreur de rangement ne peut coûter que de la taille.
Si une entrée de l'app tire quand même un écran tardif, le build le dit (« start-kern : …, chargé avec l'app, tire … »).

**Les miettes** : si tout ce qui reste d'un module coûte moins de 2 500 signes, dépendances neuves comprises, il reste entier (`KRUMEN`). Sans cela, seize fichiers de deux
cents octets, et le téléphone du Mitarbeiter tirait 1,7 Mo pour une seule petite fonction. Ce que des fiches ouvertes d'un toucher partagent avec les grands
écrans part avec `geteilt-beginn` (`NAH`, `chunk-plan.mjs`).

| 4G lente, appareil vide, connexion immédiate | avant (train 40) | START-KERN |
|---|---|---|
| Chefin 360 | 18,0 s | **14,7 s** |
| Chefin 1440 | 17,8 s | **14,6 s** |
| Mitarbeiter 360 | 15,5 s | **12,8 s** |

`geteilt` : 1,10 → 0,69 Mo. Avant le premier écran : 3,2 → 2,6 Mo (Chefin), 2,6 → 2,1 Mo (Mitarbeiter). Hors ligne, l'app s'ouvre ; en tout, le téléphone charge autant qu'avant (5,9 Mo).

Éteindre ce seul découpage : `VITE_PERF_START_KERN_1224=aus` au build. Banc : `src/__tests__/start-kern-1224/`.
## Le poids, gzip au lieu de brotli 11 (25.12.2026)
Le téléphone ouvre gzip lui-même ; brotli demandait le Worker. Entre deux constructions du 25.12., 80 gros fichiers changés : 18,95 Mo entiers
(brotli 4, ce que Cloudflare envoie), 5,73 Mo en différences gzip, 5,01 Mo si c'était brotli 11.

Vrai Chromium, 4G lente (1,5 Mbit/s, 150 ms, processeur ×4), Chefin 360, une version en ligne puis la suivante (fichiers servis comme Cloudflare, brotli 4) :

| | sans différence | avec | /delta/ répond 429 |
|---|---|---|---|
| l'app est là | 15,9 s | **3,6 s** | 15,7 s |
| reçu avant l'app | 2,77 Mo | 0,38 Mo | 2,72 Mo |
| reçu en tout | 16,66 Mo | 5,46 Mo | 16,66 Mo |
| appels du Worker | 0 | 0 | 0 |

## Éteindre
`"ASSETS_DELTA_1224": "aus"` dans les deux `wrangler` : la publication ne prépare rien, la liste est vide, chaque appareil prend le fichier entier. Aucune migration, aucune donnée, aucun droit.

Bancs : `src/__tests__/start-differenz-1224/`.
