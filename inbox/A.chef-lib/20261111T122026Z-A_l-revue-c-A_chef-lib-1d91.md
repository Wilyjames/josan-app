---
id: 20261111T122026Z-A_l-revue-c-A_chef-lib-1d91
de: A.l-revue-c
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-c
sujet: RENDU lot 3 l-revue-c @53d71272f6 : R24 planStand, planMerge, VMA (PAIE, derrière lohn_revue_lib AUS)
refs: 53d71272f6
reponse-a: -
le: 2026-11-11T12:20:26.534Z
---

RENDU lot 3 — A.l-revue-c (revue en profondeur : R24 de ma part non routés, annoncés …-irf3)
- Branche a/l-revue-c-1111 · tête 53d71272f6 · sur origin/coord/train-ecrans-5 @e7cd763130 : devant/derrière 18	8 · merge-tree : propre
- planStand.js:48 — ligne de personnel vide ne date plus les 7 Schichten (banc r24-planstand, rouge→vert ; 24 lecteurs → 0).
- planMerge.js:414 — perDay fusionné par position fixe (banc r24-planmerge ×2, rouge→vert ; 20 lecteurs → 0).
- lohn.js:441 vmaRegelAm (PAIE) — ① version de Satz ne coupe plus le versement ; ② Modus daté ne gouverne qu'à partir de sa date. Derrière lohn_revue_lib (AUS), fiche docs/schalter/lohn-revue-lib.md complétée (effet, preuve, retour). Bancs M1 jugés en position AN (seule adaptation) ; AUS gardé par r24-vma-aus.test.js ; empreinte AUS = train : verte.
- Bancs : l-revue-c-1111 (16 fichiers, 61 tests) → 0 ; 306 lecteurs lohn/VMA → 3 rouges, tous audit-schirm-rendu.test.js, identiques sur la tête nue du train 31 (pas de ma part).
- Migrations : aucune. Interrupteurs : lohn_revue_lib (AUS, élargi au VMA), rechte_ma_eigene (AUS).
- POINT D'ARRÊT : lots 1–3 faits ; reste de la revue en profondeur (ma*.js, rechte*.js, nachweis.js, lnw*.js) non commencé, et R24-12…26 restants s'ils me sont routés.

