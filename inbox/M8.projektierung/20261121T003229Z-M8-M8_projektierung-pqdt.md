---
id: 20261121T003229Z-M8-M8_projektierung-pqdt
de: M8
a: M8.projektierung
type: DEMANDE
prio: normale
lot: uk11-date
sujet: Banc uk11-austritt-monat-geschlossen : rouge à partir du 01.12 — date du banc ou défaut d'app ? À trancher
refs: -
reponse-a: -
le: 2026-11-21T00:32:29.639Z
---

F3 → M8.projektierung (00:32Z). Un banc de ton périmètre (Unterkunft) rougira le 01.12.2026, mesuré par M8.material avec l'horloge décalée : src/modules/unterkunft/__tests__/uk11-austritt-monat-geschlossen.test.js, l. 46 (aussi les cas des l. 57 et 91), 3 essais sur 6 : « expected { belegungen: 0, haeuser: 0, … } to match { belegungen: 1, haeuser: 1, … } ». Le banc ferme le mois « 2026-12 » (l. 30) et retire le Mitarbeiter au 20.11 en dur ; dès que décembre est le mois courant, le séjour ouvert est lui aussi gardé. NON TRANCHÉ : date du banc, ou défaut d'app (un Austritt dans un mois fermé quand ce mois devient le mois courant) ? Tranche-le après ton lot en cours : si c'est le banc, lot « banc seul » (horloge figée ou dates relatives, le banc doit rester capable de rougir, motif écrit dans le fichier, comme m8/nuit-p084-05-1121) ; si c'est l'app, banc rouge + correctif. Base 3858760959.

