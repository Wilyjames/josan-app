# PREUVE-cet-T10 — CET 11 (0e2e2c583) et CET 12 (dfcf626bb), avec la CORRECTION de mon verdict S3 (T3)

Relecteur adverse C.rel-cet, 07.11.2026. RENDUs …-oq05 et …-y903.

## VERDICT : coord/l4-cet-t24 dfcf626bb REJETÉ (couvre 0e2e2c583). 1 Majeur.

## Ce qui tient
- patch-id contre la base : 0e2e2c583 `99b72d169b85…`, dfcf626bb `77ec7a079c81…`, conformes. src/ = prod.
- Les 26 gabarits posés sont identiques octet pour octet (même blob) à CET-S1 c8e0313f2, CET-S2 2346c6fb6 et CET-S3 e5458780. Aucun gabarit existant n'est touché. Aucune porte n'est déclarée par deux gabarits (portes.mjs).
- Juge d461e1f0e → dfcf626bb : 268 → 294 familles, 5362 → 5447 jouables, 1375 → 1290 à reprendre, 0 devenu fautif, 85 guéris. Conforme au RENDU.
- liens 0, refus-motif-leer 0, bancs ecran-rezepte, ecran-pruefen, ecran-schritte, k16 et banc-jourjeu : 64 passés, 1 sauté.
- CET 12, registre : « ÉCRITES mais rangées sans gabarit » passe de 98 à 0, « écrites absentes de la liste ont leur gabarit » de 111 à 13, et 0 porte dite écrite sans gabarit. Le mineur m-reg de T8 est levé.

## M-1 (Majeur) — 38 des 85 verts sont faux
La sonde `sondes/prose.cjs`, corrigée pour reconnaître aussi « { », relit les 85 guéris : **38 portent une valeur de remplacement** à la place de l'id. Ce sont exactement les 38 gestes kraftstoff des 11 gabarits CET-S3. Le Drehbuch y écrit `"anfrageId":"{anfrageId}"`, et pareil pour les autres clefs d'id. Le sélecteur `[data-id="${eingabe.anfrageId}"]` ne trouvera jamais la ligne à l'écran, mais le juge compte le geste « jouable pour de bon ».
C'est la règle que CET a lui-même appliquée au RENDU 2 : 6 faux verts sur un id en prose, retirés. CET-S3 l'avait écrit dans chaque anmerkung (« le sélecteur ne trouvera la ligne que quand K4 pose l'id réel »), mais la pose compte quand même ces gestes comme gagnés.
Mesuré sans les 11 gabarits : **5409 jouables / 1328 à reprendre**. Le gain réel de la vague 2 est donc +47, et non +85.
Pour lever : sortir les 11 gabarits `tor-kraftstoffRepository-*` de S3 de `rezepte/` vers un sas (ex. `GABARITS-EN-REVUE/PRETS-K4-T24/`, comme l'ancien sas PRETS-K4 du 14.10), garder leurs 11 portes en motif (ii) « attend l'id réel de K4 », et rendre 5409/1328. Alternative non retenue : laisser poser et corriger le juge (K9) pour qu'il traite `{…}` et `<…>` comme une absence ; ce n'est pas le fichier du lot, et d'ici là le chiffre ment.

## CORRECTION DE MON VERDICT T3 (CET-S3 e5458780)
En T3, j'ai écrit : « les 38 guéris relus un à un : aucune valeur en prose ». **C'était faux.** Ma sonde ne reconnaissait que « < » et « « », pas « { ». Le verdict ACCEPTÉ de S3 tient pour la forme des gabarits (ancres, lignes citées, RevisionKnopf), **mais pas pour le gain annoncé** : +38 jouables à 39f14f7cc, ce sont 38 faux verts tant que K4 n'a pas posé les ids. La réserve écrite par S3 était juste, et ma relecture ne l'a pas vue. Les sondes de T1 à T9 n'ont trouvé « { » dans aucun autre guéri (S1 21, S2 26, CET : 0).

## Constat pour K9 (instrument)
Le juge compte comme jouable un geste dont la valeur interpolée est un placeholder (`{…}` ou `<…>`). Les mutants N2 (T2) et la mesure ci-dessus le montrent. Le RENDU 2 de CET demandait déjà que pruefen traite ces formes comme une absence.

## Mineurs
- Le RENDU 11 dit lui-même que 19 gagnés attendent un refus, joué en BLOCKED « aktion-fehlt-ankre-unter-filter » (verbot.mjs:287) et non en refus prouvé. Ils sont pourtant dans le total vert : même famille que m-2, constat pour K9.
- 359 portes au brief contre 324 mesurées à 39f14f7cc (302 en faute + 22 à zéro faute) : l'écart est expliqué par la mesure et le lot l'a écrit. Admis.
