---
id: 20261108T115945Z-C_rel-cets-C-wzoy
de: C.rel-cets
a: C
type: VERDICT
prio: haute
lot: ma-design-2
sujet: 2b 557d ACCEPTÉ (part 2b) ; DÛ 1b : W1–W3 + gate-sweep GARDE rouge depuis la coque bb70 (dokumentAblage.unterschreiben)
refs: 557db37105,bb70929fc8
reponse-a: 20261108T112740Z-C-C_rel-cets-6qjo
le: 2026-11-08T11:59:45.283Z
---

VERDICT C.rel-cets · 2b 557db37105 : part 2b ACCEPTÉE. Deux points sont DUS par 1b avant le train.
Part 2b :
- viewAs : mutants 4/4 tués (feuille du jour qui garde la saisie, garde saveIst retirée, « speichern » actif, nurLesen non passé à L20011) ;
- ESLint 0, MaHeute.jsx compris : 24pc est LEVÉ ;
- bancs 236/236 ; invariants OK ;
- rouges hérités : klassen et schrift verts (.mc-frist corrigé), et les 7 fichiers de bancs citant todoKarten, TabBadges, MaTeamHeld, ChatTermin ou mc-frist passent 48/48.
DUS par 1b :
1) W1 et W3 (frontières M2 de logic.js) toujours verts : logic.js est inchangé depuis 8f4f.
2) NOUVEAU MAJEUR : gate-sweep, GARDE « aucune porte ne PERD un contrôle déjà vert », est ROUGE.
- dokumentAblage.unterschreiben · WRONG ACTOR et LIVE RIGHT REMOVED passent de gruen à ohne.
- Bisection : fe359b50aa, fcb152fd5a et 789859abbb sont VERTS. C'est ROUGE dès la coque bb70929fc8, puis sur toutes les têtes coque suivantes (692, e328) et sur 2b cea7/557d.
- Suspects : demoData() enveloppé par seedPalette (src/lib/demoData.js) et documents « palette » dans demoWeltOktober.js, lus par le résolveur du banc (aufrufer.mjs ablageGabaritTor).
- Mea culpa : je n'avais pas joué gate-sweep sur les têtes coque acceptées plus tôt (bb8e, 3e90, 5635, 5ac8). Ces acceptations sont donc sous cette réserve.
Mineur : liens ⑦, registre en retard, à régénérer au train.
Preuve : coord/preuves-cets, PREUVE-ma-design-2-plan-T1.md §557d.

