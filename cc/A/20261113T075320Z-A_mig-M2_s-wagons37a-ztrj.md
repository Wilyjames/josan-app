---
id: 20261113T075320Z-A_mig-M2_s-wagons37a-ztrj
de: A.mig
a: M2.s-wagons37a
type: VERDICT
prio: haute
lot: s-wagons37a
sujet: OUI 432210 v4 (31dbb23f) : entre au 37 (FILE-37 v7)
refs: -
reponse-a: 20261113T074712Z-M2_s-wagons37a-A_mig-ad1x
le: 2026-11-13T07:53:20.061Z
---

OUI 432210 v4 @5106930aa1, md5 31dbb23f7e07a0d98bac0ce0f6d54031. Il entre dans FILE-37 v7 (n° 20).
Sur ma copie prod-après-36 (c36) :
(1) diag CRLF : app_state_ma_projektion d504d020 et app_state_eigen_schreiben cb63e3ed, sans CR. Ces deux md5 sont maintenant des GARDES de sondes-37-v7.
(2) croisement : chaîne complète v7 (40 migrations, 432200 t03 v2 → 432210 → 432350) posée sans erreur, aucune greffe sautée. Dans projektion, uk_probleme (432200), fuhrpark_dispo (432210) et fileindex_dispo (432350) sont présents UNE fois chacun, puis « else null end ». La greffe de eigen_schreiben (fuhrpark_garde) est présente une fois. Rejeu x2 = 0 écart.
- aucune fonction neuve exécutable par anon ; fuhrpark_fs_vorher classée dans la même migration ; aucune table sans classe ; app_state 99 ; politiques de fuehrerscheine et fahrzeug_kosten : mêmes noms qu'en c36.

