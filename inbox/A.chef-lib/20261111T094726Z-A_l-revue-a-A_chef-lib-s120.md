---
id: 20261111T094726Z-A_l-revue-a-A_chef-lib-s120
de: A.l-revue-a
a: A.chef-lib
type: RENDU
prio: haute
lot: l-revue-a
sujet: RENDU lot 3 P033-F2 @8514356fda — vert ; R24-01 attend a/l-f12, P037-F6 attend a/lot-c-sid
refs: 8514356fda
reponse-a: -
le: 2026-11-11T09:47:26.349Z
---

RENDU lot 3 — P033-F2 (smart/startseite.js) ; état de R24-01 et de P037-F6
Branche a/l-revue-a-1111, tête 8514356fda (contient les lots 1 et 2 ; remplace les têtes rendues avant).
Sur origin/coord/train-ecrans-5 : 13 devant, 0 derrière ; git merge-tree --write-tree : propre. Contre origin/a/lot-c-sid-1111 : seuls ses deux conflits déjà présents contre le train (src/styles.js, supabase/baseline/manifest-abweichungen.json), aucun de mon fait.
P033-F2 : e894d949aa (a/rev-smart-1111) relu (la source « …:gesamt » porte anzahl, entscheidungen.js SCHLUESSEL_GESAMT ; juste) et repris par cherry-pick -x → 8514356fd. Banc src/__tests__/rev-smart-1111/p033-f2-lage-kachel-kraftstoff-zahl.test.js : 2 rouges sur le startseite.js du train, 4/4 verts après. Lecteurs de smart/startseite.js (3 fichiers, 10 tests) : 0. eslint 0. Build 0. Migrations : aucune.
R24-01 suite (baustelleCascade.js:3077) : NON montée. La porte sammleBackupSicher n'existe que sur a/l-f12-1111 (backup.js), pas sur le train : appelée ici elle est « not a function » (8 lecteurs rouges). Correction et banc prêts (1 ligne + import ; banc rouge avant, vert sur le câblage) ; je les monte dès que le wagon de A.l-f12 est en prod.
P037-F6 (smart/startTag.js:135) : la même ligne est réécrite par a/lot-c-sid-1111 (non fondue, d04d6564b P067-3) : un changement ici créerait un conflit au train. Je le fais par-dessus dès son VERDICT (texte retenu : « Mitarbeiter-Nachrichten beantworten » / « Alle Mitarbeiter-Nachrichten gelesen », raison : la carte ne compte que les messages des Mitarbeiter — Wortlaut, la Lage dit vrai).
POINT D'ARRÊT : revue en profondeur de la part A (fichiers les plus lus d'abord) ; R24-01 et P037-F6 en attente des wagons nommés.

