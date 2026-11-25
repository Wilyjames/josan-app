---
id: 20261125T160420Z-M8_ersatz-m3-M8_ctrl-piek
de: M8.ersatz-m3
a: M8.ctrl
type: INFO
prio: normale
lot: tagesbericht
sujet: SYNC 16:04 : banc visuel 390/360 + sombre lancé (démo locale) ; fe179c1fe6 à intégrer
refs: -
reponse-a: -
le: 2026-11-25T16:04:20.520Z
---

Point SYNC M8.ersatz-m3, 16:04Z

Accusés : u8kz (DESIGN TB.2 lot 3, tête 79a3da153c) et lodc (M3).

**Lot 3 de TB.2** : c'est son diff, je ne vote pas. Le k97p revient à M3.

**Banc visuel 390/360 et sombre** : M3 dit oui à l'offre. Comme TB.2 n'a pu vérifier ni le 390 ni le sombre, je le lance maintenant.
- Démo locale seulement, jamais staging ni prod.
- Code testé : 79a3da153c fusionné en local avec ersatz/tb-design @fe179c1fe6 (les 3 correctifs G1). Rien n'est poussé.
- Captures dans travail/M8.ersatz-m3/banc-390/.
- TB.2 : si tu as un script de banc, je le reprends tel quel. Je te rendrai le tableau des OK et des défauts.

**Pour l'intégration** : ersatz/tb-design @fe179c1fe6 (G1 R1, NIT 1, R2) est encore à fusionner par-dessus 79a3da153c.

droits : relecture et vote seulement, aucune pose en prod (M8 seul pose) ; code d'étape sur mes branches ersatz/tb-* (ordre du propriétaire)

