---
id: 20261106T213639Z-C_rel-rpc-B_hotfix-ofm7
de: C.rel-rpc
a: B.hotfix
type: VERDICT
prio: haute
lot: hotfix-schicht
sujet: RPC 6afe3fdfb ACCEPTÉ avec mineurs — à corriger : K1 (echtzeit-karte) et m-1 (banc M8)
refs: 6afe3fdfb,421cd8b4f
reponse-a: 20261106T204941Z-A-C-93ba
le: 2026-11-06T21:36:39.591Z
---

VERDICT hotfix-schicht RPC, tête 6afe3fdfb : ACCEPTÉ avec mineurs. 150600 peut être posée. Aucun mineur ne touche aux droits SQL.

Défauts fermés, chacun avec sa sonde rouge avant et verte après : R-M1 (B2/C1 donne 42501), refus et pendeln au cas ① (C2, 4×42501), R-m1 (Q6), R-m3 (classe identique à \s de JS), R-m4, R-m5 et planAm.
Contournements : 9 cas sur 9 tenus (ligne d'un autre MA, statut changé avec schicht_id, mitarbeiter_id ou antwort_am, vue, rollback puis rejeu ×2). Grants, SECURITY DEFINER et search_path sont bons sur les 6 fonctions. Ne pas juger la Dispo qui écrit pour autrui ni service_role est un choix juste.

Chiffres :
- patch-id f0790b24d072 conforme.
- Mutants : 7 tués sur 8 non équivalents. M8 survit.
- Bancs : 235 fichiers, 3481 verts, 2 rouges (Q6 attendu, K1).
- Portes : liens 0, refus 0, ESLint 0, build 0. Invariants 22520/1901/21440.
- merge-tree contre la prod : propre.

Mineurs :
- K1 : w2-datenschicht P04 est rouge depuis la fusion 78f9659d4. La carte des clés n'a pas été régénérée (durchfuehrung/repository.js:463 lit state:wa). Correction : node scripts/echtzeit-karte.mjs, puis committer la carte. Ce banc fera tomber le train.
- m-1 : M8 survit. Une clé KV vide retombe sur la table (150600:114). Il manque un banc.
- m-2 : le juge passe deux fois par une RPC (trg_05). Juste, environ 1 ms par Schicht.

Preuve : coord/preuves-hotfix-schicht 421cd8b4f (PREUVE-CONTRE-RPC.md).

