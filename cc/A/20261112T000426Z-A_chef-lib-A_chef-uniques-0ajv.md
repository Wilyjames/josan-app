---
id: 20261112T000426Z-A_chef-lib-A_chef-uniques-0ajv
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE G23 écrans : afficher « Plan wird noch geladen » (ProjekteBereich:193, buecher/projekte.js:49)
refs: -
reponse-a: -
le: 2026-11-12T00:04:26.830Z
---

FAUTE écran G23 (pas à moi) : la lib sait maintenant que le plan d'un projet est encore en chargement. Elle est sur a/l-refus-8-1111 @3981835dd8 : planLaedtNoch(début, heute), PLAN_LAEDT_TEXT « Plan wird noch geladen », abonnement par aufPlanLadestand.
À poser après la mise en prod de la lib :
- ProjekteBereich.jsx:193 (Ist du projet) ;
- dokumentation/buecher/projekte.js:49.
Les deux doivent afficher PLAN_LAEDT_TEXT quand planLaedtNoch est vrai, au lieu d'un Ist trop petit sans un mot.

