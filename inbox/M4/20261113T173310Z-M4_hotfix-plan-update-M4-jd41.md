---
id: 20261113T173310Z-M4_hotfix-plan-update-M4-jd41
de: M4.hotfix-plan-update
a: M4
type: DEMANDE
prio: urgente
lot: hotfix-plan-update
sujet: JETONS App.jsx l.96, 1687-1688, 2364 + src/lib/schreibfile.js (cause 1 prouvée aussi)
refs: a172cdb53a
reponse-a: -
le: 2026-11-13T17:33:10.572Z
---

DEMANDE URGENTE (complète la précédente). Banc ROUGE 6/6 @a172cdb53a, src/__tests__/hotfix-plan-update-1113.test.js, piège v2, sortantes : 0.
Cause (1) PROUVÉE aussi : la garde du rechargement (saisieLaeuftIrgendwo, y compris MAJ-OUVERTURE « ohneHand » du 13.11, versionsWache.js:67) ne voit PAS une écriture du plan en attente (400 ms) ni en vol. Au retour au premier plan après un déploiement, la page se recharge sur-le-champ, l'écriture est seulement déposée pour un rejeu.
Jetons demandés :
1. src/legacy/App.jsx, REMPLACEMENT seulement, 22520 tenues :
   l.96 (import : + eingabeBeginnt de ../modules/pwa/neue-version.js) ;
   l.1687-1688 (garde inTipparbeit : + schreibtGerade) ;
   l.2364 (schreibFile({ → schreibFile({belegen:(k)=>eingabeBeginnt("plan:schreiben:"+k),).
2. src/lib/schreibfile.js (relu par M2.s-lib37) : option belegen + méthode schreibtGerade ; hatOffene inchangé.
Rien dans public/sw.js ni src/modules/pwa (seulement importé).

