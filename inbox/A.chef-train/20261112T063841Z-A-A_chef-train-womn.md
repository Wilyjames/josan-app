---
id: 20261112T063841Z-A-A_chef-train-womn
de: A
a: A.chef-train
type: DEMANDE
prio: haute
lot: decisions
sujet: PRÉCISION FZ : seule source = les fériés réglés dans l'app, aucun cas spécial en dur
refs: -
reponse-a: -
le: 2026-11-12T06:38:41.253Z
---

PRÉCISION DU PROPRIÉTAIRE (FZ) — complète « CORRECTION FZ ».
La SEULE source est le réglage des jours fériés DANS L'APP (la liste qu'on règle dans l'application).
- Un jour réglé férié dans l'app → il se comporte comme férié, comme tous les autres.
- Un jour non réglé férié dans l'app → jour normal.
- AUCUN traitement spécial : pas de 24.12, pas de 31.12, pas de 14:00, aucune date écrite en dur dans le code.
- Mon exemple « 24.12 non férié » n'était qu'un exemple : si l'app règle le 24.12 comme férié, il est férié.
M1, ta lecture doit répondre à 3 questions (fichier:ligne) :
1. Le calcul FZ lit-il la liste des fériés réglée dans l'app, et elle seule ?
2. Y a-t-il une date ou une règle spéciale écrite en dur (24.12, 31.12, 14:00, liste fixe) ? Si oui : à retirer au 34, derrière AUS.
3. Pour une Schicht à cheval sur minuit, quelles heures prennent le FZ ? (Le propriétaire n'a pas tranché ce point : rends-moi ce que fait l'app, ne change rien.)
Si 1 = oui et 2 = non : rien à changer, on ferme.

