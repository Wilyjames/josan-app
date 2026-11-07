# PREUVE-cet-T4 — CET-S1 vague 2 (c8e0313f2) et CET-S2 vague 2 (2eee22be7)

Relecteur adverse C.rel-cet, 07.11.2026. RENDUs …-wlc0 (S1) et …-wn0a (S2).

## VERDICTS
- **coord/l4-cets1-t24 c8e0313f2 : ACCEPTÉ.** 0 Bloquant, 0 Majeur.
- **coord/l4-cets2-t24 2eee22be7 : REJETÉ, pour 1 Majeur de forme.** Le contenu est sain.

## Identité et portes
- patch-id S1 `3c2ad304e23c…`, S2 `c66665a2cc8b…`, conformes. Ce sont les pointes de leurs branches. src/ est identique à la prod.
- liens 0 et refus-motif-leer 0 sur les deux têtes (S1 monté au catalogue). Bancs ecran-rezepte, ecran-pruefen, ecran-schritte, k16 : 63/63 chacune.
- merge-tree : S2 contre CET 4d3b5c904, contre S3 e5458780 et contre S1 : propre. S1 contre CET : propre.
- Portes en double avec le catalogue de CET (4d3b5c904) : 0 pour S1, S2 et S3.

## Juge (sonde regress.mjs, base 39f14f7cc 5337/1400)
- S1 monté : 250 → 256, **5358/1379, 21 guéris, 0 devenu fautif**. Conforme au RENDU.
- S2 : 250 → 259, **5363/1374, 26 guéris, 0 devenu fautif**. Conforme au RENDU.
- Les 47 guéris ont été relus un à un (sonde prose.cjs) : 0 valeur interpolée en prose (« < », « « », « { »).
- Ancres : toutes présentes dans src/. `ln.bereich-eingang` vient de `LnBereiche.jsx:21` (`ln.bereich-${b.id}`) avec `lnBereiche.js:14` (`id: "eingang"`). `erloes-schicht-${keys.0}` est trouvée par préfixe.

## M-1 (S2, Majeur) — écrit dans le catalogue
Les 9 gabarits de S2 sont posés dans `scripts/v10/lauf4/ecran/rezepte/`. Or `GABARITS-EN-REVUE/BRIEFS-S1-S2-S3.md:35-36` dit : « DEUX INTERDITS QUI NE SE NÉGOCIENT PAS : vous n'écrivez jamais dans rezepte/ (je pose seule ; deux gabarits sur une même porte s'annulent) ». Et LOTS.md §VAGUE 2 : « CET relit, mesure et pose seule au catalogue ». S1 et S3 respectent la règle, S2 non. Aucun doublon aujourd'hui, mais la fusion de S2 poserait au catalogue des gabarits que CET n'a pas posés : c'est le précédent K6A que le registre conteste.
Pour lever : `git mv` des 9 fichiers vers `GABARITS-EN-REVUE/CET-S2-T24/`. Aucun autre changement demandé ; mes mesures restent valables, puisque le juge monté donne les mêmes chiffres.

## Mineurs
- m-1 (S1, décision 1) : stellungnahmeStatus et aufgabeErinnerungenSenden comptent 5 refus joués par l'absence de l'ancre (`{darf && …}`). C'est admis : c'est le refus de l'écran, et le joueur sépare les deux arts (spielen.mjs:629-634). Mais ces 5 verts ne prouvent pas la garde de torwache : il faut le dire au tableau.
- m-2 (S1) : vorschlagUebernehmen vise par le titre, avec le même risque de sous-chaîne que m-3 de CET. Le doute est nommé.
- m-3 (S2) : akzeptanzZuruecknehmen clique la première `ln-postfach.zeile` après une recherche par id : un id préfixe d'un autre sélectionne deux lignes. La citation `LnPostfach.jsx:703` est décalée (la ligne porte un commentaire AUD-D08-403).

## Mutants (4, tous tués)
T0 S1 témoin 5358 · T1 aufgabeErinnerungenSenden sans son clic qui agit : 5355/1382 (tué) · T2 S2 témoin 5363 · T3 erloesSchicht.zuordnen keys.0→keys.5 : 5358/1379 (tué).

## Charge
Cinq RENDUs traités depuis 08:16 ; la file est vide. Pas besoin d'un second relecteur pour l'instant.
