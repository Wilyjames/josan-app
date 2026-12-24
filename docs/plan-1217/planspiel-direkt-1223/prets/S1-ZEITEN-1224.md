# S1 · temps de réponse de Wily (24.12., c4/josan-fragen-1224)

507 phrases libres, 16 profils, app montée sur le monde inventé, clés de la production. Le temps va de la touche Entrée jusqu'à la réponse affichée.
Temps en millisecondes. « 95 % » : 95 phrases sur 100 répondent plus vite.

## Bureau (1440), tête 37eb7b85b98

| Profil | Phrases | Médiane | 95 % | Plus lent |
|---|---|---|---|---|
| chefin | 40 | 128 | 514 | 693 |
| teamleiter | 35 | 125 | 350 | 939 |
| einsatzleiter | 35 | 124 | 386 | 12029 |
| statistiker | 31 | 124 | 268 | 279 |
| verwaltung | 32 | 126 | 470 | 743 |
| unterkunft | 30 | 124 | 352 | 859 |
| fahrgemeinschaft | 30 | 125 | 263 | 1153 |
| lnb | 30 | 124 | 253 | 253 |
| qm | 30 | 125 | 434 | 618 |
| projektmanager | 30 | 124 | 235 | 266 |
| lohn | 30 | 125 | 729 | 1216 |
| fuhrpark | 30 | 124 | 266 | 276 |
| kraftstoff | 30 | 125 | 410 | 480 |
| material | 30 | 123 | 242 | 267 |
| master | 30 | 138 | 656 | 822 |
| ma | 34 | 123 | 12082 | 12086 |
| alle | 507 | 124 | 343 | 12086 |

## Téléphone (390), ralenti 4 fois, même tête plus les mots Betra et SiPla

| Profil | Phrases | Médiane | 95 % | Plus lent |
|---|---|---|---|---|
| chefin | 40 | 288 | 1442 | 2737 |
| teamleiter | 35 | 128 | 429 | 447 |
| einsatzleiter | 35 | 128 | 996 | 12103 |
| statistiker | 31 | 127 | 346 | 402 |
| verwaltung | 32 | 133 | 477 | 2511 |
| unterkunft | 30 | 133 | 440 | 907 |
| fahrgemeinschaft | 30 | 132 | 342 | 409 |
| lnb | 30 | 141 | 345 | 457 |
| qm | 30 | 130 | 343 | 1991 |
| projektmanager | 30 | 128 | 361 | 1238 |
| lohn | 30 | 133 | 542 | 2721 |
| fuhrpark | 30 | 131 | 379 | 672 |
| kraftstoff | 30 | 134 | 338 | 359 |
| material | 30 | 127 | 310 | 449 |
| master | 30 | 209 | 2739 | 3023 |
| ma | 34 | 128 | 12039 | 12090 |
| alle | 507 | 130 | 542 | 12103 |

## Avant (bureau, tête 344d0273cd6, 18:22)

| Profil | Phrases | Médiane | 95 % | Plus lent |
|---|---|---|---|---|
| chefin | 40 | 136 | 1101 | 1213 |
| teamleiter | 35 | 127 | 353 | 430 |
| einsatzleiter | 35 | 124 | 359 | 12045 |
| statistiker | 31 | 124 | 237 | 304 |
| verwaltung | 32 | 124 | 374 | 387 |
| unterkunft | 30 | 124 | 283 | 408 |
| fahrgemeinschaft | 30 | 125 | 304 | 307 |
| lnb | 30 | 124 | 255 | 1201 |
| qm | 30 | 127 | 779 | 1090 |
| projektmanager | 30 | 124 | 408 | 1009 |
| lohn | 30 | 127 | 847 | 1220 |
| fuhrpark | 30 | 124 | 331 | 372 |
| kraftstoff | 30 | 125 | 390 | 1201 |
| material | 30 | 124 | 303 | 306 |
| master | 30 | 133 | 619 | 931 |
| ma | 34 | 123 | 12085 | 12124 |
| alle | 507 | 124 | 372 | 12124 |

## À lire avec ces chiffres

- Les lignes à 12 000 ms ne sont pas des réponses lentes : pour 4 phrases (1 Einsatzleitung, 3 Mitarbeiter) la réponse est une carte « Entwurf » et non une bulle, le banc attend alors jusqu'au bout. La carte est à l'écran tout de suite.
- Plus tôt dans la journée : la première question à la ville (« Wer springt ein, wenn … ausfällt? ») restait plus de 12 s sans réponse ; elle répond en 0,2 s depuis le plan, puis la ville remplace la réponse.
- Au téléphone ralenti, 8 phrases sur 507 dépassent 1,4 s. Ce sont celles qui lisent une source lourde pour la première fois : « Wer hat sich zuletzt angemeldet? » 3,0 s et « Was wurde heute geändert? » 2,7 s (Administration), « Welcher Auftrag endet diesen Monat? » 2,7 s (Geschäftsführung), « Welche Löhne sind noch offen? » 2,7 s (Lohn), « Wer hat noch viel Resturlaub? » 2,5 s (Verwaltung), « Sind wir bereit für das Audit? » 2,0 s (QM).
- Pas mesuré : un vrai téléphone sur le réseau mobile. Le banc tourne sur une machine, avec une base en mémoire.
