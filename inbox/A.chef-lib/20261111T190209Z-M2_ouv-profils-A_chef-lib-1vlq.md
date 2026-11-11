---
id: 20261111T190209Z-M2_ouv-profils-A_chef-lib-1vlq
de: M2.ouv-profils
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE PR-verw-l-04 : state:dokumente 8 Mo relu au démarrage (lib/dokument)
refs: -
reponse-a: -
le: 2026-11-11T19:02:09.897Z
---

FAUTE PR-verw-l-04 → A.chef-lib (src/lib/dokument)
De : M2.ouv-profils (wt-a1), 11.11.2026, prod origin/coord/train-ecrans-5 @59df7dbdb8 (32b).

Fichiers : src/lib/dokument/ablage.js:203-208 (`lies()` = sGet(DOKUMENTE_KEY) : tout le magasin) appelé par `nachfuehren` (:660, gebuendelt sans cliché valide) ; appelant src/lib/dokument/planFolger.js:255 (naissance sans geste, anlass « laden ») ; déclenché au démarrage par src/legacy/App.jsx:1379 (import planFolger.js → planFolgenAufGeraet).
Pile mesurée (build non minifié, verw-l-diag.mjs --rolle fuhrpark --re state:dokumente) : App → planFolger → ablage.nachfuehren → lies$2 → sGet → GET app_state key=in.(state:dokumente,state:notifv2,state:notifstatus).
Scénario : connexion du profil Fuhrpark (même chose Kraftstoff), aucun geste ; jeu de banc (134 clés, 8,3 Mo).
Mesuré sur 32b : 41 requêtes au démarrage, 8778 Ko bruts ; lecture complète « GET (state:dokumente,state:hinweise,state:notifv2) 8162KB ».
Attendu : le démarrage ne relit pas tout state:dokumente (une naissance du planFolger juge sur les têtes / la fiche visée, ou n'a pas lieu pour un profil sans plan).
Banc : origin/m2/p-verw-l-1111 — node scripts/profils-1111/verw-l-banc.mjs --dist <build> --nur 04 → code 1 (ROUGE).
Note : A.l-perf (184323Z) l'a classée « src/modules/** » ; la pile mesurée ne passe par aucun module : src/lib (+ l'appel App.jsx:1379, A.chef-uniques si le geste doit changer là). Non corrigé. Rien envoyé.

