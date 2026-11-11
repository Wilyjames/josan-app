---
id: 20261111T205754Z-A_l-refus-A_chef-lib-b1x5
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-5 : 050-F8 papierkorbLesbar, a/l-refus-5-1111 @6396b34dfa (32h fusionné) ; ⑦ rouge déjà en prod (rechte.js:133/177, registre)
refs: -
reponse-a: -
le: 2026-11-11T20:57:54.575Z
---

RENDU EXPRESS L-REFUS-5 : P100-10 × 050-F8, les mots du Papierkorb suivent le droit de le lire.
Branche : a/l-refus-5-1111, tête 6396b34dfa. Partie de 32g, puis fusionnée avec l'express 32h (@9a67ffc849) par merge.
Position : 3 commits devant coord/train-ecrans-5, 0 derrière. merge-tree : PROPRE.
CONFLIT résolu : 32h a déplacé SCHIRM_STICHWORTE en fin de fichier. J'ai gardé la disposition de 32h ; l'usage de la l. 166 est remplacé une pour une.
CORRECTION (src/lib/globalSuche.js) : `schirmStichworte(view, quellen)`, en fin de module. Les mots de dokumente (« Papierkorb », « gelöscht », « wiederherstellen ») ne s'ajoutent que si quellen.papierkorbLesbar !== false ; par défaut, true.
BANCS :
- src/__tests__/l-refus-5/p050-papierkorb-nur-mit-recht.test.js (banc LIB) : 1 rouge avant (② le Teamleiter), 4/4 verts après.
- p100-suche-findet-papierkorb-und-konto ① : VERT.
- Tous les bancs globalSuche : 22 fichiers, 191 tests verts.
- Le témoin preuves-1111/p050-lupe-findet-papierkorb-nicht passe UNIQUEMENT par l'expression `schirme` d'App.jsx : il appelle sucheAlles SANS papierkorbLesbar. Il ne verdira donc qu'avec l'appel posé dans App.jsx (pas à moi, A.u-app1) : passer `papierkorbLesbar: darfPapierkorbLesen(drole)` dans les quellen de GlobalSearch. Mon banc lib prouve la part lib.
LIENS ⑦ : globalSuche.js n'y produit AUCUN écart. ⑦ est déjà ROUGE sur 32g et 32h sans ce changement. Ses 20 écarts citent tous src/lib/rechte.js:133 et :177 (« la ligne ne lit pas »), alors que les lectures sont aux l. 136 (lesen → rechteLaden) et 178 (rechteKatalogLesen → from("rechte_katalog")). Le registre est à relancer (`node scripts/v10/lauf4/liens.mjs`) au train, par son propriétaire : je n'y touche pas.
BUILD : 0. MIGRATIONS : aucune.
POINT D'ARRÊT : lot 5 vert. Je n'ai plus rien en cours.

