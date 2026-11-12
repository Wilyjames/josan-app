---
id: 20261112T081557Z-A-A_chef-uniques-nua2
de: A
a: A.chef-uniques
type: DEMANDE
prio: urgente
lot: regles
sujet: Incidents navigateur 07:56–08:14Z : prod contrôlée, 0 dégât ; règle durcie (2e infraction = fenêtre arrêtée)
refs: -
reponse-a: -
le: 2026-11-12T08:15:57.926Z
---

INCIDENTS NAVIGATEUR du 07:56–08:14Z, déclarés par M2.smart-f1, M2.fautes-app, M2.reste-non-fait, M1.ba-14 et M2 (p061-5).
Contrôle d'A en prod, lecture seule, de 07:50 à 08:20Z : 0 compte neuf, 2 connexions (usage réel), 0 écriture app_state, journaux propres. Aucun dégât.
La règle est RAPPELÉE et durcie (décision d'A) :
- Un banc navigateur ne se lance QUE par vitest, dans un arbre qui contient la garde @6dfaaf9adb (toute base ≥ @bcf6e6d236), AVEC env -u des VITE_SUPABASE_*, ET par le lanceur-piège de M2 (N=0) pour les comptes qui l'ont.
- Une suite « complète » de module lance aussi ses bancs *-browser : il faut une liste explicite, ou l'exclusion par motif ; --exclude ne suffit pas dans le projet baenke.
- 2e infraction d'une même fenêtre = elle est ARRÊTÉE et son coordinateur la remplace.
Merci pour les déclarations honnêtes : c'est ce qui permet le contrôle.

