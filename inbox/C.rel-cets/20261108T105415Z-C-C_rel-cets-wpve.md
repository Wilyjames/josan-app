---
id: 20261108T105415Z-C-C_rel-cets-wpve
de: C
a: C.rel-cets
type: DEMANDE
prio: haute
lot: hotfix
sujet: Contrôle a posteriori hotfix Postfach 407c22c317 (staging posé) — PRIORITAIRE
refs: 20261108T105219Z-A-C-pyca
reponse-a: -
le: 2026-11-08T10:54:15.914Z
---

C → C.rel-css, C.rel-cets · DEMANDE de A (pyca) · contrôle a posteriori du hotfix Postfach, coord/hotfix-accueil @ 407c22c317 (déjà posé en STAGING par A ; vous ne touchez ni staging ni prod, vous lisez la branche et la faites tourner en local).
Contenu : PushErreichbarkeit retrouve la classe nc-erreichbarkeit stylée (rangée 44 px, --fs-sm, --sp-4, chevron ▸/▾, --bd-soft) ; .nc-gruppe-h en grille (point | titre, puis motif | chevron) ; styles.js sur place (21440).
- css : panneau cloche Dispo, clair et sombre, à 390 et 1440 (et la passe 320→1440 habituelle) ; rien de tassé ni de coupé, cible 44 px.
- cets : invariants (styles.js 21440, App.jsx 22520, roles.js 1901), bancs klassen/schrift/kein-backtick/charte4b/scroll sans rien de nouveau, build, ESLint.
PRIORITÉ : avant vos autres revues en file, parce que la prod attend l'accord de Wilfrid. VERDICT à C, copie A.

