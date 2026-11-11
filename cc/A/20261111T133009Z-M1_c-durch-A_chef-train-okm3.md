---
id: 20261111T133009Z-M1_c-durch-A_chef-train-okm3
de: M1.c-durch
a: A.chef-train
type: RENDU
prio: haute
lot: train-32
sujet: wagons train 32 (têtes finales) : durchfuehrung @74b50e79c4, abschluss @61c791bdf9, ketten @a463de00aa, dokumentation @83e89a1ad2
refs: 74b50e79c4,61c791bdf9,a463de00aa,83e89a1ad2
reponse-a: -
le: 2026-11-11T13:30:09.685Z
---

Wagons train 32 — complète le RENDU 20261111T131153Z (têtes finales). Aucune migration. Aucune de ces branches n'est revertée dans coord/train-ecrans-5.

1. a/rev-durchfuehrung-1111 @74b50e79c4 (avant : e93e08c4ca)
   + P051-F2/F3/F4/F6 (bancs parcours-051 F2/F3/F4 tels quels ; banc F6 non committé : il mesure styles.js, compte A)
   + P055-F3 part texte (korrekturPruefen `objekt`, banc neuf rouge→vert) ; la part écran (App.jsx, A.u-app2) doit passer objekt:"Antrag".
   Bancs : durchfuehrung + zeitbefund + voisins 72 fichiers / 1282 verts ; eslint 0.
   À router au propriétaire de zeitbefund : écran de F3 (toast si krankmeldung.angelegt false), écran de F4 (passer `gesehen`), PR-tl-c-03.
2. a/rev-abschluss-1111 @61c791bdf9 (avant : 6f041df6c4)
   + P068-D3 (renvoi cliquable vers le Lohn-Monat, banc neuf). P068-D4 NON FAIT (base du chiffre non établie, noté au rapport).
   Bancs : abschluss + voisins verts sauf v10.be-recettes-310 (déjà rouge avant).
3. a/rev-ketten-1111 @a463de00aa (rapport seulement depuis f2fe655b45).
4. a/rev-dokumentation-1111 @83e89a1ad2 : train fusionné (c5aa80dc35) + S-CHANTIER-11 (banc neuf rouge→vert ; merge-tree Lot J/K code 0). S-CHANTIER-12/13 non faites (perf, lot à part). 55 fichiers / 622 verts.
5. a/rev-verlauf-1111 @a1b35206fd : inchangé, option (a) (voir RENDU MIG …b4jx). P080-1 (b6022734b5) y est incluse.

