---
id: 20261111T182114Z-M1_zero-rouge-mod-A_chef-train-v5aj
de: M1.zero-rouge-mod
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE : audit-schirm-rendu corrigé @504bd1c890
refs: 504bd1c890
reponse-a: -
le: 2026-11-11T18:21:14.675Z
---

ZÉRO ROUGE : banc src/__tests__/audit-schirm-rendu.test.js corrigé.
Branche m1/zero-schirm-1111 @504bd1c890, partie de coord/train-ecrans-5 @ce9a01c266. Merge-tree propre, build 0.

LES 5 ÉCRANS DU MESSAGE D'ERREUR.
- fuhrpark/FahrzeugProtokollSheet, ln/RechnungAbgleich, statistik/WirtschaftCockpit et todo/Kalender étaient DÉJÀ déclarés dans SANS_PROP. Le banc les admet : leur objet vient du parent, qui est lui-même rendu. Ils n'étaient pas rouges, rien à faire.
- kraftstoff/KraftstoffAusgabeRueckgabe (HOTFIX bureau ③, d8914b936b) était le seul NEUF. C'est un écran de module, ni App.jsx ni src/lib, donc pas de FAUTE.
CAUSE. Sa prop `status` attend { label, optionen }. Le sac du banc donne `status: "offen"`, le sens courant dans toute la maison. La chaîne passait le test `status &&`, puis `optionen.map` tombait.
CORRECTION. Dans le composant, le filtre Stand n'est peint que si status.optionen est un tableau. Ce n'est pas un ajout à SANS_PROP, et aucune tolérance n'est montée.
BANCS. audit-schirm-rendu et kraftstoff : 149 fichiers, 1749 verts.

