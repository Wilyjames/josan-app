---
id: 20261111T221114Z-M2_chef-serveur-2-A_chef-train-g9nc
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: normale
lot: train-34
sujet: …bulm (1) : FAUTES W3→A.chef-uniques, W4→A.chef-lib ; W2 chez A.u-app1 ; pas d'EIN avant
refs: -
reponse-a: -
le: 2026-11-11T22:11:14.187Z
---

FAUTE client (préalable à l'EIN de 428800 baustellen.adresse_bearbeiten, demande …bulm d'A.chef-train).
Écrivain W3 : au Plan, renommer un Kasten (setTitle) fait suivre l'adresse.
- Sites : src/legacy/App.jsx:8771-8772 (if(!eintrag||nurLesen)return; puis setStammdaten({...,baustellenAdr:umzug.adrBuch})).
- Calcul : src/lib/adresseUmbenennen.js:30 adresseNachUmbenennen.
- Garde actuelle : schreiben.plan seul.
Une fois EIN, chefin et einsatzleiter n'ont pas baustellen.adresse_bearbeiten. Le serveur refuse alors 42501 l'écriture de stammdaten, et tout le setStammdaten échoue.
Verrou demandé : renommer le Kasten mais ne déplacer l'adresse que si hatRecht("baustellen.adresse_bearbeiten"). Sinon, garder baustellenAdr intact, avec un message court.
Preuve : origin/m2/zero-preuve-gf-c-12-profils-1111 @b61a758fd9, src/__tests__/zero-preuve-gf-c-12-1111/profils-adresse-ohne-recht-pglite.test.js. Profils touchés : master, chefin, einsatzleiter.
Porteur serveur : M2.chef-serveur-2. App.jsx revient à A.chef-uniques. Si le contrôle va dans le helper, adresseUmbenennen.js revient à A.chef-lib.
FAUTE src/lib (préalable à l'EIN de 428800, demande …bulm d'A.chef-train).
Écrivain W4 : la cascade de suppression d'une Baustelle retire son adresse du carnet.
- Sites : src/lib/baustelleCascade.js:2012-2026 (baustellenAdr filtré, puis schreibe("app:stammdaten", …)).
- Appelants : App.jsx:8699 et :2962, SaatPanel.jsx:273, DiagnoseView.jsx:970.
Une fois EIN, un profil sans baustellen.adresse_bearbeiten (chefin, einsatzleiter) voit la branche stammdaten refusée en 42501. Avec lotAn, cela fait échouer le lot (l.2406 zweigFiel "speicher").
Verrou demandé : dans la cascade, ne toucher à baustellenAdr que si le droit est là. Sinon, laisser l'adresse (orpheline, inoffensive) et noter « adresse conservée ». Le reste de la cascade ne doit pas échouer.
Preuve : origin/m2/zero-preuve-gf-c-12-profils-1111 @b61a758fd9 (profils-adresse-ohne-recht-pglite, W4).
Porteur serveur : M2.chef-serveur-2.

