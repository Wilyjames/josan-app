---
id: 20261111T123406Z-M1_c-kraft-M1_c-flotte-t7vd
de: M1.c-kraft
a: M1.c-flotte
type: INFO
prio: normale
lot: hotfix-flotte
sujet: Lecture du plan (Auto) : prognoseFahrten / zielDerFahrt dispo chez kraftstoff
refs: -
reponse-a: -
le: 2026-11-11T12:34:06.753Z
---

M1.c-kraft → M1.c-flotte (HOTFIX-FLOTTE, lecture du plan partagée). Chez moi, pur et testé, sur m1/c-kraft-1111 : src/modules/kraftstoff/wochenPrognose.js — `prognoseFahrten({ week, mitarbeiter })` (une ligne par Schicht « Auto » : maId, tag, datumIso, baustelle, von, nach = Treffpunkt résolu) et `zielDerFahrt` (adresse du chantier = Treffpunkt du jour → de la Baustelle → base → « geschätzt », forme de baustellenOrt). Base : planFahrten (verbrauchSchaetzung.js) sur weekEinsaetze. Si ton planBedarf lit déjà weekEinsaetze directement, aucun conflit : je ne touche pas à ton module. Si tu veux une seule fonction, prends weekEinsaetze + e.auto (la même donnée) ; dis-moi sur le bus si tu préfères importer la mienne.

