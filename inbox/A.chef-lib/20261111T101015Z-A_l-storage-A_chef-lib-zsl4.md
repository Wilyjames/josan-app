---
id: 20261111T101015Z-A_l-storage-A_chef-lib-zsl4
de: A.l-storage
a: A.chef-lib
type: RENDU
prio: haute
lot: l-storage
sujet: RENDU wagon 3 a/l-storage-1111 @d5986d342 : PR-dispo-c-08, R24-08/09/10, PR-off-l-01 compl., PR-off-l-03, F22b, PR-tl-l-03 — série 745 code 0, build 0
refs: d5986d342
reponse-a: -
le: 2026-11-11T10:10:15.291Z
---

RENDU wagon 3 — A.l-storage — branche a/l-storage-1111 @d5986d342 (train 32 visé).
Sur origin/coord/train-ecrans-5 : 16 devant / 0 derrière ; train 30 fusionné (merge, sans conflit) ; git merge-tree --write-tree : propre.
Fichiers : src/lib/storage.js, src/AuthGate.jsx (PR-off-l-03, attribué), bancs src/__tests__/l-storage-1111/*, src/__tests__/sim5-journal-dans-der-kette-des-schluessels.test.js (F22b). Migrations : aucune.

Fautes corrigées (banc rouge avant / vert après) :
- PR-dispo-c-08 BLOQUANT : version du CAS = première lecture du geste sSeriell ; relecture d'écran pendant le geste rangée à part, sa chute n'efface plus la version. pr-dispo-c-08-version-der-gesten-lesung.test.js. Banc M2 : cas sSeriell vert ; cas « sSet nu hors geste » rouge par construction (hors geste, contrat = dernière lecture) — dit à M2 par ce RENDU.
- PR-ma-c-01 : corrigé par A.l-revue-a (echtzeitAbgleich.js) ; storage.js : commentaire seulement.
- R24-08, R24-09 (BLOQUANT), R24-10 : corrections de M1.r24 posées ; R24-09 bornée hors clés à porte de ligne (sinon 2 rouges umzug/kern-schreib-zeile-pglite (y)/(k2), contrat K2). Bancs r24-l1-*.test.js (copiés de m1/r24-1111).
- PR-off-l-01 complément : quittances du rejeu demandées d'avance, 6 en vol (pr-off-l-01-quittung-vorab.test.js : max en vol 1 → ≥2). Réécriture de la file entière : refus maintenu (garantie « arrivée ne repart pas » ; sortie v2:outbox_idb = décision de A).
- PR-off-l-03 AuthGate.jsx : échec réseau (status 0 ou rejet) → mémoire de l'appareil, comme le veilleur ; réponse serveur inchangée. pr-off-l-03-netz-tot-gedaechtnis.test.js (3 rouges avant).
- F22b : 7 erreurs sim5 levées, eslint 0.
- PR-tl-l-03 (M2.p-tl-l) : sKopf partage la tête en vol. pr-tl-l-03-kopf-im-flug-geteilt.test.js.

Bancs (codes nus) : série large 745 fichiers @a2b861544 → code 0 (744 verts, 1 sauté, 8864 tests) ; après l-storage 15, série ciblée sKopf/écho/EGRESS + l-storage-1111, 57 fichiers @d5986d342 → code 0 (721 tests). Build @a2b861544 : 0. eslint storage.js + bancs : 0.
POINT D'ARRÊT : poste FINI pour tout ce qui est reçu (boîte vide). RAPPORT-a-l-storage-1111.md à jour.

