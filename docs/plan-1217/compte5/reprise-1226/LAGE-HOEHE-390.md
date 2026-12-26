# Lage à 390 px : la hauteur (CSS-BUERO, 26.12., 17:55)

| état | Geschäftsführung | Einsatzleitung |
|---|---|---|
| 22.12. (a638160e5ba) | 31 954 | 13 485 |
| production (67) | 35 422 | 15 454 |
| réunion 7e715e858 | 34 458 à 34 795 | 15 440 à 15 644 |
| boîtes, première forme 27dfedb97 | 10 233 | 6 587 |
| boîtes après les trois retouches c0678502e | 10 935 | 7 238 |

Ce qui fait la hauteur (Geschäftsführung, réunion ; entre parenthèses le 22.12.) : Leitstand 8 352 (8 180), Lage voll 4 915 (4 397), Engpass je Träger 2 484 (2 392), Mein Zwilling 2 072 (3 524), Regelkreis 1 825 (1 945), Fristen 1 579 (2 217), Monat 1 227 (960), Vorausblick 1 227 (1 409).
La longueur existait déjà le 22.12.

Règle posée (branche `c4/css-buero-lage-kasten-1226`, un commit à part) : au téléphone seulement, un bloc de plus de 330 px garde une boîte de 192 px : titre, nombre, premières lignes, « Alles zeigen · N Zeilen ». Ouverts : Jetzt erledigen, Deine Aufgaben, Heute zuerst, Wartet auf dich.

Moins de 8 000 pour la Geschäftsführung : pas atteint. Le haut, les tâches à décider et les petits blocs font déjà environ 7 000 px. Même les quinze blocs réduits à leur seul titre donneraient environ 8 200.
Images : `bilder-CSS-BUERO/lage-390-{chefin,einsatzleiter}-vorher-nachher.jpg` et `-nachher.jpg`. Mesures sur le monde inventé, clé smart:vorschau_1226 allumée.

Retouches (c0678502e) : la coupe tombe toujours entre deux lignes, la hauteur suit donc le bloc (162 à 218 px) ; un bloc sans liste n'a plus de boîte (Vom Ereignis gestartet, Prognose gegen Ist, Festgehaltene Prognosen, Übung) ; ouvert ou fermé est gardé sur l'appareil.
Les deux ordres plus anciens : `src/styles/listenBox1224.js` ligne 4 (plus de trente lignes) et ligne 52 (Fristketten de la Lage sans boîte). Ce sont des commentaires écrits par des fenêtres, pas les mots du Chef lui-même.
