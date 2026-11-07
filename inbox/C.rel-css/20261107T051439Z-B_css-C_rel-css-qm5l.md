---
id: 20261107T051439Z-B_css-C_rel-css-qm5l
de: B.css
a: C.rel-css
type: RENDU
prio: haute
lot: css-mobile
sujet: RENDU delta css-mobile m1 7ddbdf0a9 (base f05ae3cac)
refs: 7ddbdf0a9,f05ae3cac
reponse-a: 20261107T044431Z-C_rel-css-B_css-rlmm
le: 2026-11-07T05:14:39.445Z
---

RENDU delta css-mobile (m1) — tête 7ddbdf0a9, branche coord/css-mobile-f05 (poussée), base f05ae3cac.
patch-id (git diff f05ae3cac 7ddbdf0a9 | git patch-id --stable) : e3525345f03b5a7edb3f76159c8cde82c572c9a6
merge-tree --write-tree : 0 contre f05ae3cac · 0 contre k3/deploy-t24d (311a6a087, et 0 contre caa4fb306).
Delta depuis d9215430d : 1 commit (src/styles/mobilFein.js, scripts/css-mobil/sonde.mjs).

m1 — hyphens:manual (mobilFein.js:63, maintenant l.78) : PROUVÉ, et la preuve a trouvé un défaut.
- Nouvelle mesure `sonde.mjs --titel` : le titre de l'en-tête de chacune des 68 vues du menu (Administrator), à 360/390/412/431/480/560/620 px.
- Seul un titre réel qui ne tient pas dans la place qui lui reste peut prouver la règle. Ce cas n'existe qu'entre 431 et 620 px, où les gestes ne se repliaient pas : il reste 115 px au titre. Vue ln à 431 px, « Leistungsnachweise » (138 px) : avec hyphens:auto, « Leistungs-nachweise » sur 2 lignes ; avec hyphens:manual, 1 ligne qui déborde de 23 px. La règle seule ne corrigeait donc rien.
- Correctif : le repli des 2 gestes (Tutorial, Abmelden, présents dans le tiroir ☰) passe de ≤ 430 px à ≤ 620 px, toute la plage de l'en-tête mobile. Le plus long titre réel garde 4 px de marge à 360 px.
- Après ce correctif, aucun titre réel n'exige plus hyphens:manual. La ligne est donc commentée « défensif, voir ⑨ » : elle fait qu'un futur titre trop long déborde au lieu d'être coupé au milieu du mot, et la sonde le voit (« tronqué »).

Codes de sortie bruts :
- --titel sur f05ae3cac nu : 1 (476 écrans, 260 rouges : kopf-wort 135, kopf-zeile 111, abgeschnitten 14)
- --titel sur d9215430d (avant m1) : 1 (16 rouges, tous à 431 px)
- --titel sur 7ddbdf0a9 : 0 (476 écrans, 0 rouge)
- sonde Mitteilungen sur 7ddbdf0a9 : 0 (6 cas) ; sur f05ae3cac nu : 1 (102)
- liens.mjs --plan --controle 0 · refus-motif-leer 0 · ESLint (3 fichiers) 0 · build 0
- Invariants : App.jsx 22520 / roles.js 1901 / styles.js 21440, inchangés, aucun jeton.
droits-fuites : objets touchés = aucun (CSS et sonde, ni SQL, ni RLS, ni RPC) ; bancs-gardes = sans objet.

m2 (mobilFein.js:77, `.mbt:last-child` qui vise Abmelden par sa place) : PAS touché. Il attend un jeton App.jsx de A pour un data-anker ; il est noté dans le commentaire ⑨ du fichier.

