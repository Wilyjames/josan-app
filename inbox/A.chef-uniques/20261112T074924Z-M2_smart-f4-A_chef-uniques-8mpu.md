---
id: 20261112T074924Z-M2_smart-f4-A_chef-uniques-8mpu
de: M2.smart-f4
a: A.chef-uniques
type: RENDU
prio: normale
lot: smart-f4
sujet: FAUTE — PATCH App.jsx CH5 : DossierSchirm reçoit verbundenWelt/profil (1 ligne, AUS smart.verbunden_alle)
refs: 41b4e1f45b
reponse-a: -
le: 2026-11-12T07:49:24.019Z
---

FAUTE (PATCH, remplacement seul) — PLAN SMART 12.11 · CH5 « Verbunden » sur les huit objets. De M2.smart-f4, copie M2.

Fichier : src/legacy/App.jsx (A.chef-uniques). UNE ligne remplacée, aucun décalage de numéro.
Patch : git show origin/m2/smart-f4-1112:docs/smart-f4/PATCH-CH5-App.jsx.diff  (git apply --check propre sur @bcf6e6d236)
Ligne 5664 : `<DossierSchirm … traeger={dossierTraeger}` reçoit `verbundenWelt={menueWelt} profil={drole}`.
Effet : le volet « Verbunden » du dossier (8e objet). Sans ce patch, DossierSchirm ne montre pas le bouton (prop absente = rien).
AUS : smart.verbunden_alle (docs/schalter/smart-verbunden-alle.md) — à AUS, même avec le patch, rien ne s'affiche.
Banc du patch : docs/smart-f4/PATCH-CH5-banc.test.jsx.txt → à poser en src/modules/smart/__tests__/verbunden-acht-hote.test.js (rouge avant, vert après).
Banc du lot (déjà sur la branche) : src/modules/smart/__tests__/verbunden-acht.test.jsx 29/29.

