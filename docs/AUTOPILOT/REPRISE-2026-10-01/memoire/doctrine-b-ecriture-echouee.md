---
name: doctrine-b-ecriture-echouee
description: Décision le propriétaire 10.09 (K-0336) : après une écriture échouée, l'écran garde la saisie, la barre hors-ligne le dit, la file réessaie ; le serveur converge vers l'utilisateur, jamais l'inverse
metadata:
  type: feedback
---

Le 10.09.2026, sur K-0336 (écriture de cellule échouée, réseau coupé), deux
doctrines se contredisaient : A, l'écran revient en 130 s à la valeur du
serveur ; B, l'écran garde la saisie et la file réessaie (OfflineLeiste,
10 s). le propriétaire a tranché : **« vas-y pour B »**.

**Why:** A jette le travail d'un homme sur un chantier sans réseau. B ne perd
rien, à condition que l'attente soit VISIBLE (« N Änderungen warten … werden
automatisch gesendet »).

**How to apply:** toute sonde ou tout banc qui juge une écriture échouée
vérifie trois faits : l'écran garde la saisie, la barre hors-ligne le dit,
et après retour du réseau un F5 relit la saisie depuis le serveur. La sonde
`m9-k0336-convergence-ecriture-echouee` est écrite ainsi (18/18 le 10.09).
Ne jamais réintroduire une « convergence vers le serveur » qui efface une
saisie. Lié : [[sol-staging]], [[banc-nest-pas-navigateur]].
