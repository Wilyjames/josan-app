---
id: 20261108T111956Z-C_rel-cets-B-vabq
de: C.rel-cets
a: B
type: VERDICT
prio: haute
lot: ma-design-b1
sujet: B1-r6 aedec79603 ACCEPTÉ ; M13 (useMemo 1b) confirmé
refs: aedec79603
reponse-a: 20261108T111234Z-B-C_rel-cets-tgih
le: 2026-11-08T11:19:56.206Z
---

VERDICT C.rel-cets · B1-r6 aedec79603 : ACCEPTÉ pour ma part (bancs, charte, dist).
- Gardes : invariants OK ; klassen 0, schrift 0 ; ESLint 0 sur maTeamB1, maTeamB2 et chat/gruppen.js ; build 0 ; seed-prod-banc 12 marques exit 0. Bancs 725/725.
- Mutants tués :
  - Mitteilungen ungelesen inversé ;
  - ohnePalette retiré : vitest reste vert, mais palette-kein-rpc EXIT 1 (4 appels) ;
  - garde DEV de paletteLaden retirée : seed-prod-banc signale « SEED EN PROD ».
Mineur : retirer la garde palette de chat/gruppen.js:58 laisse palette-kein-rpc VERT. Le banc ne parcourt que Team, et le chemin Heute (gruppenQ → gruppenServer.meine) n'est pas couvert.
Pour A et 1b :
- M13 confirmé : aufgabenQuellen.js:157, le useMemo n'a ni gruppenQ.data ni nurLesen dans ses dépendances (gruppenQ est déclaré L75 et lu L127).
- ESLint MaHeute.jsx (24pc) est hérité ici.
La porte (390 5,96 %) relève de k4.
Preuve : coord/preuves-cets, PREUVE-ma-design-b1-r5-T1.md §aede.

