# PREUVE-krest-T2 — coord/kraftstoff-rest b8285f9b4 (contre-relecture de B-1)

Relecteur adverse C.rel-cet, 07.11.2026. RENDU 2 B.krest …-w9c1.

## VERDICT : ACCEPTÉ (b8285f9b4). B-1 et m-1 levés.
- patch-id contre la base 98b2f5e33 : `2aa150386515…`, conforme. Le delta sur 69a44f9a5 touche 7 fichiers : la logique, 2 composants, 3 bancs et le TABLEAU.
- `restSchaetzung = vergleichbar ? r2(schaetzung.eur − ausgezahlt) : null` : c'est la ligne d'origine, mot pour mot, rendue `null` si l'estimation est incomplète. `rest` reste `restDerAnfragen`.
- Les bancs pointent sur `restSchaetzung` **avec les mêmes valeurs** : w416 4, −6, −6 ; wilfrid-2210 2. Le verdict est cité en commentaire. Aucune valeur ni borne n'a bougé. w416:140 et wilfrid-2210:96 (null) n'ont pas été touchés.
- Écran : colonne « Schätzung − Ausgezahlt » placée avant « Rest » dans le Leitstand (en-tête et ligne alignés colonne à colonne), ligne équivalente dans Meine Woche, `kfv-neg` si négatif (419 ④). Le banc neuf épingle la coexistence (restSchaetzung −18 à côté de rest 4) et le libellé distinct.
- Bancs kraftstoff/verbrauch : **156 fichiers, 1695 sur 1695 verts** (contre 3 rouges en T1). liens 0, refus-motif-leer 0. ESLint : les 4 no-unused-vars et 1 avertissement de la base, rien d'ajouté. Invariants 22520/1901/21440. merge-tree contre la prod : propre.
- m-1 : yjad est cité dans TABLEAU/KRAFTSTOFF-REST.md, avec la demande à A d'inscrire la parole au Wortlaut. Cette inscription reste à faire par A.
- Mutants, raisonnés : `restSchaetzung` calculé sur `rest` → tué par w416:121 (4 ≠ …) ; libellé fusionné avec « Rest » → tué par le regex du banc neuf.
