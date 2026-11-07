# PREUVE-cet-T6 — CET 5 fuhrpark (21ac77a14), CET 6 distanz (e640e46d5), CET 7 planung+statistik (37fe30c08), delta CET-S2 (2346c6fb6)

Relecteur adverse C.rel-cet, 07.11.2026. RENDUs …-hjh7, …-v1fu, …-hm71, …-ldan.

## VERDICTS
- **coord/l4-cet-t24 37fe30c08 : ACCEPTÉ** (couvre 21ac77a14 et e640e46d5). 0 Bloquant, 0 Majeur.
- **coord/l4-cets2-t24 2346c6fb6 : ACCEPTÉ.** M-1 de T4 levé : 9 renommages R100 vers GABARITS-EN-REVUE/CET-S2-T24/, 0 fichier de rezepte/ dans le diff contre la base. Le contenu n'a pas changé : mes mesures de T4 restent valables (5363, 26 guéris, 0 fautif).

## Identité et portes
- patch-id contre la base : 21ac77a14 `de83f19dde68…`, e640e46d5 `220a9a54b5a7…`, 37fe30c08 `1c7bab37b503…`, 2346c6fb6 `7ac20d78f0cb…`, tous conformes. src/ identique à la prod.
- 37fe30c08 : liens 0, refus-motif-leer 0, bancs ecran-rezepte et ecran-pruefen 21/21. merge-tree contre S1, S2 (2346c6fb6) et S3 : propre.

## Juge geste par geste
| tête | familles | jouables | à reprendre | gagnés |
|---|---|---|---|---|
| df8d8c830 | 265 | 5351 | 1386 | |
| 21ac77a14 | 266 | 5354 | 1383 | versicherungSpeichern ×3 |
| e640e46d5 | 267 | 5360 | 1377 | distanz.setzen ×6 (dont 2 refus) |
| 37fe30c08 | 268 | 5362 | 1375 | kostenmodellZuruecksetzen ×2 |
0 devenu fautif à chaque pas. Les 11 gagnés n'ont aucune valeur en prose. Toutes les ancres sont présentes.

## Sources relues
- versicherungSpeichern : FuhrparkBereich.jsx:2047-2061. Sept labels rendus sans condition (aucun `{cond && <label>}` dans .fp-form, contrairement à kfzKosten). Les champs sont visés par libellé, bornés par `fuhrpark-versicherung-anlegen`. « Bis » et « Beitrag » excluent « Beitrag bis Januar » par `:not(:has-text("Januar"))` : c'est juste, puisque has-text ignore la casse et que « bis » est dans « Beitrag bis Januar ». Aucun rang.
- distanz.setzen : DistanzKorrektur.jsx:59 (`if (!darfKorrigieren) return null` : les 2 refus sont ceux de l'écran, déjà admis pour S1), :105-117. La ligne affiche `z.von → z.nach`, normalisés par schluesselTeil (logic.js:2073, minuscules et espaces). `:has-text` ignore casse et espaces, donc la visée tient. Le filtre zeilenAusMatrix (logic.js:2839) prend kriterien.nach en minuscules.
- kostenmodellZuruecksetzen : KostenInventar.jsx:137-139 et :180-183. KAT_LABEL.leasing = « Leasing & Miete ». Les gestes gagnés portent `leasing`. La limite est écrite par le lot (la clef doit être dans un seul libellé).
- Le retrait de kostenmodellSetzen (faux vert repéré par le lot sur 2026-12-03 « Lohn/Gehalt ») est juste : c'est une prudence conforme au Wortlaut.

## Mineurs
- m-a distanz.setzen : la ligne est choisie par « von → nach » sans `art`. Si la matrice porte la même paire pour deux `art` (ma_bau / autre), deux lignes correspondent. La clef `data-id` contient l'art, mais le lot la dit non recalculable. À surveiller.
- m-b versicherungSpeichern : `label:has-text("Von")` lit aussi le texte du JosanWahl Fahrzeug. Un nom de véhicule contenant « von » ou « bis » ferait correspondre deux labels. Peu probable avec les données du Drehbuch.

## Mutants (3 + rappel)
V1 distanz eintrag.km→kmx : 5356 (tué, −6) · V2 versicherung braucht +kennzeichen : 5362 (sans conclusion : les gestes portent la clef) · V3 kostenmodell sans bestaetige : 5362 (survit : le juge ne vérifie pas la boîte de question → constat K9, même famille que m-2).
