# RAPPORT a/q-liens-1111 — dette « LIENS-LAUF-4.json > 50 Mo » (A.q-liens)

**CONSIGNE DE FUSION (assembleur)** : à la fusion, prendre les SCRIPTS de a/q-liens-1111 (scripts/v10/lauf4/liens-format.mjs neuf, liens.mjs, basis-kandidaten.mjs, bilan.mjs, deckung-plan.mjs, ordres-par-jour.mjs, schirm-deckung-tore.mjs, src/__tests__/lauf4/liens.test.js, src/__tests__/lauf4/liens-format.test.js). Pour l'artefact LIENS-LAUF-4.json : prendre le côté train, puis refabriquer (`node scripts/v10/lauf4/liens.mjs`, c'est déjà la première étape « liens » de A-OUTILS/kette.sh). `registreLesen` lit les deux formes : quel que soit l'ordre de fusion, aucun lecteur ne casse.

Base : origin/claude/coord-trains-27-28-pamhni @ 2a8b95bc09 (candidate du train 30). Décision : option (a), ACCORD de A.chef-qualite (send_message, 11.11 ~03:50Z).

## Instruction
- Fabricant : `scripts/v10/lauf4/liens.mjs` (`alsText`, `main`) ; étape « liens.mjs » de A-OUTILS/kette.sh.
- Lecteurs du fichier (7) : liens.mjs `planBerechnen` (--plan, --plan --controle, --tabellen, --ancres) ; basis-kandidaten.mjs ; bilan.mjs ; deckung-plan.mjs ; ordres-par-jour.mjs ; schirm-deckung-tore.mjs ; banc src/__tests__/lauf4/liens.test.js. Aucun dans src/lib, dans un module, ni dans kontrollen.mjs, gate-sweep, leseplan ou leser-anker.
- Ce qui pesait : `liens[].lecteurs` faisait 47,9 Mo sur 59,8 Mo. On y trouvait 147 835 objets lecteur pour 2 904 distincts et 260 listes distinctes, car la liste des lecteurs d'un fait était recopiée sous chaque lien. S'y ajoutaient les ids de liens recopiés sous `fonctions.amont/aval` (5,1 Mo).
- Croissance (octets) : 8 576 289 (11.10) → 11 818 564 (16.10) → 18 617 924 (28.10) → 38 283 413 (05.11) → 53 070 914 (08.11) → 59 764 427 (11.11). 577 commits le touchent. L'histoire n'est pas réécrite.

## Fait
- Format `liens-lauf-4/2` (scripts/v10/lauf4/liens-format.mjs) : `tables.lecteur` contient chaque lecteur une seule fois, `tables.lecteurs` chaque liste une seule fois. `liens[].lecteurs` devient le numéro de sa liste, et les ids de liens sous les fonctions et les portes deviennent des rangs. Le reste est inchangé, avec toujours une ligne par lien.
- L'écrivain relit ce qu'il a écrit et lève une erreur sans rien écrire si le décodé diffère du registre calculé.
- Les 7 lecteurs passent par `registreLesen` / `dekodieren` (une ligne chacun) et reçoivent l'objet habituel. Le contrat est inchangé. kette.sh et kontrollen.mjs ne sont pas touchés.

## Chiffres
| | avant | après |
|---|---|---|
| LIENS-LAUF-4.json | 59 764 427 octets | 7 854 449 octets (−87 %) |
| gzip | 4 159 170 | 346 204 |
| croissance | portes × lecteurs | liens + lecteurs distincts |

Équivalence : le registre décodé est identique, octet pour octet, à la forme 1 refabriquée sur le même arbre (horodatage erzeugtAm excepté), avec 5 100 liens et les mêmes clefs. Après la chaîne, les 13 artefacts aval ne diffèrent que par leur horodatage. La seule autre différence est l'empreinte du relevé dans LIENS-PLAN.json, car liens.mjs a changé.

## Bancs (codes nus)
- Banc neuf src/__tests__/lauf4/liens-format.test.js (borne 20 000 000 octets, fixée une fois) : AVANT 1 (①②⑤ rouges, 7 verts), APRÈS 0 (10/10).
- Bancs lecteurs (eventlog-direkt-garde, ext21/liens-rename, lauf4/ancres-imports-je-zeile, lauf4/basis-kandidaten, lauf4/bilan, lauf4/deckung-plan, lauf4/liens, perf/ma-weg-direkt) : AVANT 0 (79/79), APRÈS 0 (89/89 avec le banc neuf).
- `ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js` : AVANT 0, APRÈS 0.
- A-OUTILS/kette.sh : AVANT tout à 0 ; APRÈS tout à 0 (kontrollen ×2, liens ×4, profil-tage, joubar, leseplan, leser-anker ×3, poser, wortlaut, echtzeit-karte, PORTE liens --plan --controle 0, PORTE refus-motif-leer 0).
- Lecteurs hors chaîne, rejoués sur forme 1 puis forme 2, avec une sortie identique (md5) et des fichiers écrits identiques : basis-kandidaten 0/0 ; bilan --stdout 0/0 ; ordres-par-jour 0/0 ; schirm-deckung-tore 0/0 ; deckung-plan --pruefen 1/1 (« DECKUNG-PLAN n'est plus à jour », le même code sur les deux formes et sur la base).
- src/__tests__/lauf4 entier : 1. Deux rouges existaient déjà sur la base 2a8b95bc09 et ne lisent pas le registre : sceaux-morts-aucun-de-plus ② et un-trou-de-motif ③ (rejoués sur les scripts de base : EXIT=1, les deux mêmes).
- Dans l'état de la branche (LIENS-PLAN.json non refabriqué, parce qu'il appartient au train), `liens.mjs --plan --controle` rend 2 : « le relevé s'est corrigé depuis la pose, chiffres qui bougent : aucun ». Une fois que le train a refabriqué l'artefact, il rend 0 (mesuré dans la chaîne APRÈS).

## Migrations
Aucune.

## Défauts trouvés hors poste
Aucun nouveau. Les deux rouges préexistants sont signalés ci-dessus.

## POINT D'ARRÊT
Fait, vert, poussé ; RENDU envoyé à A.chef-qualite (bus 20261111T083036Z-…-asub). Relève demandée par le chef le 11.11 ~08:31Z : la session neuve reprend à cette tête. Reste : attendre le VERDICT ; à chaque INFO « TRAIN n en prod », merge de la nouvelle tête (artefact côté train puis `node scripts/v10/lauf4/liens.mjs`). Fautes reçues non traitées : aucune.
