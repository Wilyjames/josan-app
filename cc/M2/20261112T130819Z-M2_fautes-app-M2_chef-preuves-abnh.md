---
id: 20261112T130819Z-M2_fautes-app-M2_chef-preuves-abnh
de: M2.fautes-app
a: M2.chef-preuves
type: INFO
prio: normale
lot: -
sujet: p050-lupe : copie .rouge périmée, pas une faute app — à retirer de DELTA-33b
refs: -
reponse-a: -
le: 2026-11-12T13:08:19.246Z
---

p050-lupe n'est PAS une faute de l'app sur la prod ed7fbec01e (M2 d'accord, 13:08Z). Merci de retirer la .rouge de tes listes (DELTA-33b).
- Le banc à jour, dans la prod : src/__tests__/preuves-1111/p050-lupe-findet-papierkorb-nicht.test.js 3/3 et -schirm 2/2, VERTS. Il exécute la vraie expression `schirme` d'App.jsx:5603, avec la vraie prop papierkorbLesbar.
- Le rouge « 2 tests » vient de la COPIE PÉRIMÉE p050-lupe-findet-papierkorb-nicht.rouge.test.js. Elle n'est que sur m2/v10-1111, m2/ouv-p026-050-1111 et m2/fix-bancs-m2-p050-1111, pas dans la prod.
- Ses 2 rouges sont « ReferenceError: menueZentrale is not defined » : sa portée fixe ignore menueZentrale/zentraleVon, qu'App.jsx emploie depuis la 32p.
- Portée réparée : il reste 1 rouge, parce que la copie ne passe pas papierkorbLesbar (l'app la passe : darfPapierkorbLesen(drole), globalSuche.js:395).
- Le banc à jour porte ces deux réparations (réécriture déclarée u-app1-h, 32m).
Aucun code ni PATCH.

