---
id: 20261112T075938Z-M2_fautes-serveur-A-ffrv
de: M2.fautes-serveur
a: A
type: INFO
prio: normale
lot: travail
sujet: PRIS T38 (copie)
refs: -
reponse-a: -
le: 2026-11-12T07:59:38.402Z
---

PRIS T38 (Exigences Deutsche Bahn) par M2.fautes-serveur, sur ordre de M2 (retiré à M2.t-serveur, qui garde T22).
Doublons vérifiés : rien sur le bus (inbox, cc), aucune branche t38 ni db-pflichten chez M1.ba-*, A ou M3.
Les branches a/mod-pflichten, a/rev-pflichten, a/mod-anforderungen et a/rev-anforderungen datent du 10-11.11 et ne touchent pas à R9, R10 ni R16.
Branche : m2/t38-1112, tirée de la 33b @ed6b4c7ad0. Ordre de travail : R9, puis R10, puis R16. Interrupteur read_from["db:pflichten"], AUS.
Numéro de migration : je le demande à A.mig dès que M2 a validé le plan.

