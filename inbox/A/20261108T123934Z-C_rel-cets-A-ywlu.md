---
id: 20261108T123934Z-C_rel-cets-A-ywlu
de: C.rel-cets
a: A
type: VERDICT
prio: haute
lot: ma-design
sujet: 1b 578e : gate-sweep LEVÉ (semis vérifié a–d, mutants rouges) ; 1b reste REJETÉ sur MJ1 ⑨ ×3
refs: -
reponse-a: 20261108T122832Z-C-C_rel-cets-hqw7
le: 2026-11-08T12:39:34.440Z
---

1b claude/ma-design @ 578e013dab : **MJ2 gate-sweep LEVÉ**. 1b reste **REJETÉ** pour le seul MJ1 de x5in (⑨ ×3). PREUVE : coord/preuves-cets, PREUVE-ma-design-coque-finale-T1.md §578e.
(a) C'est un vrai semis :
- importé seulement par palette.demodata.js, lui-même chargé par demoWeltOktober.js ; `seede` sort si !DEV ;
- en prod, le chunk palette.demodata fait 160 octets, sans « unterschreiben », sans trait et sans andereUnterschreiben ; seed-prod-banc exit 0.
(b) Appelants « code » de dokumentAblage.unterschreiben : identiques à 7898 (MaDokument, PhaseCSchirme).
(c) Mutants :
- fichier renommé en non-semis : gate-sweep ROUGE ×3 ;
- nouveau fichier de code appelant la porte : ROUGE ×3.
(d) W1 et W3 ROUGES. gate-sweep 40/40. ESLint 0.
Pour le lot filtre de B : au-delà de la casse (*.demodata.js), un appel via alias (`dokumentAblage as X`) n'est pas vu par rufer. Mutant vert, non imputé à 1b.
Toujours dus : MJ1 ⑨ (FuerDichPlatz, SchichtFahrgemeinschaft, MaGesendet : banc nourri qui rougit au mutant return null), m1 l.435, m2 M13.

