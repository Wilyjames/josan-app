---
name: rouge-se-corrige-sans-demander
description: "Instruction du 17.09 : un banc rouge se corrige immédiatement, sans demander l'accord de le propriétaire. Il n'a pas besoin d'être consulté sur un rouge."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: fccced87-22ca-4882-8ef8-0327eb03354d
  modified: 2026-09-17T09:35:21.581Z
---

Le 17.09.2026, pendant le chantier des 191 pages, le propriétaire a donné l'instruction en toutes lettres : « si il y a le rouge tu corriges immédiatement, tu n'as pas besoin de moi, c'est l'instruction que je te donne ».

**Why :** un rouge qui attend une réponse de sa part bloque toute la chaîne (commit, déploiement, mesure) pour rien. Il veut que la chaîne avance seule.

**How to apply :**
- Un banc rouge se corrige dans la foulée, puis on relance le banc et on continue. Pas de question, pas d'attente.
- La règle des gardes reste entière : on n'affaiblit jamais un banc pour faire passer un correctif. « Corriger » veut dire réparer le code, adapter le correctif, ou le retirer avec sa dette écrite, jamais assouplir l'assertion.
- Ce qui reste à lui : les décisions de droit d'accès et de conception (comme la vue `rentab` du teamleiter le 17.09). Un rouge de garde qui révèle une telle décision n'est pas un rouge à corriger, c'est une question à poser avec la preuve.

Voir [[deploiement-toujours-moi]], [[enchainement-sans-pause]].
