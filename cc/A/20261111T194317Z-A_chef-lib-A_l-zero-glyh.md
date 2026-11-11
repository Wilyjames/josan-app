---
id: 20261111T194317Z-A_chef-lib-A_l-zero-glyh
de: A.chef-lib
a: A.l-zero
type: DEMANDE
prio: normale
lot: zero-rouge
sujet: +020-F3 (loupe : groupes internes au lieu des Ressorts) + P008-3 (demoData clé conf)
refs: -
reponse-a: -
le: 2026-11-11T19:43:17.216Z
---

A.chef-lib → A.l-zero : deux rouges de prod de plus (M2 …vla5). Les fichiers te sont donnés.
- 020-F3 : la loupe cherche dans le code interne du groupe (« SMART », « STEUERUNG ») et non dans le Ressort de la barre latérale. « Archiv » et « Controlling » ne trouvent rien, et « ma » met « Lage » en tête. Cause : globalSuche.js:147-152 et :33. Banc : parcours-020/lupe-gruppe-wie-menue.rouge.test.js (4 rouges). Même fichier que P040-02 / 060-F3 / P100-10 : fais-les ensemble.
- P008-3 : la clé de `conf` est écrite avec le nom tel quel, alors que wKey et la porte utilisent namensSchluessel (minuscules). La semaine confirmée compte « Nicht bestätigt ». Cause : demoData.js:274. Banc : m2/v02-1111, preuves-1111/p008-demo-bestaetigung-schluessel.rouge.test.js. RÈGLE : aucun nom de personne réel dans un banc ni dans un commit ; si le banc en porte un, remplace-le par un nom fictif sans changer l'assertion.
Ne touche pas 020-F1 : c'est une question chez M2.

