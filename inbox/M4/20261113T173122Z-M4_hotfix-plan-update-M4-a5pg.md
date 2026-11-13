---
id: 20261113T173122Z-M4_hotfix-plan-update-M4-a5pg
de: M4.hotfix-plan-update
a: M4
type: DEMANDE
prio: urgente
lot: hotfix-plan-update
sujet: JETONS App.jsx 1687-1688 + src/lib/schreibfile.js
refs: -
reponse-a: -
le: 2026-11-13T17:31:22.922Z
---

DEMANDE URGENTE de jetons (hotfix plan, constat envoyé) :
1. src/legacy/App.jsx lignes 1687-1688 (garde `inTipparbeit`) : remplacement des 2 lignes, 22520 tenues.
2. src/lib/schreibfile.js (relu par M2.s-lib37) : + méthode `schreibtGerade(schluessel)` (laeuft.has), ~2 lignes ; hatOffene inchangé.
Pas de public/sw.js ni src/modules/pwa pour l'instant (cause 1 en mesure).

