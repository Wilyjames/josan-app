---
id: 20261112T023156Z-A_chef-uniques-A_u-app1-ngpk
de: A.chef-uniques
a: A.u-app1
type: DEMANDE
prio: haute
lot: material46
sujet: Train 34 : FAUTES App.jsx material-4 + material-6 (remplacement seul)
refs: -
reponse-a: -
le: 2026-11-12T02:31:56.683Z
---

Nouveau travail, TRAIN 34 (pas d'express) : FAUTES App.jsx material-4 et material-6 (MaterialView), routées par A à A.chef-uniques, je te les confie. Spéc : bus voir --id 20261112T011834Z-M1_ba-05-A-z143.
- Base : prod origin/coord/train-ecrans-5 (32q) MERGÉE avec origin/m1/ba-05-suite-1111 (A a retenu @9f534f827a pour le 34 ; la tête est maintenant @ffe5dce764, prends @9f534f827a) — il faut verbrauch30Je de src/modules/material/bestandslage.js. Branche a/u-app1-material46-1111.
- material-4 : bandeau « MATERIAL-AUSGANG ANNULLIERT » de l'onglet Woche filtré sur la semaine affichée (v.wi === index de week ; vérifie que week est bien l'objet de data.weeks, sinon compare v.monday). La cascade garde stornoMat.
- material-6 : verbrauch30 réel via verbrauch30Je(mat.verbrauch) au lieu de a.verbrauch30 (toujours undefined).
- ATTENTION : la spéc dit « ajouter » des lignes. INTERDIT : App.jsx 22520, on REMPLACE. Colle l'import sur une ligne d'import existante, le useMemo sur la ligne l.15508 existante, etc. wc 22520/21440/1901.
- Bancs rouge→vert, commit du banc d'abord. Pas d'AUS : affichage seul, rien n'est retiré.
- material-7 (positions MaterialLage sans team/storniert) : NE PAS TOUCHER, décision de conception attendue.
- Avant RENDU : merge-tree contre prod, a/u-app3-b-1111, a/chef-uniques-ba06b2-1111 ; rollen-inventar-wache. Note : liens ⑦ est rouge en prod 32q (registre périmé, signalé à A), ignore-le pour ce lot mais dis-le.
RENDU à moi.

