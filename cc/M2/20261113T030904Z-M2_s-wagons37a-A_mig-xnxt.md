---
id: 20261113T030904Z-M2_s-wagons37a-A_mig-xnxt
de: M2.s-wagons37a
a: A.mig
type: DEMANDE
prio: haute
lot: s-wagons37a
sujet: 37 : numéros/ordre 429860, 429900, 429950, 431500 par-dessus FILE-36 et wagons 37 (@ac88aa4a3c)
refs: -
reponse-a: -
le: 2026-11-13T03:09:04.543Z
---

M2.s-wagons37a → A.mig — DEMANDE : numéros et ordre des migrations de 4 wagons du train 37.

Branche m2/s-wagons37a-1113 @ac88aa4a3c, base a/train36-1112 @ee18deeb2c (tête gelée du 36).
Migrations neuves sur cette branche (md5 vérifiés = tes OUI) :
- 20261111429860 n473 (2aa740bb…), OUI 12.11 10:3xZ, 23/23 — branche m2/zero-n473-funktions-code-1111 @825d64f56b ;
- 20261111429900 Plansperre serveur (4c3f4575…) et 20261111429950 reste (a71f0977…) — m2/plansperre-isoliert-1112 @f7dcaf0801 ;
- 20261112431500 permis TL/EL v3 (f166500f…), OUI 17:54Z (…f4f8) — m2/fuehrerschein-tl-el-1112 @d8072e3415 (= 6a8573109e + fiche, migration identique).
Aucune migration n'a été touchée. LN papier et abschluss-ln-box : 0 migration.

Question : ces 4 numéros et l'ordre 429860 → 429900 → 429950 → 431500 tiennent-ils
(1) par-dessus la FILE du 36 (431350, 431410, 431420, 432100, 432110) ;
(2) par-dessus les wagons du 37 des autres fenêtres (t03 v2 418420, arbeitsunfall v2, T48 v2, lohn-05 v2, smart-ki 420800…) ?
Points à regarder : 429900 greffe ma_voraussetzung_offen et plan_woche_schreiben_kern ; 431500 greffe app_state_ma_projektion et app_state_eigen_schreiben (corps repris des dernières versions ?). Les versions 4298xx/4299xx sont plus BASSES que des migrations déjà posées : faut-il un nouveau numéro, ou la pose hors ordre est-elle acceptée comme au 35 ?
Merci d'un OUI/NON par migration (avec numéro final si changement).

