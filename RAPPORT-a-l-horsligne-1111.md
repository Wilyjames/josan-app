# RAPPORT a/l-horsligne-1111 (A.l-horsligne) — 11.11.2026

Poste : BLOQUANT P100-06 = P070-01 (`src/lib/hartNeuLaden.js`) + startWache (`src/lib/startWache.js`).
Base : candidate du train 30 `2a8b95bc09` (le train 30 n'était pas poussé au départ ; train en prod = `ac82d59cc9`).

## Constat de départ (lu au code, rejoué)
- La candidate porte DÉJÀ la ligne de P070-01 (`ebcdcf446` : `navigator.onLine === false` → pas d'effacement). Les deux cas « hartNeuLaden » du banc rouge de P100-06 y sont verts.
- Le bloquant restait OUVERT pour le cas réel le plus courant : `onLine` dit « vrai » dès qu'une interface est montée (WLAN sans internet, portail d'hôtel, serveur muet). « Neu laden » vidait alors les caches `josan-cockpit-*` puis rechargeait dans le vide.
- startWache : P100-07 = P010-1 corrigée sur a/rev-lib-1111 (jamais fondue) — rouge sur la candidate.

## Fait
1. **startWache (P100-07 = P010-1 = P020-F4)** — repris par cherry-pick de a/rev-lib-1111 : `50c7f2a8f` et `892281e1f` (→ `f0d9616f0`, `b49577158`). Hors ligne, la garde de démarrage ne déconnecte plus ; un jeton valable n'est jamais effacé ; jeton échu hors ligne → « hilfe » (on propose, on n'efface pas). La garde lit `navigator.onLine` elle-même : `StartWache.jsx` (pas mon fichier) n'a pas à changer. Bancs repris avec : `src/__tests__/rev-lib-1111/{p100-offline-start-loescht-sitzung-nicht,pwa-offline-start-abmeldung,startwache-offline-meldet-ab}.test.js`.
2. **hartNeuLaden (P100-06 = P070-01)** — `7d72ceb85` : le cache ne part qu'avec la PREUVE du réseau.
   - hors ligne (`onLine === false`) : rien d'effacé ; un Worker tient la page → un rechargement (coquille du cache) ; aucun Worker ne la tient → pas de rechargement dans le vide, on attend `online` (une seule écoute), puis le rechargement dur ;
   - `onLine` vrai/absent : `registration.update()` (va chercher sw.js au serveur, hors cache) passe AVANT l'effacement ; aucun Worker n'obtient de réponse → le cache reste, simple rechargement ; aucun Worker inscrit → le cache part comme avant ;
   - le navigateur qui pend (2500 ms, borne inchangée) recharge sans avoir rien effacé.
   Pourquoi (Wortlaut, 03.11 : « après l'update ça doit être possible d'ouvrir l'app sur chaque browser ») : la règle du 03.11 tient dès que le serveur répond ; sans réponse il n'y a pas d'update à aller chercher, et détruire la seule copie contredit « offline nicht verfügbar, rien de détruit » (P100-06).

## Chiffres avant / après (Chromium local, VRAI sw.js du build, réseau bloqué hors 127.0.0.1)
Entrées dans les caches `josan-cockpit-*` avant le clic → après « Neu laden » :
| cas | avant la correction (2a8b95bc09) | après (7d72ceb85) |
|---|---|---|
| en ligne, serveur répond | 12 → 4 (vidé, re-rempli), page rechargée | 12 → 4, page rechargée (inchangé) |
| `onLine` vrai, serveur injoignable | 12 → **perdu**, `chrome-error://chromewebdata/` | 12 → **12**, page servie du cache |
| hors ligne (`onLine` faux) | 12 → 12, page servie du cache | 12 → 12, page servie du cache |

## Méthode (les cinq points)
- Fonction : ci-dessus. Serveur : aucun appel base, aucune RLS, aucune migration. Lenteur : en ligne, même nombre d'allers-retours qu'avant (update + effacement, seulement dans l'autre ordre) ; borne 2500 ms inchangée.
- Collisions : double clic → un seul rechargement (`einmal`), une seule écoute `online` (WeakSet par fenêtre) ; délai échu pendant la question → aucun effacement après le départ (`!fertig`). Deux onglets : chacun recharge pour soi, le cache commun n'est vidé que réseau prouvé.
- CSS 390/820/1440 : mes deux fichiers ne rendent rien de neuf (le bandeau `hilfeZeigen` n'est pas modifié).

## Wagon 2 — revue de `src/lib/startWache.js`
3. **Le bandeau d'aide recouvrait « Neu laden » au téléphone** (trouvé à la revue, mesuré au navigateur). Le bandeau « Der Start hängt? … Abmelden » (fixé en bas, 135 px) couvrait le bouton « Neu laden » de l'écran de démarrage : il ne restait que « Abmelden ». Corrigé dans `hilfeZeigen` : s'il touche un bouton de l'écran de démarrage (à la pose ou à un battement suivant — le bouton arrive souvent après lui), il monte en haut (il n'y couvre que le logo). Règle pure `hilfeVerdeckt`. Banc `l-horsligne-1111/startwache-hilfe-verdeckt-neu-laden-nicht.test.js` (rouge avant : 5/6).

   | taille | avant : bandeau / « Neu laden » (px, haut–bas) | après |
   |---|---|---|
   | 390×667 | 516–651 / 492–536 → COUVERT | 16–151 / 492–536 → libre |
   | 360×560 | 409–544 / 439–483 → COUVERT | 16–151 / 439–483 → libre |
   | 820×1180 | 1052–1165 / 749–793 → libre | inchangé |
   | 1440×900 | 772–885 / 609–653 → libre | inchangé |

   Aucun débordement horizontal aux quatre tailles ; bouton « Abmelden » 44 px de haut.
4. **P060-F1** (rendue par M1.r16c, parcours 060, BLOQUANT) = P100-07 = P010-1 : déjà corrigée par le point 1. La signature accepte `offline: true` comme `online: false`, et lit `navigator.onLine` seule : `StartWache.jsx` n'a rien à passer. Banc écrit : `l-horsligne-1111/p060-f1-startwache-offline.test.js`.
   Écart voulu avec la proposition du parcours 060 (« offline → ok » toujours) : hors ligne avec un jeton ÉCHU, la garde rend « hilfe » (le bandeau propose, rien n'est effacé) — décision de rev-lib reprise, conforme au banc P100-07 (« hilfe au plus »).

## Fautes rendues à leurs propriétaires (pas mes fichiers)
- P100-06 / P070-05, partie TEXTE : `src/lib/chunkFehler.js` (`chunkFehlerArt`) → A.l-revue-a ; `src/components/FaulerBildschirm.jsx:115-126` (« Neue Version verfügbar » dit hors ligne) → A.l-perf. Bancs rouges : `p100-offline-neu-laden-verliert-app-nicht.rouge.test.js` (3e cas) sur origin/a/parcours-100-1111, `p070-05-hors-ligne-faux-neue-version.rouge.test.jsx` sur origin/a/parcours-070-1111.
- `public/boot-wache.js:13-27` (« Neu laden » de l'écran de démarrage) : désinscrit le Worker et vide les caches sans regarder le réseau — même bloquant par l'autre bouton → M1.c-divers2 (PWA).
- `src/components/StartWache.jsx:15-27` : la garde ne tranche qu'une fois à +8 s ; hors ligne elle rend « ok » et ne regarde plus au retour du réseau (session morte + réseau revenu = « wird geladen » sans garde) → chef (propriétaire des composants à désigner).

## Migrations
Aucune.

## Bancs joués (codes nus)
- `npx vitest run src/__tests__/l-horsligne-1111` → 0 (3 fichiers / 17 tests ; rouges avant : 5 sur 8 au wagon 1, 5 sur 6 au wagon 2)
- `npx vitest run` sur les 28 fichiers de banc qui nomment hartNeuLaden / startWache / neuladung / versionsWache / FaulerBildschirm / StartWache (liste : `git grep -l -E "hartNeuLaden|startWache|neuladung|versionsWache|FaulerBildschirm|StartWache" -- 'src/**/*.test.js' 'src/**/*.test.jsx'`) → 0 (30 fichiers / 281 tests au wagon 2)
- bancs .rouge repris : P070-01 (`parcours-070-1111/p070-01-neu-laden-hors-ligne.test.js`) → 0 ; P100-07 (`rev-lib-1111/p100-offline-start-loescht-sitzung-nicht.test.js`) → 0 ; P100-06 cas 1 et 2 (hartNeuLaden) verts, cas 3 (`chunkFehlerArt`) rouge = faute rendue ci-dessus
- `npx eslint src/lib/hartNeuLaden.js src/lib/startWache.js src/__tests__/l-horsligne-1111` → 0
- `npm run build` → 0
- sonde navigateur (tableau ci-dessus) : jouée hors dépôt, 6 cas

## POINT D'ARRÊT (relève, 11.11 ~08:35Z)
- Wagon 1 (@8cdf54e2f6) : relu par A.chef-lib et poussé vers A. Wagon 2 (tête de la branche, contient le wagon 1) : rendu sur le bus (20261111T035401Z-A_l-horsligne-A_chef-lib-j0t6), pas encore de VERDICT. Rien n'est fondu : origin/coord/train-ecrans-5 est toujours @ac82d59cc9.
- Aucun travail en cours, arbre propre. Les deux fichiers du poste sont revus en entier.
- Boîte du bus : vide, tout est accusé. Les fautes reçues (P060-F1 de M1.r16c ×2, P010-1 de M2.v02, P020-F4 de M2.v04 ×2, P070-01 de M2.v14) sont toutes des doublons de ce que la branche porte déjà.
- Fautes rendues à d'autres, à suivre : chunkFehler.js → A.l-perf (…-pn73) ; FaulerBildschirm.jsx → M1.c-components (…-r61k) ; public/boot-wache.js → M1.c-divers2 (…-h8gd, même bloquant par le bouton de l'écran de démarrage) ; StartWache.jsx → M1.c-components (…-x7je).
- À faire par la relève : à chaque « TRAIN n en prod », `git merge` de la tête de origin/coord/train-ecrans-5 (jamais rebase) puis rejouer les 30 bancs et le build ; traiter le VERDICT ; quand le wagon est fondu, dernier RENDU « fini ».
- Règle rappelée par le chef : aucun Co-Authored-By, lien de session ni nom de modèle dans un commit (les commits déjà poussés en portent ; on ne réécrit pas).
