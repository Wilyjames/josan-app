# MA-DESIGN-2b · Plan et Stunden contre la palette — porte

Branche `claude/ma-design-2`. Référence : `coord/uebergabe:maquettes/palette/ecrans/` (plan.png,
stunden.png, dk-plan.png, dk-stunden.png). Feuille réelle de l'app (palette de 1b, `QUALITAET_CSS`),
police Inter vérifiée, horloge figée au lundi 09.11.2026 10:00 Berlin, données des images
(fragments `src/modules/maDesign2/seedPalette.plan.js` et `seedPalette.stunden.js`).

## Mesure (scripts/maquette/ecart.cjs, tolérance 24/canal, seuil 5 %)

| Écran | Écart | Image (référence · app · différences) |
|---|---|---|
| Plan 390 | 17,31 % | `porte-plan-390.jpg` |
| Plan 1440 (zone de contenu, sans la colonne de menu) | 17,89 % | `porte-plan-1440.jpg` |
| Stunden 390 | 17,42 % | `porte-stunden-390.jpg` |
| Stunden 1440 (zone de contenu) | 16,56 % | `porte-stunden-1440.jpg` |

**La porte < 5 % n'est pas atteinte.** Aucune borne n'a été relevée.

## Pourquoi, mesuré

- **L'outil seul** : la référence comparée à elle-même décalée d'**1 px** donne 7,40 % (horizontal)
  et 6,07 % (vertical). Toute page dense en texte dépasse 5 % au premier pixel de décalage.
- **Graisse 700 → 800** (`--fw-stark`, différence voulue n° 1) : chaque glyphe gras change de
  forme. Un flou de 1 px (`FLOU=1`) ne ramène l'écart que de 12,05 % à 11,78 % : ce n'est pas
  l'anticrénelage seul.
- **Loi du pouce** (`button{min-height:44px}` sous 820 px, `src/styles.js:1910`) : « Nur
  unbestätigte zeigen » fait 44 px au lieu d'environ 15 ; tout ce qui suit descend d'environ 29 px.
  Avec un alignement par bandes de 40 px : 12,05 %.
- **Références** : 530 px de large au téléphone (capture app à `deviceScaleFactor` 530/390, sans
  rééchantillonnage) ; 1374 px au bureau dont 250 px de menu (coquille de 1b), comparés à la zone
  de contenu à 1124 px.

Les captures côte à côte montrent la même structure, les mêmes blocs, couleurs et textes.

## Écarts de contenu restants (règles de la prod, gardées)

- Pause : 07:00–16:00 = 8:30 net (PAUSENREGEL, > 9 h seulement 45 min), l'image dit 8:15.
- Stunden : la période est « seit dd.mm.yy » (fenêtre glissante de `maStundenZeitraum`), l'image dit
  « Okt.–Nov. » ; Stundenkonto et Gutschrift dépendent de `state:antraege`, que le banc ne pose pas.
- « davon N verplant » et la pastille « wird geprüft » : MQ2_MANQUE_STUNDEN (inchangé).

## DÉCIDÉ

- DÉCIDÉ : la loi du pouce (44 px) reste, parce que c'est une règle d'accessibilité de la maison
  et que la contourner serait du CSS brut.
- DÉCIDÉ : `white-space:nowrap` en ligne sur la date du Verlauf (Stunden), parce que la colonne
  de 44 px de la palette est taillée pour la graisse 700 et que « . » partait seul à la ligne en
  800 — à corriger une fois dans la palette par 1b (fichier de 1b, non touché).
- DÉCIDÉ : pas de `.maapp` imbriqué (page et sheets), parce que `.maapp` porte `min-height:100vh`
  dans la feuille de la maison ; les sheets vont dans la racine `.maapp` par portail.
- DÉCIDÉ : Stunden rend deux `.mx-col` seulement au bureau (`useBreit`), parce que les colonnes de
  dk-stunden.png changent l'ordre (gauche héros + Verlauf, droite tuiles + barres + Urlaub) et que
  `display:contents` au téléphone ne peut pas réordonner.
- DÉCIDÉ : « N Schichten warten auf deine Antwort » compte les cartes qui attendent une réponse
  (offen, unsicher, geändert), parce que « Ganze Woche bestätigen » confirme les échues ET les
  modifiées (`wocheBestaetigen` : `faellige` + `aktualisiert`).

## Reproduire

```
npx vite --port 5179
node scripts/maquette/captures/vorschau-uhr.cjs /scripts/maquette/captures/plan-vorschau.jsx plan.png 5179 390 1.358974
python3 scripts/maquette/captures/vergleich.py <ecrans/plan.png> plan.png ref.png app.png 96 2574
node scripts/maquette/ecart.cjs ref.png app.png diff.png 5
```
(bureau : largeur 1124, dpr 1, référence recadrée x 250–1374, bornes 100 et 1874 / 1121 ;
`BANDES=40 RAYON=12` pour l'alignement par bandes, `FLOU=1` pour la mesure floutée.)
