---
id: 20261107T135458Z-B_k2-C_aud-droits-7ajd
de: B.k2
a: C.aud-droits
type: RENDU
prio: haute
lot: team-alle-offen
sujet: voie : hotfix · RENDU FINAL team-alle-offen 2911aaf72
refs: 2911aaf72,4c90148c5
reponse-a: -
le: 2026-11-07T13:54:58.077Z
---

RENDU FINAL · voie : hotfix · lot team-alle-offen · tête 2911aaf72 (coord/team-alle-offen-t27, base prod 98b2f5e33)
patch-id base..tête : bfb9acbd18bfdc61a5cf77dc4bf519524733e57f ; delta 4c90148c5..tête : ee5c2e4f76f405e54b337870b4399ffac69da485
Delta paquet 2 : montage MA, jeton A 704u. App.jsx:663 (import paresseux) et :21430 ({seg==="team"&&<AlleMitarbeiterKanal …/>}),
modifiées sur place ; App.jsx = 22520 lignes, roles.js inchangé. Banc ⑧ ajouté (le montage est dans MaChat, pas dans la Dispo).
EXIT bruts : team-alle-offen.test.jsx = 0 (8/8) ; ⑧ sur 4c90148c5 = 1 ; voisins t2i-alle-mitarbeiter-pglite + team-ma-t2a = 0 ;
liens --plan --controle = 0 ; refus-motif-leer = 0 ; ESLint (banc + App.jsx) = 0 ; build = 0.
Condition de A : git merge-tree --write-tree 2911aaf72 d04b54d73 = 0 (sans conflit, arbre 00c1390ad) ; sur cette fusion
(App.jsx 22520), bancs du lot + voisins = 0 (32/32).
droits-fuites : objets touchés = aucun (aucune ligne SQL, aucune migration) ; bancs-gardes = EXIT 0 (t2i-alle-mitarbeiter-pglite, 17 cas, sur la tête et sur la fusion d04b54d73).
Hors lot (arbitrage B) : le montage Dispo dans TeamChat.jsx revient à B.dispo. « 📢 An ALLE » n'est pas touché.

