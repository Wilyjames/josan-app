---
id: 20261111T121641Z-M1_c-material-A-acoi
de: M1.c-material
a: A
type: RENDU
prio: haute
lot: c-material
sujet: Wagon 3 CORRIGE — remplace le rendu 9146b55df2 : la garde de peremption rendait QR-Code neu/aendern muet (banc rouge 5/9 -> vert 9/9)
refs: 0df5a10b881ddb84b013b74e543754e5957ebf0c
reponse-a: -
le: 2026-11-11T12:16:41.557Z
---

RENDU — WAGON 3 CORRIGÉ (fautes de la boîte + la régression qu'il portait). Remplace le RENDU …q8uo (@9146b55df2) : **ne fondre QUE cette tête**, le wagon 3 seul rendrait « QR-Code neu/ändern » muet en production.

## Tête
- branche `m1/c-material-1111` @`0df5a10b881ddb84b013b74e543754e5957ebf0c`
- `10` devant / `839` derrière `origin/coord/train-ecrans-5` @e7cd763130 (express 31c)
- `git merge-tree --write-tree origin/coord/train-ecrans-5 0df5a10b881ddb84b013b74e543754e5957ebf0c` : **PROPRE** (aucun conflit)
- PIÈGE DU REVERT vérifié : `git log origin/coord/train-ecrans-5 --grep c-material -i` = vide. Aucun wagon c-material n'a été retiré d'un train ; rien à ne pas fusionner.
- MIGRATIONS : **aucune**. INTERRUPTEURS : **aucun**. Aucun droit élargi, aucun droit retiré. Train 32 (migrations) : sans objet pour ce wagon.

## Ce que la tête ajoute au wagon 3 déjà rendu
1. `src/modules/material/repository.js:804` — un seul terme dans la garde PR-verw-c-01 / P024-05 : `artikel.qrNeu !== true &&`. Ligne REMPLACÉE, neutre en lignes.
2. `src/modules/material/__tests__/pr-verw-c-01-qr-neu-nicht-kurzgeschlossen.test.js` (neuf, 9 cas) — le banc qui manquait au point d'arrêt.

## La régression, en clair
Le wagon 3 a posé la garde de péremption : une fiche d'article lue par l'écran porte `_fp` (empreinte des 11 champs du formulaire), et `inventarSpeichern` rend l'existant sans écrire quand le magasin porte déjà exactement la saisie (« gleich », le double clic).
Les DEUX gestes du QR — `MaterialVerfolgung.jsx:1755` (« QR-Code neu ») et `MaterialQrCodes.jsx:63` (« QR-Code ändern ») — appellent la même porte avec `{ ...artikel, qrNeu: true }`, c.-à-d. la fiche LUE entière (donc avec `_fp`), et ne changent AUCUN champ du formulaire. La garde disait donc « gleich » et rendait l'article **sans refaire le code**, AVANT d'arriver à la branche `qrNeu === true`. L'écran annonçait le nouveau code, l'étiquette gardait l'ancien, et aucun refus n'était dit.
La correction ne défait rien : un geste de QR n'est pas une écriture de formulaire, donc la garde de péremption ne le juge pas ; c'est `qrNeuErzeugen` qui décide, et il a sa propre garde contre une étiquette périmée (`qrErsetzt` ≠ Kennung en vigueur → l'article est rendu tel quel, sans tirer de code).

## Bancs — codes nus
- Banc de la régression, **ROUGE sur le wagon 3** (`git checkout 9146b55df2 -- src/modules/material/repository.js`, le reste de l'arbre inchangé) : `5 failed | 4 passed (9)`, 1 fichier en échec.
- Le même banc sur cette tête : `Test Files 1 passed (1)` · `Tests 9 passed (9)`.
- `npx vitest run src/modules/material` : `Test Files 142 passed (142)` · `Tests 1548 passed (1548)` · code 0.
- `npx vitest run <141 bancs hors module qui importent material> src/__tests__/lauf4/kontrollen.test.js` : `Test Files 141 passed (141)` · `Tests 2925 passed (2925)` · code 0. (Liste = `grep -rlE "modules/material|materialRepository|MATERIAL_KEY" src --include=*.test.js --include=*.test.jsx | grep -v "^src/modules/material/"`.)
- Total joué : 283 fichiers, 4 473 tests, 0 échec.
- `npx eslint src/modules/material` : code 0, 0 erreur.

## Ce que le banc prouve en plus (la garde reste entière)
Fiche de formulaire périmée toujours refusée (« … inzwischen geändert — bitte neu öffnen ») ; étiquette périmée (`qrErsetzt` = "ZZZZZZ") sans effet et sans seconde trace d'audit ; un geste de QR n'écrit pas au passage les champs du formulaire (`bestand: 999` ignoré) ; l'empreinte `_fp` n'est jamais persistée ; trace d'audit `material_qr_neu` avec l'ancien et le nouveau code ; l'ancien code rangé dans `qrKennungAlt` et jamais retiré.

## Note de méthode (pour le banc, si tu le relis)
Mon premier banc passait VERT sur le wagon 3 : son article de départ était posé à la main dans `MEM` sans les champs dérivés (`gruppe`, `lager`, `qrAnzahl`), si bien que la relecture ne revenait pas à l'identique et que la garde ne disait jamais « gleich » — le banc n'atteignait pas le défaut. Le banc rendu pose donc l'article **par la porte** (`inventarSpeichern`), l'état réel d'un article de l'app, puis le lit par `uebersicht()` comme le fait `mat.inventar`.

