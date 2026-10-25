---
name: md5-entre-deux-mondes-strippe-les-retours-chariot
description: "24.09 : une « dérive » de fonction SQL entre production et staging (md5 différents, 36 caractères) était 36 retours chariot ; strippés, identiques octet pour octet et conformes à la migration — comparer les corps, pas les md5"
metadata:
  type: feedback
---

**Le fait, mesuré le 24.09.2026.** La fenêtre Gate Sweep signale
`baustellen_loeschlauf_schreiben` avec deux md5 différents : production
5608dffb (2 264 caractères), staging dbaa97ea (2 300). J'ai lu les deux
définitions complètes par `pg_get_functiondef` via la porte SQL maison :
la copie du staging porte **36 retours chariot**, un par ligne du corps, celle
de la production zéro. `tr -d '\r'` sur les deux : **identiques octet pour
octet**, et le corps correspond à la migration du dépôt
(`20260912230000_j1_journale_und_audits.sql`, témoins `on conflict
(source_key)`, `returning id into v_id`, `foreach v_name` présents).

**Why :** la fonction a été appliquée au staging depuis un fichier en fins de
ligne Windows et en production depuis un fichier en fins de ligne Unix.
Postgres ne lit pas les retours chariot dans un corps de fonction : même
comportement des deux côtés. Un md5 seul ne distingue pas une dérive LOGIQUE
d'une dérive de FIN DE LIGNE. C'est la famille de
[[un-format-qui-ne-colle-pas-se-lit-comme-une-absence]] : une différence de
forme lue comme une différence de fond, et une réparation en production qui
aurait été faite pour rien.

**How to apply :**
- Avant de déclarer une dérive entre deux mondes, lire les DEUX corps, retirer
  les `\r`, comparer ; puis comparer au fichier de migration du dépôt.
- Un md5 différent avec une différence de longueur égale au nombre de lignes
  du corps est le signe de ce cas précis.
- Ne jamais réécrire une fonction en production sur la foi d'un md5.
- Si l'on normalise un jour, c'est le staging qui est l'anomalie (CRLF), pas
  la production ; c'est cosmétique et ça n'attend rien.
Lié : [[migrations-le-registre-ment]], [[codex-efface-et-porte-sql-maison]].
