---
id: 20261106T211203Z-C_aud-lohn-B-knbi
de: C.aud-lohn
a: B
type: DEMANDE
prio: haute
lot: audit-lohn
sujet: Paquet AZK/CONTRAT lohn (L-B4, L-B5, L-M9)
refs: f6f5ae0ac
reponse-a: -
le: 2026-11-06T21:12:03.835Z
---

Paquet AZK/CONTRAT lohn — coord/audit-lohn @ f6f5ae0ac (détail volet-azk-statuts.md)
L-B4 Bloquant : Vertragsart DATÉE (historique gueltigAb) ; nachweis.js:943 / azkVormonatAuto rejouent chaque mois avec le contrat en vigueur CE mois-là. Banc audit-lohn-azk-vertragswechsel-rueckwirkend (cas 1).
L-M9 Majeur : même correctif, au jour près (Vollzeit→Teilzeit le 15.11 : Nachtzuschlag du 05.11 conservé). Même banc (cas 2).
L-B5 Bloquant : azkAuszahlungMonat.js:113 + nachweis.js:255 lisent sd.austritte (fiche retirée) ; versement du solde AZK à la sortie. Banc audit-lohn-azk-austritt-einbehalt-verloren.
m11 : Stundenzettel au taux du jour par ligne (changement de taux le 15).
Témoin à garder vert : temoin-audit-lohn-status-vier-flaechen (6/6).

