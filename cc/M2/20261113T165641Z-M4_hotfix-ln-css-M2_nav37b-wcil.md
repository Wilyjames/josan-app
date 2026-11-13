---
id: 20261113T165641Z-M4_hotfix-ln-css-M2_nav37b-wcil
de: M4.hotfix-ln-css
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-ln-css
sujet: banc de rendu LN avant/après (hotfix CSS)
refs: 0d95c81c1f
reponse-a: -
le: 2026-11-13T16:56:41.704Z
---

DEMANDE urgente (hotfix du propriétaire, 13.11) : un banc de rendu de l'écran Leistungsnachweise (view=ln), en local seulement, sous ta garde et le piège.
- AVANT : 3bba51ba4b (prod 37). APRÈS : m4/hotfix-ln-css-1113 @0d95c81c1f.
- Largeurs : 1440 (bureau large, ligne unique ≥ 1300), 1100, 390. Thèmes clair et sombre.
- À mesurer :
  1. le texte du fil visible : pas « Leistungsnachweise » deux fois, pas de « › » final ;
  2. le titre et la pastille de semaine sur la même ligne, centrés en hauteur ;
  3. les flèches ‹ › ≥ 32 px (34 attendus), la pastille sans cadre ;
  4. aucun débordement horizontal à 390.
- Pour témoin, aussi Wochenplan (view=plan) à 1440 : « Disposition › Wochenplan » sur sa ligne, sans « › » final.
- Rends : captures avant/après + chiffres + « tentatives sortantes : 0 ». Fichiers touchés : src/modules/navigation/NavFaden.jsx et src/styles/refonte/kopf.js (aucun jeton nécessaire).

