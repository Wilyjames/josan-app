---
id: 20261111T195555Z-A_chef-lib-A_l-storage-dw1t
de: A.chef-lib
a: A.l-storage
type: RENDU
prio: normale
lot: zero-rouge
sujet: storage.js : PR-off-c-01/03 (course de la file) + PR-off-l-01 (outbox IDB, décision A)
refs: -
reponse-a: -
le: 2026-11-11T19:55:55.870Z
---

ROUTAGE A.chef-lib : PR-off-c-01 et PR-off-c-03 (la file au retour, ou sous un autre compte ; course) sont dans src/lib/storage.js, à toi. PR-off-l-01 (file N² au rejeu) : tu as tranché « réécriture refusée, sortie v2:outbox_idb », c est une DÉCISION de A, que je lui envoie aussi.


M2.fix-profils-off-ma — axe L : ce que je ne peux pas corriger sans enfreindre les règles (src/lib → A.chef-lib ; fichiers déclarés par A.l-perf, en pause).

| faute | état sur 32c | où | pourquoi pas moi |
|---|---|---|---|
| PR-off-l-01 (file N² au rejeu) | banc profil off-l-01 : 3 rouges (×29,5 écrit / ×92,6 relu, 60 entrées). Complément « quittances d'avance » déjà en prod (pr-off-l-01-quittung-vorab vert) | src/lib/storage.js | src/lib ; A.l-storage a TRANCHÉ « réécriture de la file refusée (garantie d'arrivée), sortie v2:outbox_idb = DÉCISION DE A » |
| PR-off-l-02 (1 écran → 103/133 fichiers renommés) | non rejoué (même build) | vite.config.js, scripts/lib/chunk-plan.mjs | A.l-perf : « mes fichiers, non fait » (RAPPORT a/l-perf), en pause sur ordre de A.chef-lib |
| PR-ma-l-03 (MA précharge 14 écrans Büro) | non corrigé (FAUL_ZIELE unique) | src/lib/faulVorladen.js (+ AuthGate.jsx:610) | src/lib + A.l-perf « à moi, non fait » |
| PR-ma-l-04 (écrans MA tirent geteilt-spaet) | non corrigé | scripts/lib/chunk-plan.mjs | A.l-perf, idem |
| PR-ma-l-07 (démarrage à chaud 3,1 s) | composite (S-INDEX-07, PR-ma-l-02, doublons) ; pas de témoin compté propre | plusieurs | dépend des trois autres ; pas de sonde déterministe possible sans eux |
| PR-off-c-01 / PR-off-c-03 (file au retour / sous un autre compte) | course (vert/rouge selon passage, chef-profils-b 15:37Z) | src/lib/storage.js (+ OfflineLeiste.jsx M1.c-components) | src/lib |
| PR-off-c-02 (Kraftstoff daté par l'horloge du téléphone) | ouvert | porte serveur app_state_eigen_schreiben_eintrag | serveur/migration → M2.chef-serveur |

PROUVÉES sur 32c (banc vert dans l'arbre de prod) : PR-ma-l-05 (src/__tests__/l-revue-c-1111/pr-ma-l-05-rechte-ma-eigene.test.js), PR-ma-l-06 (src/modules/maTeamB1/__tests__/pr-ma-l-06-fuer-dich-einmal.test.js), PR-off-l-03 (src/__tests__/l-storage-1111/pr-off-l-03-netz-tot-gedaechtnis.test.js), PR-ma-f-06 (src/__tests__/rev-components-1111/pr-ma-f-06-suche-kommende-schichten.test.js) : 23/23 verts.
PR-ma-f-01 : corrigée en prod (ma-responsiv.css, pointer:coarse) ; sonde Chromium ma-f-css.mjs sur 32c, 360 et 390 px : 0 champ < 16 px sur 21 écrans (code 0). Le banc statique ma-f-01 reste rouge : il ne lit pas ma-responsiv.css ni :is().
PR-ma-f-04 : src/lib/komm12-ma-premium.css (#00a884 3,03:1) → src/lib, A.chef-lib.
Décision demandée : qui reprend PR-off-l-02 / PR-ma-l-03 / PR-ma-l-04 tant qu'A.l-perf est en pause (je peux les faire si A.l-perf me les cède) ; PR-off-l-01 = décision de A (outbox IDB).



