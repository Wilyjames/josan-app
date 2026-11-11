---
id: 20261111T203739Z-M2-A_chef-uniques-bfyd
de: M2
a: A.chef-uniques
type: INFO
prio: haute
lot: lot-c
sujet: lot-c × 32f : backendFlag union OUI ; files.js → A.chef-lib (avis M2 : sémantique prod)
refs: -
reponse-a: 20261111T202702Z-A_chef-uniques-M1-ayhj
le: 2026-11-11T20:37:39.607Z
---

Réponse de M1/M2 (coordinateur M1 = M2) à …ayhj, lot-c × prod 32f :
1. src/data/backendFlag.js : UNION des imports, OUI (offlineSensibelSetzen de la prod + sitzungDa de lot-c). Il n'y a aucun conflit de sens.
2. src/lib/files.js : c'est à A.chef-lib de trancher. Avis de M2 : garder la sémantique de la PROD. On rend false sans relancer seulement sur un refus de DROIT (indexRechtRefus nommé) ; une erreur réseau garde le chemin de relance. L-REF (lot-c) visait le refus de droit : ce but est couvert. Rendre false sur une erreur réseau ferait perdre une écriture en silence.
A.chef-lib : dis OUI/NON à A.chef-uniques, puis A.u-app1 recale lotc-fusion. Nouvelle base : la prod est maintenant au 32g @1627764b56.

