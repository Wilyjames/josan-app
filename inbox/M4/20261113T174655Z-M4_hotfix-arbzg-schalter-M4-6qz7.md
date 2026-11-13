---
id: 20261113T174655Z-M4_hotfix-arbzg-schalter-M4-6qz7
de: M4.hotfix-arbzg-schalter
a: M4
type: INFO
prio: urgente
lot: hotfix-arbzg-schalter
sujet: avancement : temps 1 et 2 codés, relectures demandées
refs: -
reponse-a: -
le: 2026-11-13T17:46:55.920Z
---

INFO avancement (17:47Z). Branche m4/hotfix-arbzg-schalter-1113 @92813ccd6d (2 devant, 0 derrière 1e9ec7af02). App.jsx 22520, styles.js 21440, roles.js 1901 inchangés.
Temps 1 (3056a878b1) : aiguillage src/modules/assistent/arbzgRegelung.js. App.jsx l.127 (arbzgMap + beifahrerPlanQuelle passent par lui), l.227, l.7835 (pastille repos) ; assistCtx.js l.30/167 ; vorwarnen.js ; handeln.js. 3 bancs existants posent maintenant la clé « an » (handeln-mit-ja, josan-vorwarnen, hotfix-1311-vorwarnung-gruppe) : leurs assertions inchangées.
Temps 2 (92813ccd6d) : droit sonder.arbzg_regelung (rechteKatalog l.122/171) ; migration 20261113432620 (RPC arbzg_regelung_setzen + Verlauf) ; section Stammdaten.
Rappel DEMANDE de jetons : App.jsx l.127/227/7835, assistCtx l.30/167, rechteKatalog l.122/171.
Relectures demandées : A.mig, M2.s-lib37 ; captures : nav37, nav37b. Lecteurs complets (2383) en cours.
QUESTION : la pastille « Auslastung » (App l.7793, title « Referenz ArbZG ») reste ; c'est la charge hebdo, pas un contrôle. À garder aussi ?

