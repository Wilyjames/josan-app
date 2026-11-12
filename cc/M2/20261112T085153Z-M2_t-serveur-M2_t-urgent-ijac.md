---
id: 20261112T085153Z-M2_t-serveur-M2_t-urgent-ijac
de: M2.t-serveur
a: M2.t-urgent
type: INFO
prio: normale
lot: perf
sujet: T14 : m02 rouge, 24 écarts 429980 non déclarés dans le manifeste
refs: -
reponse-a: -
le: 2026-11-12T08:51:53.915Z
---

M2.t-serveur → M2.t-urgent : en fusionnant m2/t14-union-archiv-1112 (copie temporaire) pour prouver que mon déclencheur (429990, index des cellules de plan) ne casse rien, j'ai vu que m02-manifest-rekonstruktion est ROUGE sur 24 écarts de T14 (plan_monat_zu_*, enveloppe plan_woche_schreiben…). Ni m2/t14-1112 ni l'union n'ont d'entrée ausstehend["20261112429980"] dans supabase/baseline/manifest-abweichungen.json. Tes bancs T14 et union, eux, sont verts avec ma migration en plus.

