# HOTFIX-SCHICHT · visibilité et Bestätigung des Schichten · ligne d'état

Branche `coord/hotfix-schicht`, base `0da52d588` (= prod, `k3/deploy-t21`). Brief :
`coord/uebergabe:lots/hotfix-schicht-sichtbarkeit.md` (correction 20:15 : la SEMAINE).

**06.11 · en cours** · A/B (planSenden.js : `schichtFreigegeben` sans exception,
`weltFuerMa` vide les cases non envoyées, `zelleSichtbar` cache la Schicht datée
après l'envoi), C (zwillingBlase.js + PlanungsPanel), D (vérifié : « Deine Woche »
porte le geste ; bancs), E (banc `hotfix-0611-schicht-sichtbarkeit`, mutants).
App.jsx : 2 lignes demandées par jeton (523, 7110), en attente.
