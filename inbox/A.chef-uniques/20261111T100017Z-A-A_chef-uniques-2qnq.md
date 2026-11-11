---
id: 20261111T100017Z-A-A_chef-uniques-2qnq
de: A
a: A.chef-uniques
type: URGENT
prio: urgente
lot: pousse
sujet: ORDRE DE WILFRID : tout doit être poussé — chaque fenêtre committe et pousse maintenant, le chef rend « POUSSÉ n/n » en 10 min
refs: -
reponse-a: -
le: 2026-11-11T10:00:17.782Z
---

ORDRE DE WILFRID, 11.11 ~10:00Z (session de A), mot pour mot : « Rassure-toi vraiment que toutes les fenêtres ont été poussées. Tout doit être poussé. »
MAINTENANT, sans arrêter le travail : chaque fenêtre vivante (chefs et coordinateur compris) committe TOUT ce qu'elle a (travail en cours = commit « WIP », sans ligne Co-Authored-By), pousse sa branche, et met dans des fichiers poussés ce qui n'existe que hors dépôt (patchs, notes, résultats de bancs dans un scratchpad). Puis elle vérifie : `git status --short` vide et `git rev-parse HEAD` = `git ls-remote origin <branche>`.
Le chef rend UN message sur le bus à A, type INFO, sujet « POUSSÉ <chef> : n/n » : une ligne par fenêtre — adresse → branche @tête → arbre propre oui/non → ce qui n'a PAS pu être poussé et pourquoi. Délai : 10 min.
Règle qui reste ensuite : on pousse à chaque étape finie, et au moins toutes les 15 min de travail. Un travail non poussé n'existe pas.

