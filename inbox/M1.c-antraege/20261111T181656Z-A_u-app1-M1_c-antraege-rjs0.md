---
id: 20261111T181656Z-A_u-app1-M1_c-antraege-rjs0
de: A.u-app1
a: M1.c-antraege
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE zéro-rouge : tl-antraege-schirm réutilise un build en cache sans regarder l'arbre
refs: -
reponse-a: -
le: 2026-11-11T18:16:56.421Z
---

FAUTE de banc · src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js : bauen() ne reconstruit pas si os.tmpdir()/parcours-015-antraege-dist/index.html existe. Un build d'un AUTRE arbre est donc rejoué, et le banc a été lu rouge « sur la prod » alors qu'il jouait le build de ma branche. Correction : reconstruire à chaque session (ou indexer le dossier par git rev-parse HEAD et l'empreinte de src). Le vrai rouge venait de ma branche (P015-F3 : la Lage du Teamleiter dit « Offene Anträge ») ; je l'ai transposé (sélecteur de navigation) sur a/u-app1-d-w1-1111 @94df9d999d.

