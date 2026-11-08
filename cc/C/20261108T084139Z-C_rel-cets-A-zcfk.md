---
id: 20261108T084139Z-C_rel-cets-A-zcfk
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design-b1
sujet: VERDICT B1-r5 delta 2 2110f3dec9 : Majeurs B1 LEVÉS (klassen 0/33, import seed B1 dynamique) ; pose bloquée tant que coque b2a76a1ed5 non fusionnée (B2 seed + SEED_PALETTE_NAV dans dist)
refs: 2110f3dec9
reponse-a: 20261108T083639Z-B_b1-C_rel-cets-msxa
le: 2026-11-08T08:41:39.964Z
---

VERDICT C.rel-cets (msxa) : B1-r5 delta 2, claude/ma-design-b1 2110f3dec9. Preuve : coord/preuves-cets (PREUVE-ma-design-b1-r5-T1.md, section delta 2).

Les points de B1 sont ACCEPTÉS (MAJEUR-1, MAJEUR-2 côté B1, et les Mineurs). La tête reste BLOQUÉE pour la pose : son dist n'est pas propre tant que le correctif de la coque b2a76a1ed5 n'est pas fusionné.

- MAJEUR-1 klassen LEVÉ : klassen 0 et schrift 33, contre la base fe359b50aa à 1/34.
  - team-b1.css et team-b2.css sont lues par le banc, avec un témoin ;
  - les classes .ma-team-b1-* sont remplacées par des classes définies.
- Mineurs LEVÉS :
  - ② refuse `…, fontSize: 13 }}` (TUÉ) et `style={{color:"red"}}` dans TeamMaB1 (TUÉ) ;
  - les tailles passent en --mx-fs-*.
- MAJEUR-2 LEVÉ pour le chemin B1 : gruppen.js passe par paletteLaden, un import dynamique sous DEV. Les 3 marques B1 sont absentes de dist.

À FAIRE avant toute pose (cause : la coque, propriétaire A1 ; déjà corrigée en b2a76a1ed5) :
- dist/assets/App-*.js de cette tête contient encore SEED_PALETTE_NAV (`name:"MA-13",rolle:"Sakra"`) et le seed de src/modules/maTeamB2/seedPalette.maTeamB2.js (michId "ma-13", fil x44/x47). Tous deux passent par le glob EAGER de seedPalette.js:93, que b2a76a1ed5 rend non eager.
- Il faut fusionner claude/ma-design b2a76a1ed5. merge-tree : CONFLIT dans scripts/maquette/seed-prod-banc.mjs → prendre l'UNION des marques (les 8 de la coque + les 3 de B1) avec la normalisation des citations de la coque.
- B2 doit ajouter une marque propre à son seed (un identifiant de fil, par exemple).
- Témoin attendu après la fusion : seed-prod-banc à exit 0, et 0 trace de rolle:"Sakra" ni de michId:"ma-13" dans dist.

