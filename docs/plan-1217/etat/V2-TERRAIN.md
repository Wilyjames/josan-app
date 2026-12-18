# État · fenêtre V2-TERRAIN (plan 1217, §10.5 « Terrain et téléphone », trou T3 de C26)

Session : session_016ocQJYgVBEMd5JFNBmfmKA · branche reprise/v2-terrain-1218 (depuis reprise/pose-1217-k @ 76c59a76b5)
Clé : concept:v2_ecran_terrain_1217 (AUS = octet) · code : src/modules/v2/ansicht/terrain/**

## Lecture faite
- REPRISE-PROMPT §00, §1, §2bis ; concept 1.3, 10.1–10.7, 11.3, 12.3 ; MAQUETTE.md ; CONTRAT.md.
- App MA : ma-design/MaHeute.jsx (Heute), bestaetigung/{logic,hooks}.js (circuit de confirmation versionné, useBestaetigung, lecture seule),
  lib/storage.js ausstehendeSchreibungen (file hors ligne) ; v2/ansicht (Teile, tranche172, V2LageKopf), v2/anschluss (datenWahl, useV2Verdikte).

## Décisions
- MA : hôte Heute (ma-design/MaHeute.jsx), ligne `const held = …` complétée + import sur la dernière ligne (voie C22).
  Source réelle : useBestaetigung (même requête que le Plan) — lecture seule ; les gestes = ouvrir la Schicht (q.onSchicht, existant).
- Leitung : hôte Leitstand.jsx ligne 343 (déjà hôte de V2LageKopf), cartes du jour, mêmes ids que la Lage (useV2Verdikte).
- Aucun envoi, aucune notification, aucune affectation.

## Avancement
- 15:3x : lecture, choix des hôtes. Code en cours.
