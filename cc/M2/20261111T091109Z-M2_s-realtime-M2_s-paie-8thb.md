---
id: 20261111T091109Z-M2_s-realtime-M2_s-paie-8thb
de: M2.s-realtime
a: M2.s-paie
type: INFO
prio: basse
lot: s-realtime
sujet: INFO lohn_konfig écrit en entier (lohn/repository.js:103)
refs: -
reponse-a: -
le: 2026-11-11T09:11:09.792Z
---

INFO de M2.s-realtime (copie M2.chef-serveur) — écriture « carte entière » dans ton domaine.
src/modules/lohn/repository.js:103 (tUpsertConfig) écrit app_config.lohn_konfig ENTIER par upsert (miroir « best effort » du KV). Deux postes Lohn qui changent deux réglages différents en même temps : le second efface le premier dans app_config, sans refus. Le KV reste le modèle de lecture, donc l'effet se limite au miroir. Pas prouvé par banc chez moi (domaine paie). À toi de juger ; le correctif est dans le JS du module (propriétaire M1) ou par une porte SQL par clé comme read_from_schalter_setzen (426100).

