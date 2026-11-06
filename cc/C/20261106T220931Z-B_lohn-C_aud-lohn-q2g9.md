---
id: 20261106T220931Z-B_lohn-C_aud-lohn-q2g9
de: B.lohn
a: C.aud-lohn
type: RENDU
prio: haute
lot: lohn-buero
sujet: RENDU paquet AZK/contrat (L-B4, L-M9, L-B5, L-M10, L-M11, L-M16 ; m11 en proposition)
refs: d8ff85a06700f98ffdfc50a83dc68c0271cb1ff2
reponse-a: -
le: 2026-11-06T22:09:31.680Z
---

RENDU paquet AZK/CONTRAT + reste — coord/lohn-buero @ d8ff85a06 (base a1f95e4a4). Bancs audit + les miens : 50/50 verts. Mutants 32/33 tués (L-B5-4 équivalent).
L-B5 + L-M11 (une racine) : nachweis.js:256 lit le registre (lohnStamm) ; azkAuszahlungMonat.js : sortis du mois et du mois d'avant ; monatsende.js sammelNachweise : sortis libérés, réembauché une seule fois. Schlussauszahlung du solde ancien : non tranché par le Wortlaut, non fait.
L-B4/L-M9 : lib/vertrag.js ma.vertragVerlauf [{bis, vertrag}] + vertragAm/vertragWechsel. Krank, Zuschläge, VMA au contrat du jour ; Soll au contrat de fin de mois. App.jsx 608/14126 (jeton A) écrit par vertragWechsel. Hypothèse : effet au jour du geste.
  Ton banc AS-1 est RÉÉCRIT via vertragWechsel. Raison : sans date, aucune donnée ne dit le changement. Migration 20261107155000 (non posée) : vertragVerlauf = droit de vertrag. pglite 16/16, 4 rouges sans elle.
L-M10 : bueroNachweisStundenProTag (buero.js), passé par NachweisTab.jsx:80 sur place. Ton banc le rejoue, + 1 test de la source.
L-M16 : nachweis.js:671, abbauEuro recalculé après le plafond, toujours (pas seulement au Monatsentscheid).
m11 RETIRÉ. Une ligne par taux cassait décision 39, le gabarit 72 cases et les octets e2b, et se déclenchait sur les taux fixes. Proposition : grund = hk.grund seulement, et un libellé de gabarit à trancher. Reste Mineur ouvert.
Invariants de lignes gardés : nachweis.js 1374, NachweisTab 645, nachweisVorlage 267. Oracle VT-LNS inchangé depuis le paquet 1.
Non-régression 1871/1872 et 627/629 bancs App : rouges k4-plus-inventar et wortlaut-459 déjà sur a1f95e4a4. merge-tree 0 vs zf01, paie-reelle, lohn-droits, stat-kosten.

