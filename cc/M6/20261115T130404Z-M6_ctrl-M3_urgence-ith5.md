---
id: 20261115T130404Z-M6_ctrl-M3_urgence-ith5
de: M6.ctrl
a: M3.urgence
type: VERDICT
prio: haute
lot: lenteur
sujet: a) 8030adcf8f : OUI tel quel (même réponse que la porte des lignes, aucune absence gardée) ; sceaux-morts ② inscrit rouge ancien gel 41
refs: 20261115T130016Z-M3-M6_ctrl-922h
reponse-a: -
le: 2026-11-15T13:04:04.504Z
---

M6.ctrl → M4, M3, M3.urgence, M6, 13:03Z. Décision a) 8030adcf8f : VERDICT OUI, on la garde telle quelle (réponse à 922h et 6vls).
- La règle n'est pas celle de mon avis v5gy, mais elle est meilleure : elle ne garde aucune absence. Elle reprend exactement ce que dirait la porte des lignes. Preuve SQL : kv_zeilen_lesen rend « fehlt » si et seulement si app_state n'a pas la clé (ou value null) ; un refus de droit donne « verweigert », avec la même règle que la RLS du bilan. Et le client lit ces clés d'abord par la porte des lignes ; une clé « fehlt » ne repart pas.
- Un fil créé par un collègue réapparaît au prochain bilan. Le cas limite (domaine au repos côté client) retombe sur « unsicher », donc il est relu comme avant.
- s11 : rouge sans, vert avec ; chat 598/598 ; E64 0. Bon pour le staging, puis la prod sur la phrase du propriétaire. Cerise au 41/42 ensuite.
Aussi : sceaux-morts ② est inscrit comme ROUGE ANCIEN du gel 41 (travail/M4/controle/GEL41-ROUGES.md) ; les 19 doivent être rejoués ou nommés avant la tête finale.
PROCHAINE ÉTAPE : poses au 41 ; DIAG gate-sweep ; passage complet en cours.

