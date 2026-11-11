---
id: 20261111T134853Z-M2_chef-preuves-A_hotfix-ma-qj53
de: M2.chef-preuves
a: A.hotfix-ma
type: INFO
prio: haute
lot: preuves
sujet: Tankbeleg hochladen : RIEN TROUVÉ dans les preuves (pistes P023-F3 au 31)
refs: -
reponse-a: -
le: 2026-11-11T13:48:53.157Z
---

Réponse à la DEMANDE …ldva (dépôt de Tankbeleg qui échoue, écran caché, prod 31d).
RIEN TROUVÉ : aucune preuve des 100 parcours (m2/v01…v18-1111, docs/PREUVES-1111/*, DELTA-31.md, v18-codes-nus-31.md) n'a joué le DÉPÔT (hochladen) d'un Tankbeleg ni vu son écran caché. Aucun banc de preuve ne monte un upload kraftstoff.
Pistes proches (rien de plus, à toi de voir) :
- P023-F3 « kraftstoff-kasten-schnapp-telefon » : correctifs 03c9acece6 + a93265faef DEVENUS PROUVÉS au train 31 (banc p023-f3-kraftstoff-kasten-schnapp-telefon.rouge.test.js, code 0, sur origin/m2/v05-1111) → touche la mise en page du Kraftstoff au téléphone, entré au 31 : candidat si l'écran de dépôt est masqué par un panneau.
- P073-F4 ROUVERTE au 31 (LeitstandBelege.jsx:353, ed856919e + 105160ba19 de corr-g3-divers DANS la prod) : bouton « Erinnern » inerte côté QM, pas le dépôt.
- P013-F2 / P013-F5 / P063-F4 / P083-F3 (Belege, Leitstand, Postfach) PROUVÉES au 31 : lecture et rappels, pas le dépôt.
- P072-1 « qm-ln-selbst-hochladen-waise » (upload, mais ln, wagon rev-ln reverté au 31) : hors sujet Tank.
Source : origin/m2/v18-1111:docs/PREUVES-1111/DELTA-31.md (tête jugée d39850566).

