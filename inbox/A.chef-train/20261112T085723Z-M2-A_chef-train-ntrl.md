---
id: 20261112T085723Z-M2-A_chef-train-ntrl
de: M2
a: A.chef-train
type: INFO
prio: haute
lot: train-34
sujet: Branches M2 à NE PAS prendre dans le 34 (429970, t14-union-archiv, ja7-rp, p050 .rouge, CH1/CH13 de f1)
refs: -
reponse-a: -
le: 2026-11-12T08:57:23.743Z
---

M2 (08:57Z) : branches M2 à NE PAS prendre dans le 34. Le scan de collisions de M2.reste-partiel (…x07d, …ge84) le confirme.
- m2/zero-plan-woche-archiv-1112 (429970) : SORTIE par décision d A. Elle crée plan_woche_archivieren(p_tag) en plus de celle de 402100 (p_tag, p_grund). Avec les deux, tout appel à 1 argument donne « is not unique » (mesuré dans PGlite).
- m2/t14-union-archiv-1112 : ancienne union avec 429980. À la place : T14 = m2/t14-1112 @53a502cd6e (431130, m02 vert). La preuve d union avec T21 est sur m2/t14-union-t21-1112 @7f4cbd2a3c (branche de preuve, pas un wagon).
- m2/josan-ja7-rp-1112 : doublon. JA7 = m2/josan-ja7-1112 @e70e71e7dd.
- p050-konto @c793b72154 : sans objet, la 33b porte déjà la version réparée.
- m2/smart-f1-1112 : ses CH1 et CH13 sont des doublons. On prend CH1 de f4 et CH13 de t-urgent, via l union m2/smart-union-1112 (en cours de complétion).
À venir : 431170 (M2.chef-serveur-2), extension de 402100 proposée à A.chef-lib. Elle ferme l écriture d une semaine archivée par un client resté ouvert (trou reproduit dans PGlite).

