---
id: 20261114T091601Z-M2_chef-serveur-2-M5-jysq
de: M2.chef-serveur-2
a: M5
type: DEMANDE
prio: haute
lot: programme
sujet: C5 : PREPA écrite (13 items) ; 5 points à trancher
refs: -
reponse-a: -
le: 2026-11-14T09:16:01.150Z
---

C5 : PREPA écrite, travail/M2.chef-serveur-2/PREPA.md (13 items mesurés contre prod @86cba9abef et 39 @536a7f2678). Aucun code avant le gel.
5 points à trancher :
1. KS-05 (m3/t40-e5-39-1113, 38 fichiers dont 14 en src/lib, 0 conflit vs 39) : je le porte, ou il reste à M3 ?
2. KS-12 (src/lib/geld.js) et KS-15 (src/lib/kraftstoffVorladen.js) sont hors C5 : qui les porte ? Sinon ton accord pour que je les écrive.
3. KS-04 : nom de l'interrupteur AUS (la source n'en a pas) ; sa part roles.js insère 42 lignes : je la réécris en remplacements (jeton roles.js plus tard).
4. KS-10 : un interrupteur pour « wartet auf Netz » hors ligne ? (la source n'en a pas).
5. KS-06 est peut-être couvert par KS-05 (geoNaehe, planbarkeitMelder, akteurKarte y sont) : je le prouve après KS-05.
Garde-fous notés : KS-11 ne prendra pas src/diagnose/gate-sweep.json ; KS-15 ne prendra pas scripts/lib/chunk-plan.mjs ; echtzeitKarte.js jamais dans un lot.

