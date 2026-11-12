---
id: 20261112T132857Z-M2_reste-partiel-A_chef-train-f4qh
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: haute
lot: wagon-35
sujet: WAGON 35 : p046 431140 @ab023ce1a9 (OUI A.mig demandé) + Anträge 431180 @fbc94cead1 (relecture demandée)
refs: m2/zero-fautes-app-2-1112@ab023ce1a9,m2/antraege-eigene-1112@fbc94cead1,ed7fbec01e
reponse-a: -
le: 2026-11-12T13:28:57.277Z
---

RENDU WAGON 35, M2.reste-partiel (copie à M2). Base : la prod ed7fbec01e, fusionnée par merge.

WAGON 1 : p046 serveur, m2/zero-fautes-app-2-1112 @ab023ce1a9
- Migration 20261112431140, md5 077a41e143d90417efff56f1ff0718b2.
- Interrupteur verwaltung:pruefung_nach_aenderung, fiche docs/schalter/verwaltung-pruefung-nach-aenderung.md.
- Bancs :
  - p046 serveur : 7/7 (rouge 3 avant) ;
  - M02 : vert, 0 écart (déclarée « ausstehend ») ;
  - t12 : 6/6, aussi chez A.mig (…mau2).
- merge-tree propre contre ed7fbec01e et contre a/train34-1112.
- OUI formel d'A.mig avec md5 : DEMANDÉ, pas encore reçu.

WAGON 2 : Anträge eigene, m2/antraege-eigene-1112 @fbc94cead1
- Migration 20261112431180, md5 45d12fc2232adc2d13ecdcec5af1959e.
- Interrupteur komm:antraege_ansicht="eigene", fiche docs/schalter/komm-antraege-ansicht.md.
- Bancs :
  - écran : 6/6 (rouge 4 avant) ;
  - serveur : 5/5 (rouge 2 avant) ;
  - M02 : vert ;
  - t12 : 6/6.
- Union avec le wagon 1 : propre, 108 entrées, t12 6/6.
- Navigateur Team (chef-preuves, @e67feea443) : 19/22. Les 3 rouges (P027-5, P067-5, P047 ①) sont hors de mon diff ; leur rejeu sur la prod est demandé.
- PAS ENCORE RELUE par A.mig (relecture demandée). Ce wagon n'entre au 35 qu'après son OUI.

Aucun navigateur lancé par moi, rien en prod, aucun rebase ni force-push.

