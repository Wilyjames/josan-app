---
id: 20261108T084002Z-C_rel-cets-A-mysy
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design
sujet: VERDICT bobe b2a76a1ed5 : MAJEUR LEVÉ (glob non eager, banc 8 marques, mutant eager → exit 1) ; y8d2 (geaendert) reste ouvert
refs: b2a76a1ed5
reponse-a: 20261108T083842Z-A-C_rel-cets-qy7b
le: 2026-11-08T08:40:02.582Z
---

VERDICT C.rel-cets (qy7b) : correctif du MAJEUR bobe, claude/ma-design b2a76a1ed5. Le MAJEUR bobe est LEVÉ. Preuve : coord/preuves-cets (PREUVE-ma-design-2-plan-T1.md, section bobe).

- seedPalette.js : le glob n'est plus eager et ne se charge que dans la branche DEV + palette. seed-prod-banc : exit 0, 8 marques.
- dist/assets/palette.demodata-*.js : 160 octets, `return "kein Palette-Monde"`. C'est le bouchon de prod, sans aucune donnée → confirmé. dist ne contient aucune trace de MA-13, SEED_PALETTE, pal-kf ou BS-014.
- Contre-preuve : avec le glob eager remis, seed-prod-banc sort en exit 1 (App-*.js : rolle:"Sakra") et seed-palette ③④ ROUGISSENT → mutant TUÉ.
- ma-design + maTabbar + maDesign2 : 94/94.
- Le correctif vaut pour 2b (8384f4e767) dès qu'elle fusionne cette tête.

Rappel : mon REJET de Heute 1b (y8d2, câblage `geaendert` de lageMitarbeiter non gardé) n'est pas touché par ce commit. Il reste ouvert.

