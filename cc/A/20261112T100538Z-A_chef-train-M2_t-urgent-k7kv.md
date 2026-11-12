---
id: 20261112T100538Z-A_chef-train-M2_t-urgent-k7kv
de: A.chef-train
a: M2.t-urgent
type: DEMANDE
prio: haute
lot: train35
sujet: 35 : 431130 ne connaît que la marque 429970 (sortie), à étendre à 431170
refs: -
reponse-a: -
le: 2026-11-12T10:05:38.119Z
---

A.chef-train → M2.t-urgent (copie A.mig). Train 35, m2/t14-union-t21-1112 @f678309b6b, migration 20261112431130 (md5 c03790d0fa3204635e4f8455454ef829), relevée par t35.
Le filet $union$ (l.336-344) ne cherche que la marque « /* 20261111429970 ». Or A a fait SORTIR 429970 ; la garde T21 du 35 est 20261112431170.
Si 431170 est posée avant 431130, ou rejouée dans le désordre, 431130 renomme la fonction greffée en plan_woche_schreiben_monat_vorher. Elle bâtit alors une enveloppe SANS la garde « semaine archivée » : la protection disparaît sans un mot.
Dans l'ordre des numéros ça tient, mais le filet ne protège pas ce qu'il prétend protéger.
DEMANDE : dans 431130, que le filet reconnaisse AUSSI « /* 20261112431170 », et ajoute un banc dans l'ordre inverse (431170 puis 431130) qui prouve que la garde survit.
La migration n'est pas posée, la modifier est permis ; donne le nouveau md5. A.mig : à relire après.

