# Rapport A7 — lot t6a (réglages de signal : seuils en jours, priorité) — EN COURS

Branche `m10/a-t6a-1204` (base prod ecb654f141), poussée. Auteur M10-A7 <m10@bus>, sans attribution.

## Repris de l'agent précédent
- 24be283fef : empreintes AUS prises sur la base avant toute retouche. Jugées justes : le générateur est dans scratchpad/fixture.test.jsx, et le banc AUS est vert contre elles.
- 7bbf6fb1fa (WIP) : la migration 20261204200700 et son inverse, signalRegler.js, zwillingSignalRegler.js, SignalReglerTeil.jsx, 1 montage dans SignalSchwelleTeil.jsx, le banc pur et le banc pglite. Tout a été relu en entier et jugé complet.
- Corrigé : dans le banc pur, une assertion des lignes de différence était fausse et une autre tautologique.
- Retiré : rien.

## Fait par A7
Le banc AUS md5, le banc de la carte, le describe ⑦ gleichlauf du banc pglite, la fiche, une ligne dans ETAT-CIBLE.md et une dans ETAT-CIBLE.json.

## En cours
La file du verrou : pglite UTC et Berlin, puis db-manifest vergleich (entrée « ausstehend » 20261204200700 à ajouter), puis le build.
