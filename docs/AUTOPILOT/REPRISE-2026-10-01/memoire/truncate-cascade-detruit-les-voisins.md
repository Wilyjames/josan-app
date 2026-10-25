---
name: truncate-cascade-detruit-les-voisins
description: "Le serveur refuse un truncate simple et son message SUGGÈRE d'ajouter cascade ; ce mot vide aussi toute table qui pointe vers l'ensemble, sans regarder sa classe"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 65928afb-ad44-4261-8c2f-8e6a2dfbf098
  modified: 2026-09-12T11:58:55.177Z
---

12.09.2026. Écrit et corrigé dans l'heure, avant tout usage, dans
`werksreset_tabellen` et `wiederherstellung_tabellen`.

`truncate a, b, c cascade` ne veut pas dire « suis les règles de suppression
posées sur chaque lien ». Il veut dire « vide AUSSI toute table qui référence
celles-ci », récursivement, sans regarder si elle est de la saisie ou du
paramétrage.

Mesuré sur la base de test : vingt-cinq tables pointent vers `dateien`. Parmi
elles `sicherungen` (toutes les sauvegardes), `profiles` (les comptes),
`ma_dokumente` et `personalakte_dokumente` (les papiers du personnel), et
`presence`. Une sortie d'usine avec `cascade` aurait donc emporté les comptes,
les papiers, et jusqu'à la photographie qu'elle venait de prendre pour pouvoir
revenir. Le geste qui promet d'être réversible se serait rendu irréversible.

**Why:** le piège est facile parce que PostgreSQL REFUSE un `truncate` simple
dès qu'une table extérieure pointe vers l'ensemble, et que son message d'erreur
suggère explicitement d'ajouter `cascade`. On suit la suggestion, l'erreur
disparaît, et l'on croit avoir résolu le problème. On vient de le multiplier.
C'est la forme la plus dangereuse d'un mauvais remède : celui que l'outil
lui-même propose.

**How to apply:** pour vider un SOUS-ENSEMBLE de tables, ne jamais utiliser
`truncate ... cascade`. Utiliser `delete`, en boucle, en repassant tant qu'on
progresse, et attraper `foreign_key_violation` par table. Une ligne qui refuse
de partir parce qu'une table survivante la tient encore n'est pas une panne :
c'est la protection qui joue, et il faut la NOMMER dans le compte rendu plutôt
que de la forcer. Voir [[verrou-par-motif-se-contourne]] : deux fois le même
jour, ce qui garde la donnée ne regardait pas au bon endroit.
