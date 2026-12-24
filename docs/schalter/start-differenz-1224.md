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
| Publication, `scripts/deploy-alte-assets.mjs` | reprend les gros fichiers des 12 dernières versions (les petits : 2, comme avant) et écrit pour chacun `<neuf>.von-<empreinte>.br`, la différence (`scripts/lib/asset-delta.mjs`). Environ 5 s par version reprise. |
| La porte, `workers/assets-tor.js` | `?von=<empreintes>` : rend la différence (`x-josan-delta`), sinon le fichier entier, dans la même réponse. |
| Le téléphone, `public/sw.js` (`assetHolen`) | dit quelle version il a, refait le fichier neuf, contrôle son empreinte SHA-256, le range. Au moindre écart : le fichier entier, comme avant. |
| `src/lib/hartNeuLaden.js` | n'efface plus que les pages ; les fichiers à empreinte ne vieillissent pas. |
| `scripts/lib/worker-ohne-netz.mjs` | 8 morceaux `motor-teil-0…7`, choisis par le chemin du module : chacun a son nom. |

Le fichier refait est le même à l'octet près : rien ne change dans l'app elle-même. Sans service worker, sans brotli, ou trop en retard : le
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

**Ce qui reste, et pourquoi** : `geteilt` pèse toujours 2,0 Mo. Ce n'est plus du code d'ailleurs qui traîne : 65 % de ses octets sont dans des modules
appelés pendant les neuf premières secondes (relevé sur quatre profils). Les 35 % restants sont 1.200 petits modules qu'App.jsx appelle directement dans ses gestes. Les
composants qu'on pourrait déplacer sans toucher à ces appels font 4 % (0,66 Mo de source sur 16). Descendre plus bas demande de découper App.jsx lui-même.

## Éteindre
`"ASSETS_DELTA_1224": "aus"` dans les deux `wrangler` : la porte rend toujours le fichier entier. Aucune migration, aucune donnée, aucun droit.

Bancs : `src/__tests__/start-differenz-1224/`.
