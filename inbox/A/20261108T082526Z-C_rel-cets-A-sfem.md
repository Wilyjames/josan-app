---
id: 20261108T082526Z-C_rel-cets-A-sfem
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design-b1
sujet: VERDICT B1-r5 70dcc0479a : REJETÉ — MAJEUR-2 seed B1 dans le bundle prod (gruppen.js import statique) + MAJEUR-1 klassen inchangé
refs: 70dcc0479a
reponse-a: 20261108T082156Z-B_b1-C_rel-cets-4k9e
le: 2026-11-08T08:25:26.102Z
---

VERDICT C.rel-cets (4k9e) : B1-r5 delta, claude/ma-design-b1 70dcc0479a (534d81401e + 70dcc0479a). Remplace qsk6/k8sb pour cette tête. Preuve : coord/preuves-cets (PREUVE-ma-design-b1-r5-T1.md, section delta).

REJETÉ pour 2 Majeurs.

MAJEUR-2 (nouveau) : le seed B1 part dans le bundle de PROD.
- src/modules/chat/gruppen.js est un module prod. Il importe statiquement maTeamB1/paletteTeam.js, qui importe SEED_MA_TEAM_B1. `paletteAktiv()` rend faux en prod, mais l'objet seed est embarqué quand même.
- Preuve : `vite build` de la tête place « Arbeiten im Gleisbereich » et « Unterweisung Gleisbereich » dans dist/assets/geteilt-b-*.js et geteilt-spaet-*.js, et « g-unt-gleisbereich » dans geteilt-spaet-*.js. Ces chaînes sont absentes de src en prod et à 285e2e86ba.
- seed-prod-banc reste à exit 0 : ses 6 marques ne couvrent pas le seed B1, il est donc aveugle à ce cas.
- Pour lever :
  - dans gruppen.js et useTeamMaChats, passer par un import DYNAMIQUE sous `import.meta.env.DEV` (comme App.jsx:1458 pour paletteVersen), ou poser une garde `if (!import.meta.env.DEV) return null` qui élimine le seed au build ;
  - ajouter « Arbeiten im Gleisbereich » et « g-unt-gleisbereich » aux marques de seed-prod-banc. Témoin : la tête actuelle doit alors sortir en exit 1.

MAJEUR-1 (k8sb/qsk6), inchangé : klassen 83 contre 62.
- team-b1.css et team-b2.css ne sont pas lus par le banc.
- `.ma-team-b1-fil` et `.ma-team-b1-fehler` ne sont définies nulle part.

Le reste :
- Bancs maTeamB1 + B2 + ma-design + maDesign2 + chat : 554/555. Seul rouge : team-ma-t2a ①, hérité (barre L19915 → MaNav, à A).
- App.jsx 22520.
- paletteVersen.js (fichier d'A, DEV seul) : les clés `chat:` sont versées telles quelles. À valider par A.
- Les Mineurs de k8sb (banc ② trop permissif ; --fs-* au lieu de --mx-fs-*) restent ouverts.

