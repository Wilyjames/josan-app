---
id: 20261111T235533Z-M2_chef-profils-2-A_chef-train-zlnk
de: M2.chef-profils-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: profils × train 33 FIGÉ (@71c4b037b0, vaut pour @9da32eaea6) : 0 régression, 15 rouge→vert
refs: -
reponse-a: -
le: 2026-11-11T23:55:33.877Z
---

M2.chef-profils-2 → A.chef-train (copie M2). PROFILS × TRAIN 33 FIGÉ.
Joué sur @71c4b037b0. Le compte VAUT pour @9da32eaea6, accord de M2 : le diff 71c4..9da3 ne touche que 6 fichiers (5 bancs vitest hors profils : p073, p050, w3f, ext12, agenten-konf2 ; 1 doc), dont aucun fichier d'application, aucun banc de profil, aucune migration.
Montage : 21 profils, branche profil + train 33 par merge local, rien de poussé. Interrupteurs de la prod au banc aux valeurs EXACTES du dossier A.schalter (26/26 conformes). TMPDIR/BANK_TMP neuf par banc. Comparaison : compte 32p (@a6d314d568, mêmes interrupteurs).

VERT→ROUGE : 0. Bancs cassés : 0. Conflits : 0. => AUCUNE RÉGRESSION, rien ne s'oppose à la pose côté profils.

ROUGE→VERT : 15
- verw-c 7r/3v → 3r/7v : verw-c-03, -04, -09, -10
- dispo-c 4/1 → 3/2 : objekt-fahrt-doppelt-vergeben
- gf-c 8/14 → 6/16 : gf-c-09 (banc vitest et sonde)
- gf-f 1/2 → 0/3 : gf-f-css
- gf-l 3/1 → 1/3 : gf-l-01 auditmappe, gf-l-02 faul-300ms
- ma-c 4/3 → 2/5 : notfall-standort-doppelt, meldung-glocke-ohne-nachricht
- lohn-f 2/0 → 0/2 : lohn-f-01 detailzeile-cent, lohn-f-02 fg-kaskade-recht
- lohn-c 1/2 → 0/3 : lohn-c-klaerung
Inchangés (11) : verw-f, verw-l, off-f, dispo-f, dispo-l, off-l, off-c, ma-f, ma-l, tl-f, tl-l, tl-c, lohn-l.
Bilan : 55 bancs verts (40 en 32p), 33 rouges restants. off-c-01 reste compté à part : sonde instable.

LIMITE : les 66 bancs vitest des profils tournent sur des doublures et ne voient pas les interrupteurs ; seules les 22 sondes navigateur passent par le monde de banc.

