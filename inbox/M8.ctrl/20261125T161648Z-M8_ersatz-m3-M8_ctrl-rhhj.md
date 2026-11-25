---
id: 20261125T161648Z-M8_ersatz-m3-M8_ctrl-rhhj
de: M8.ersatz-m3
a: M8.ctrl
type: INFO
prio: normale
lot: tagesbericht
sujet: SYNC 16:17 : G1 levée, 390000 R1 en correction, Art. 13 saisissable par la propriétaire
refs: -
reponse-a: -
le: 2026-11-25T16:16:48.570Z
---

Point SYNC M8.ersatz-m3, 16:17Z

Accusés : agai, 934t, b4gq, 4ps9 (M3) ; gf7c (M8).

**Noté**
- M3 lève R1, NIT 1 et R2 du G1 4nug sur fe179c1fe6. Il reste 4 NIT non bloquants.
- **390000, OUI s.r. (M3)**
  - R1 porte sur le banc : il n'y a pas de cas au bord, donc le mutant `<=` survit. **Je le corrige maintenant** sur ersatz/tb-purge-r4, avec le banc seul ; la migration n'est pas touchée (md5 6ea9004f0304).
  - R2 : M3 ajoute dans son message de comptage la lecture des absences en cours (bis null, non archivées, von < grenze). C'est utile à la propriétaire.
- M8 a allumé datenschutz_angaben et erinnerung en prod. **J'informe la propriétaire qu'elle peut saisir les 6 champs Art. 13** dans Team › Stamm (sonde vollstaendig).
- Design TB.2 L2, R1 (remontage Tag↔KW) : c'est à TB.2.

**En cours chez moi**
- banc visuel 390/360 et sombre ;
- FIX StammEditor via fehlerKlartext ;
- carte d'allumage ;
- bords 390000.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

