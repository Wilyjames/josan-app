# Visuel du profil GF — ce que j'affirme AVANT d'avoir lu les chiffres
Écrit le 2026-11-16T12:03Z, pendant que la série tourne, avant tout relevé complet.
Base : la source du gel 4672bbf22b, lue avant toute capture, et le seul relevé d'essai
(g2, 1440, clair) qui a servi à vérifier que l'instrument marche.

Si une seule de ces affirmations tombe, je l'écris comme fausse et je dis pourquoi.
Aucune n'est retirée après coup.

## A1 — sous AUS, pas d'onglets GF
`nReiter = 0` et `reiterHuelle = 0` sur les 5 bancs chefin (g1..g5), aux deux largeurs,
dans les deux schémas. Raison : `GfReiter` n'est monté que si `gfReiterAktiv` est vrai
(gfKontrolle.js:198), qui exige `an() === true`.

## A2 — sous EIN, quatre onglets, dans cet ordre
`nReiter = 4`, `reiterIds` = `gfaufgaben, gfcockpit, gfkontrolle, gfsteuerung`, l'actif marqué
d'une étoile. Raison : `GF_REITER` (gfKontrolle.js:188-193), ordre figé par `Object.freeze`.
L'onglet actif à l'arrivée est `gfaufgaben` (`GF_REITER_START`).

## A3 — sous EIN, le menu de la chefin perd ses groupes
Exactement 4 groupes : `GESCHÄFTSFÜHRUNG` (1 entrée), `PLANUNG` (7), `KOMMUNIKATION` (6),
`UNTERKUNFT & FAHRTEN` (2). Sous AUS : 19 groupes. Raison : `gfMenuGruppe` vide tous les
groupes hors `GF_NAV_BLEIBEN`, et la ligne App.jsx:4040 retire les groupes vides.

## A4 — le banc témoin ne bouge pas
`g6-master-temoin` (drôle `master`, même vue `gfcockpit`) : **0 champ d'écart** entre AUS et
EIN hors bruit. Raison : `gfReiterAktiv` exige `akteur === "chefin"`. Si ce banc bouge, l'écart
ne vient pas du profil GF et je dois trouver quelle autre clé de la vague le fait.

## A5 — le choix de période n'est que sur le Lagebild
`nPeriodeKnopf = 5` (Monat, Quartal, Jahr, ‹, ›) sur `g3-lagebild` sous EIN seulement ;
`0` sur tous les autres bancs et sous AUS. Raison : `periode`/`onPeriode` ne sont passés que
dans le cas `default` du switch (GfCockpit.jsx:1257), et seulement si `periodeAn`.

## A6 — la passe sur la carte V1 doit ressembler à AUS sur les bancs GF
Sous la carte V1 (26 clés, sans les 3 clés `gf:`), la moitié EIN doit donner **0 onglet,
19 groupes de menu, 0 bouton de période** — comme AUS. Si elle ne le fait pas, c'est qu'une
clé de V1 touche aussi ces écrans, et je dois la nommer.

## Ce que je n'affirme PAS
- Je n'affirme rien sur les tuiles « nicht gemessen » : `gf:kachel_nicht_gemessen` ne mord que
  si une source d'argent est tombée (`geldFehler`) ou si une valeur est absente
  (GfCockpit.jsx:1273). Dans un monde de banc sain, il se peut que la clé ne change RIEN à
  l'écran. Si c'est le cas, j'écrirai « non observable, cause : … », jamais « 0 défaut ».
- Je n'affirme rien sur le contenu chiffré du Lagebild : les montants dépendent de données que
  le jeu local n'a peut-être pas.
- Je n'affirme rien sur les 5 autres clés de V2 (`smart.auftragsbuch_server`,
  `josan.gedaechtnis`, `plan.sperre_serveur`, `plansperre.je_funktion`,
  `funktion.code_normalisieren`) : elles ne sont pas l'objet de ce visuel, et je ne saurai
  d'elles que ce que les écrans GF en montrent.
