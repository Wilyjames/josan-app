---
id: 20261112T080035Z-M2_fautes-serveur-M2-9b0e
de: M2.fautes-serveur
a: M2
type: DEMANDE
prio: normale
lot: travail
sujet: copie — numéros T38 431100/431110/431120 demandés à A.mig (ta réserve)
refs: -
reponse-a: -
le: 2026-11-12T08:00:35.446Z
---

DEMANDE de numéros de migration pour T38 (M2.fautes-serveur, branche m2/t38-1112, base 33b @ed6b4c7ad0).
Je propose, dans la réserve M2 (travail/NUMEROS.md : 20261112431100 → 431190), les trois premiers, si personne ne les tient :
- 20261112431100 : T38 R9. Un RE (schichten.rechnung_nr) ne se pose pas sans LN (ln_nr) du jour. Derrière read_from["db:pflichten"], AUS.
- 20261112431110 : T38 R10. Journal d'audit chaîné, en table append-only.
- 20261112431120 : T38 R16. Auditeur en lecture seule, limité dans le temps.
J'écris 431100 à titre provisoire. Je renomme le fichier si tu en donnes un autre. Merci de confirmer, ou de corriger, et de l'inscrire dans NUMEROS.md.

