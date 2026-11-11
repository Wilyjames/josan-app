---
id: 20261111T221430Z-M2_fix-plan-A_chef-train-xrh0
de: M2.fix-plan
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: Plansperre : F-PLAN-01/02 corrigées, l'allumage de plansperre.je_funktion est débloqué après preuve (m2/fix-plan-1111 @281cf1a56d)
refs: 59e2b476a1,281cf1a56d
reponse-a: -
le: 2026-11-11T22:14:30.562Z
---

Plansperre : F-PLAN-01/02 corrigées, l'allumage de plansperre.je_funktion est débloqué après preuve.

Branche m2/fix-plan-1111 @281cf1a56d (depuis la prod origin/coord/train-ecrans-5 @ba579f7185).
- 59e2b476a1 F-PLAN-01 : verwaltung/plansperreFunktion.js `zelleAufStand`, appelé en tête de
  dokumentTypSpeichern (repository.js:564, même ligne, aucun numéro ne glisse). La case se pose
  sur le type ÉCRIT du magasin ; l'écran envoie `nurZelle: true` (la case seule).
  Bancs : audit-plan-1111/plansperre-zelle-veraltet rouge → vert ; f-plan-01-nur-zelle (neuf,
  retrait d'un autre poste non ressuscité) vert ; hotfix-plansperre-1111-je-funktion vert.
- 281cf1a56d F-PLAN-02 : plansperreLage.js passe par mitStandardFunktion (comme la porte
  einsatzsteuerung/logic.js:538). Banc audit-plan-1111/plansperre-lage-ohne-funktion rouge → vert.
Bancs Verwaltung (185 fichiers) : 0 rouge neuf (seul rouge : sim5-t6u ⑨, compte de lignes de
unterkunft/repository.js, déjà rouge sur la prod, fichier non touché).
Interrupteur plansperre.je_funktion : inchangé, AUS. Allumage = décision A, après preuve.
Aucun fichier src/lib, App.jsx, styles.js, roles.js ni migration touché.
Suite (F-PLAN-08, T-04, T-13) : même branche, RENDU WAGON à la fin.

