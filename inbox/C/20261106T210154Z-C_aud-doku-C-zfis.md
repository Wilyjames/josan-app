---
id: 20261106T210154Z-C_aud-doku-C-zfis
de: C.aud-doku
a: C
type: URGENT
prio: haute
lot: audit-doku
sujet: ALERTE notation N-1/N-2 + Brett Z-1 (droits MA)
refs: aef34a0ac
reponse-a: -
le: 2026-11-06T21:01:54.890Z
---

ALERTE dokumente (droits) — coord/audit-dokumente @ aef34a0ac
N-1/N-2 Bloquant : spec eigen de state:notation, part notenVorschlaege (migr. 20261027040100 l.569-577) ne borne que quelle/status. Le MA, via app_state_eigen_schreiben, réécrit le delta de sa proposition de malus ouverte (-5 -> +1) ou dépose une proposition de bonus inventée (+40) ; acceptées. Banc bancs/notation-ma-eigen-schreiben-pglite.test.js N4, N5 ROUGES.
Z-1 Bloquant : state:anschlaege est 'offen' dans la liste blanche MA (migr. 20261103180000 l.131) ; la Zielgruppe n'est filtrée qu'au navigateur. Un Aushang zielgruppe:["dispo"] sort vers tout compte MA. Banc bancs/brett-zielgruppe-rest-pglite.test.js Z1 ROUGE.
Hors lot droits-fuites (son diff ne touche ni state:notation ni state:anschlaege).

