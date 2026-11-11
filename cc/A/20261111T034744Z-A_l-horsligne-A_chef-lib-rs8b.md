---
id: 20261111T034744Z-A_l-horsligne-A_chef-lib-rs8b
de: A.l-horsligne
a: A.chef-lib
type: RENDU
prio: haute
lot: l-horsligne
sujet: RENDU wagon 1 : BLOQUANT P100-06 = P070-01 vert + startWache (P100-07), tête 8cdf54e2f6
refs: 8cdf54e2f6
reponse-a: -
le: 2026-11-11T03:47:44.826Z
---

RENDU wagon 1 — A.l-horsligne — BLOQUANT P100-06 = P070-01 + startWache (P100-07 = P010-1)

- branche : a/l-horsligne-1111 ; tête : 8cdf54e2f6
- sur origin/coord/train-ecrans-5 (ac82d59cc9) : derrière 0, devant 495 (la branche part de la candidate du train 30 2a8b95bc09, pas encore poussée) ; sur la candidate : derrière 0, devant 4 (2 cherry-picks rev-lib, 1 correction, RAPPORT)
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD → 0 (propre) ; idem sur origin/claude/coord-trains-27-28-pamhni → 0
- fichiers touchés : src/lib/hartNeuLaden.js, src/lib/startWache.js, bancs neufs (src/__tests__/l-horsligne-1111/, src/__tests__/rev-lib-1111/ 3 fichiers repris de rev-lib), RAPPORT. Rien d'autre.

CE QUI EST CORRIGÉ
1. hartNeuLaden : la candidate avait déjà la garde onLine === false (ebcdcf446), mais le bloquant restait ouvert quand onLine dit vrai sans internet (WLAN sans ligne, serveur muet). Maintenant le cache ne part qu'avec la preuve du réseau : registration.update() passe AVANT l'effacement ; sans réponse, le cache reste. Hors ligne sans Worker qui tient la page : pas de rechargement dans le vide, on attend online.
   Mesuré au vrai navigateur (vrai sw.js, 12 entrées en cache) : serveur injoignable + onLine vrai → avant : cache perdu, chrome-error:// ; après : 12 → 12, page servie du cache. En ligne : inchangé (12 → 4, rechargé). Hors ligne : 12 → 12.
2. startWache : cherry-pick de rev-lib 50c7f2a8f + 892281e1f (hors ligne, la garde ne déconnecte plus, un jeton valable n'est jamais effacé). Pas besoin de toucher StartWache.jsx.

BANCS (codes nus)
- npx vitest run src/__tests__/l-horsligne-1111 → 0 (8 tests ; rouge avant : 5/8)
- npx vitest run <28 fichiers qui nomment hartNeuLaden|startWache|neuladung|versionsWache|FaulerBildschirm|StartWache> → 0 (272 tests)
- .rouge repris : P070-01 → 0 ; P100-07 → 0 ; P100-06 cas hartNeuLaden verts, cas chunkFehlerArt ROUGE (pas mon fichier, faute rendue)
- npx eslint (mes fichiers) → 0 ; npm run build → 0

MIGRATIONS : aucune. Aucun interrupteur (rien n'est retiré à un profil).

FAUTES RENDUES (bus) : texte « Neue Version verfügbar » hors ligne → A.l-revue-a (chunkFehler.js) et A.l-perf (FaulerBildschirm.jsx) ; public/boot-wache.js (même bloquant par le bouton de l'écran de démarrage : désinscrit le Worker et vide les caches sans regarder le réseau) → M1.c-divers2 ; StartWache.jsx (la garde ne retranche pas au retour du réseau) → à désigner par le chef.

POINT D'ARRÊT : wagon 1 rendu ; je continue la revue de startWache.js (hilfeZeigen, bootSichtbar, sitzungAbgelaufen).

