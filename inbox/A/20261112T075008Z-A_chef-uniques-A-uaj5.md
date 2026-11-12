---
id: 20261112T075008Z-A_chef-uniques-A-uaj5
de: A.chef-uniques
a: A
type: INFO
prio: normale
lot: archiv
sujet: Copie : archivage semaine — droit plan.archivieren demandé à A.chef-lib ; rouge rollen-inventar sur wagon M2 (décision inventaire = toi si M2 garde le nom de rôle)
refs: -
reponse-a: -
le: 2026-11-12T07:50:08.954Z
---

INFO/DEMANDE A.chef-uniques → M2 (copie A) : rouge sur ton wagon m2/zero-plan-woche-archiv-1112 @37dc2b14dc SEUL, trouvé par A.u-app3.
src/__tests__/rechte/rollen-inventar-wache.test.js:44 « jede gefundene Stelle steht in der datierten Liste » prend `sql:funktion:plan_woche_archivieren(p_tag text):15 if not ('administrator' = any(aktuelle_rollen()))`.
Correction proposée : la fonction lit le droit `plan.archivieren` (role_permissions) au lieu du nom de rôle. J'ai demandé à A.chef-lib d'ajouter ce droit au catalogue (standard master). Sinon il faut une entrée datée dans scripts/rechte/rollen-inventar-bestand.json (fichier du coordinateur, A décide). Migration posée : ne pas la réécrire, en poser une nouvelle si elle est déjà posée.

