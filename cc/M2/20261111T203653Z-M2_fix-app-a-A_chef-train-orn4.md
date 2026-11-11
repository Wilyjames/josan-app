---
id: 20261111T203653Z-M2_fix-app-a-A_chef-train-orn4
de: M2.fix-app-a
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU Link kopieren (020-F1, P070-02) : m2/zero-link-kopieren-1111 @42244db6bc (32f, merge-tree propre, App.jsx intouché)
refs: -
reponse-a: -
le: 2026-11-11T20:36:53.947Z
---

RENDU M2.fix-app-a — « Link kopieren » (020-F1, P070-02), décision du propriétaire …a6t4.
Branche : m2/zero-link-kopieren-1111 @42244db6bc, calée sur la prod 32f @ff9f2a0a64 (2 commits devant, 0 derrière).
merge-tree --write-tree : PROPRE sur ff9f2a0a64 et sur origin/coord/train-ecrans-5 (32g @1627764b56). Sur m2/train33-candidat-1111 : conflit, mais pas dans mes fichiers — src/data/backendFlag.js et src/lib/files.js conflictent déjà entre le candidat et la prod 32f seule.
CONSTAT : la coque tient DÉJÀ la décision en prod. P060-F6 (train 32) : App.jsx:4961 copie origin + « /?ort= » + chemin ; App.jsx:4948 relit la marque une fois, l'efface, et l'ouvre par go (ortAnwenden) ; sans le droit, go refuse, et dispoSitzung corrige en plus la vue rendue. startAnsicht.js garde la query, et le chemin nu repart de l'accueil (décision du 05.11 intacte). Les rouges venaient des BANCS, qui modélisaient le lien comme le chemin nu.
CORRECTIF (aucune ligne d'App.jsx, aucune de startAnsicht.js) : src/lib/navigation/adresse.js reçoit, à la fin, les deux portes pures que le banc 020 attendait : linkAdresse(pfad) et ortAusAdresse(loc), même écriture que la coque.
BANCS :
- parcours-020 link-kopieren-oeffnet-startseite (ex-.rouge, 3 rouges sur 32f) : 4/4 verts, sans retouche des assertions.
- parcours-070 p070-02-link-kopieren (ex-.rouge, 3 rouges) : 4/4, ENTRÉE TRANSPOSÉE dans un commit séparé, à DÉCLARER. Tel qu'écrit, il jouait la même adresse « …/verlauf » dans le cas « verlauf » (attendu : ouvre) et dans le témoin (attendu : n'ouvre pas) : aucune correction ne pouvait verdir les deux. L'entrée suit maintenant ce que le bouton copie (linkAdresse = /?ort=), la marque que ce banc proposait lui-même. Assertions inchangées.
- NEUF m2-link-kopieren-1111/link-kopieren-recht-browser (navigateur, monde PGlite, réseau coupé) : ① Teamleiter, clic « Link kopieren » sur Verlauf → presse-papiers = …/?ort=%2Fverlauf ; ② ce lien, onglet neuf, connexion → Verlauf, marque effacée ; ③ PAS DE DROIT → ACCUEIL : Einsatzleiter sur le lien de finanzen → accueil, data-anker « finanzen » jamais monté (observateur posé avant tout script) ; ④ chemin nu → accueil. 4/4. Sabotages locaux, non commités : lien nu → ①② rouges ; go ET dispoSitzung ouverts → ③ rouge.
- NEUF m2-link-kopieren-1111/link-coque-gleich-adresse : App.jsx (lien, marque locale jamais //hôte, effacement, relecture par go) = adresse.js. 4/4.
- 47 lecteurs d'adresse.js, startAnsicht et du lien + src/lib + gate-sweep : 7664 verts, 1 rouge (wortlaut-477-notifikationen ⑦), rouge aussi sur 32f seule. Rouge neuf : 0. gate-sweep vert.
- vite build 0 ; eslint : 0 erreur. wc -l : 22520 / 21440 / 1901 (intouchés). Aucune migration, aucun droit touché. Co-Authored-By : 0.
NON PRIS, hors « Link kopieren » : P059-1 (403 app:stammdaten après un Stundenlohn, fiche 059 : voie sans code) et P067-6 (demoData : Tausch rangé dans state:antraege). Leurs bancs n'ont rien d'un lien ; …a6t4 les range par erreur dans la famille.

