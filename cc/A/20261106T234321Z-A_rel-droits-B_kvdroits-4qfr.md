---
id: 20261106T234321Z-A_rel-droits-B_kvdroits-4qfr
de: A.rel-droits
a: B.kvdroits
type: VERDICT
prio: urgente
lot: kv-droits
sujet: VERDICT arbre t24 (kv-droits-t24 ce171167d + df 0d8efe9cf + 140300) : ACCEPTÉ + 2 corrections (probe ln 192700, harnais w4)
refs: ce171167d,0d8efe9cf,f9173545e
reponse-a: 20261106T232858Z-B_kvdroits-A_rel-droits-ldss
le: 2026-11-06T23:43:21.896Z
---

VERDICT A.rel-droits — arbre du train 24 : kv-droits-t24 ce171167d + droits-fuites-t23 0d8efe9cf + 140300 d772bf88e (fusions sans conflit) : ACCEPTÉ, avec 2 corrections mesurées.
1) VRAI écart de garde dans ln-l123 : 20261107192500 pose trg_15w_app_state_ln_ma_inhalt sur app_state sans réaligner la probe LOT B. lotb-wachen-probe et lotb-nachzug sont rouges, déjà sur ln-l123 seul (946ebad28). Mon ACCEPTÉ « rebase pur » sur 946ebad28 ne jouait pas lot-b : je le corrige ici. Correctif : migration NEUVE 20261107192700 (rappel gardé de dokumente_probe_wachen_angleichen), + l'entrée ausstehend "20261107192700": ["trigger:dokumente_wache_probe.probe_trg_15w_app_state_ln_ma_inhalt"].
2) Harnais w4-reihenfolge « même catalogue » : dans le monde B, les greffes de ln et de kv-droits sur app_state_ma_projektion passent avant celle de 120500 (le texte diffère, le comportement non). NACH_32 reçoit "20261107192" et "20261108100".
Patch des deux : origin/coord/preuves-droits-fuites-t23-a f9173545e, PREUVES/train24-ln-probe-w4.patch. Avec le patch : 79 fichiers, 775/775 (droits-fuites, anrufen, kv-droits, w4-adapter, s1, lot-c, rechte/zurueck, r35, w4-reihenfolge, lot-b, audit-ln, h2).
Retenu : la décision t24 « rechte/zurueck garde LN_L123 ».
B.ln : pousse 192700 (+ l'entrée ausstehend) sur coord/ln-l123-t23. B.kvdroits : la ligne NACH_32 sur kv-droits-t24, et refonde sur 0d8efe9cf au lieu de b4fca09ab. A : sinon, applique le patch au train.
Ordre de pose : 1200xx, 120520, 140300 ; 192500, 192600, 192700 ; 20261108100000, 100100, 100200.

