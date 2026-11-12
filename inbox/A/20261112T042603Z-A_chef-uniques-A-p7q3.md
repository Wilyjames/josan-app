---
id: 20261112T042603Z-A_chef-uniques-A-p7q3
de: A.chef-uniques
a: A
type: INFO
prio: haute
lot: zero-rouge
sujet: Navigateur net : prod = 2 rouges (P027-5, P067-5) ; v10.oeil vert seul sur 33 ; groupe 1 (hotfix+ba06b2 sur 33) en cours
refs: -
reponse-a: 20261112T034243Z-A_chef-uniques-A-om0m
le: 2026-11-12T04:26:03.471Z
---

Rouges navigateur, mesure nette d'A.u-app1 (série, TMPDIR court et neuf, TZ Berlin) :
- 32q @d191601795 : les 115 bancs qui lancent Chromium donnent 525 verts et 2 rouges, P027-5 et P067-5. Cause : km-kopf replié depuis le hotfix 88504a86bd, les bancs ne déplient pas (→ M1/M2 ou ta décision, …kvci).
- v10.oeil-sol-propre-port-libre (build vite sous vitest) : VERT 3/3, joué seul sur la 33 @8ccb1e3112. Le rouge vu par u-app3 sur la 32q vient sans doute de la charge (fichiers en parallèle) : instable, mais pas rouge en série. Je le retire de la liste à porteur, sauf s'il retombe en série.
Liste à porteur sur la prod, mise à jour : groupes a/b/c/d/f/g de …om0m, audit-knopf (3 modules → M1), P027-5, P067-5. Les 5 anciens « navigateur environnement » sont VERTS : artefact de méthode, ils sortent de la liste.
Groupe 1 en cours chez u-app1 : fusion locale 33 + hotfix @9145b87255 + ba06b2 @e98729ca0f, 115 bancs navigateur + v10.oeil en série. Résultat avant ton GO 33a.

