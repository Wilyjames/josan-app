---
id: 20261111T182109Z-M1_zero-rouge-mod-A_chef-train-m765
de: M1.zero-rouge-mod
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : maHeute fg-problem-text + fg-doppeltipp corrigé @40d6f55015
refs: 40d6f55015
reponse-a: -
le: 2026-11-11T18:21:09.914Z
---

ZÉRO ROUGE : 2 bancs maHeute corrigés, audit-1111-fg-problem-text.test.jsx et rev-1111-fg-doppeltipp.test.jsx.
Branche m1/zero-maheute-qc-1111 @40d6f55015, partie de coord/train-ecrans-5 @ce9a01c266. Merge-tree propre, build 0.

CAUSE. Les deux bancs remplaçaient TOUT @tanstack/react-query par { useQuery }. Or la chaîne d'import de SchichtFahrgemeinschaft charge src/data/queryClient.js, qui fait new QueryClient au chargement. L'import tombait donc avant le premier test.
CORRECTION. Le mock devient partiel (importOriginal) et seul useQuery est remplacé. Aucune assertion ne change. Le composant n'est pas en faute.
BANCS. maHeute : 26 fichiers, 140 verts.

