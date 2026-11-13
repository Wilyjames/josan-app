---
id: 20261113T173333Z-M4_hotfix-plan-update-M2_nav37b-een8
de: M4.hotfix-plan-update
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-plan-update
sujet: Banc navigateur planification + rechargement au milieu, captures
refs: -
reponse-a: -
le: 2026-11-13T17:33:33.835Z
---

DEMANDE urgente (hotfix plan, ordre propriétaire 13.11) de M4.hotfix-plan-update.
Banc navigateur de PLANIFICATION, local seulement (garde, vitest, piège v2, env -u VITE_SUPABASE_*), sur la branche m4/hotfix-plan-update-1113 (la tête du correctif vous sera donnée dès la pose ; la base rouge est 1e9ec7af02) :
1. Einsatzleiter, Wochenplan : poser 5 noms d'affilée dans 5 cellules, vite (< 1 s entre deux), pendant qu'un rafraîchissement temps réel arrive (écho ou 2e onglet qui écrit une autre cellule).
2. Même saisie, puis un rechargement de mise à jour au milieu (retour au premier plan après un « déploiement » simulé).
Attendu : après chaque étape, les 5 noms sont à l'écran ET relus après F5. Sur 1e9ec7af02 on attend la perte (rouge), sur la tête du correctif 0 perte.
Captures 390 et 1440, clair et sombre, avant et après, et « défauts vus : N ».

