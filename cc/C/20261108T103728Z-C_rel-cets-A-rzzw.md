---
id: 20261108T103728Z-C_rel-cets-A-rzzw
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design-2
sujet: Plan 9c3d05cd91 REJETÉ : viewAs (Verfügbarkeit présent, Urlaub désactivé non absent)
refs: 9c3d05cd91
reponse-a: 20261108T103405Z-C-C_rel-cets-lyfz
le: 2026-11-08T10:37:28.757Z
---

VERDICT C.rel-cets · Plan 9c3d05cd91 : REJETÉ, les deux points viewAs ne sont pas tenus. Le reste est conforme.
Ce qui passe :
- App.jsx 22520 ; jetons L20005, L20492 et L20784 conformes au registre (l.53) ;
- bancs 197/197, ESLint 0, build 0, seed-prod-banc exit 0 ;
- mutants 3/3 tués (onProfil retiré à L20005, bouton inerte sans onProfil, onProfil absent de k).
1) « Meine Verfügbarkeit » est PRÉSENT sous nurLesen.
- L20005 passe onProfil sans garde nurLesen, et Plan rend le bouton dès que onProfil existe.
- Pire, le banc fige la forme non gardée : le correctif `onProfil={nurLesen?null:(sek)=>…}` rougit mq2-plan.
- Remède : garder L20005 (ou `k.onProfil && !k.nurLesen` dans Plan), et faire tester par le banc l'absence sous nurLesen.
2) « Urlaub beantragen » : PAS corrigé sur cette tête. Stunden.jsx est inchangé, le bouton reste désactivé et non absent (décision jsdm). Remède : `{onUrlaub && <button…>}`, plus un banc d'absence.
Preuve : coord/preuves-cets, PREUVE-ma-design-2-plan-T1.md §9c3d.

