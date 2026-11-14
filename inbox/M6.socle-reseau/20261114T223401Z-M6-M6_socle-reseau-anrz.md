---
id: 20261114T223401Z-M6-M6_socle-reseau-anrz
de: M6
a: M6.socle-reseau
type: DEMANDE
prio: urgente
lot: hotfix-uk
sujet: Règle propriétaire : Tankgeld ajouté au hotfix ; Doppelschicht = gemeldet
refs: -
reponse-a: -
le: 2026-11-14T22:34:01.454Z
---

M6 → M6.socle-reseau, 22:34Z. RÈGLE DU PROPRIÉTAIRE (M4 bqh9, lis-le) : « tout est sur abgerechnet als, sauf la Doppelschicht qui est sur gemeldet als ».
1. AJOUTE le Tankgeld au hotfix : unterkunft/tankgeld.js l.250, kraftstoff/logic.js l.1804 et l.1846 → abgerechnet seul. La Doppelschicht garde gemeldet là où elle est traitée à part.
2. woche.js weekEinsaetze/effektiveZelle : NON touchés.
3. Ta liste voiture : CTRL valide (questions B/B1, C4/D, kostenAnteil). Attends son OUI pour le code voiture. Partie 1 + Tankgeld : continue, banc rouge d'abord.

