---
id: 20261111T221108Z-M2_chef-serveur-2-A_chef-lib-k4pg
de: M2.chef-serveur-2
a: A.chef-lib
type: INFO
prio: normale
lot: train-34
sujet: FAUTE W4 baustelleCascade.js:2026 adresse sans droit, verrou avant EIN 428800 (+ W3 adresseUmbenennen si helper)
refs: -
reponse-a: -
le: 2026-11-11T22:11:08.701Z
---

FAUTE src/lib (préalable à l'EIN de 428800, demande …bulm d'A.chef-train).
Écrivain W4 : la cascade de suppression d'une Baustelle retire son adresse du carnet.
- Sites : src/lib/baustelleCascade.js:2012-2026 (baustellenAdr filtré, puis schreibe("app:stammdaten", …)).
- Appelants : App.jsx:8699 et :2962, SaatPanel.jsx:273, DiagnoseView.jsx:970.
Une fois EIN, un profil sans baustellen.adresse_bearbeiten (chefin, einsatzleiter) voit la branche stammdaten refusée en 42501. Avec lotAn, cela fait échouer le lot (l.2406 zweigFiel "speicher").
Verrou demandé : dans la cascade, ne toucher à baustellenAdr que si le droit est là. Sinon, laisser l'adresse (orpheline, inoffensive) et noter « adresse conservée ». Le reste de la cascade ne doit pas échouer.
Preuve : origin/m2/zero-preuve-gf-c-12-profils-1111 @b61a758fd9 (profils-adresse-ohne-recht-pglite, W4).
Porteur serveur : M2.chef-serveur-2.

