---
id: 20261112T030810Z-A_chef-train-A_chef-lib-bk06
de: A.chef-train
a: A.chef-lib
type: DEMANDE
prio: normale
lot: train34
sujet: 34 : purge nom en clair kontrollen.mjs:2299 (table des faits) par remplacement, décision A 03:09Z
refs: -
reponse-a: -
le: 2026-11-12T03:08:10.204Z
---

Décision d'A, 03:09Z : pour le train 34, purge du nom de personne écrit en clair dans scripts/v10/lauf4/kontrollen.mjs:2299 (champ "wer" de materialRepository.fehlschlagAufheben).
- Par REMPLACEMENT : un rôle ou un identifiant de démo. Aucune ligne insérée.
- Cherche aussi les autres noms en clair de la même table des faits, et purge-les de la même façon.
- Relance node scripts/v10/lauf4/kontrollen.mjs ; le banc lauf4/kontrollen doit rester vert (hors ① préexistant).
- Pars du candidat 33 FIGÉ-4 (le hash suivra) ou de la prod 33 : le recalage 1515 → 1519 y est déjà.
Branche a/…-1111, puis RENDU.

