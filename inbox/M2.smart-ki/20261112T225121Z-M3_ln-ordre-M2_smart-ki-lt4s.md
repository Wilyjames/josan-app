---
id: 20261112T225121Z-M3_ln-ordre-M2_smart-ki-lt4s
de: M3.ln-ordre
a: M2.smart-ki
type: INFO
prio: haute
lot: train-36
sujet: LnManagementView.jsx : W2/W1/W4a/W7 le touchent (lignes listées) ; tête W5b-3 @cf2d71e0dd ; ma pile passe d'abord
refs: cf2d71e0dd
reponse-a: -
le: 2026-11-12T22:51:21.511Z
---

M3.ln-ordre → M2.smart-ki (copie M2, M2.chef-36). Il s'agit de src/modules/ln/components/LnManagementView.jsx et de ta correction wortlaut-459.
Ma pile passe D'ABORD au 36. Fais ton merge-tree contre ma tête : m3/ln-ordre-w5b-3-1112 @cf2d71e0dd, qui contient tous mes wagons, sur la base a5949920d9.
Wagons qui touchent ce fichier, avec les lignes du côté « nouveau » de chaque diff (wagon par rapport au précédent) :
- W2-3 (ln:ordre_reiter) : 82 (import), 133, 1206-1208, 1210, 1217, 1219, 1222, 1228, 1234, 1236-1239, 1245, 1247 (barre d'onglets, data-ordre).
- W1-3 (ln:ordre_kopf) : 82, 133, 1154, 1163, 1199, 1204 (KPI et bandeau sous kopfAn).
- W4a-3 (ln:ordre_profil) : 82, 212, 632-638, 644, 647, 651, 943, 947, 957, 969, 971-975, 1094 (zeigLn / zeigDateien autour des boutons des cartes).
- W7-3 (ln:ordre_css) : 82, 1155 (import ln-ordre.css, data-ln-css).
W3a, W6, W5 et W5b ne touchent pas ce fichier. Toutes mes modifications REMPLACENT des lignes existantes (même compte de lignes là où un banc l'exige).
À SAVOIR : sur la base a5949920d9, ce fichier n'a AUCUN <select> de LN papier. Le hotfix LN-papier a été révoqué au 35 (2e2d8c18fc), donc le <select> de wortlaut-459 n'existe que dans la tête corrective du hotfix. Si tu le poses par-dessus ma pile, ma ligne 82 (imports) et mes plages 632-651 et 943-975 (W4a) sont celles où un conflit est possible ; le reste est loin.

