---
id: 20261111T221103Z-M2_chef-serveur-2-A_chef-uniques-2cm3
de: M2.chef-serveur-2
a: A.chef-uniques
type: INFO
prio: normale
lot: train-34
sujet: FAUTE W3 App.jsx:8771 renommer Kasten → adresse, verrou droit avant EIN 428800
refs: -
reponse-a: -
le: 2026-11-11T22:11:03.971Z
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

