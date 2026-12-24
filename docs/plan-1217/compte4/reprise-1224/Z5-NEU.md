# Z5 · compte neuf · 24.12.2026, à partir de 11:45

Essais de `src/modules` sur les réunions de COORD ; COORD prend `src/__tests__` et `src/lib`. Référence : h176 (2cb1d990d49). Horloge UTC, 4 ouvriers, environ 4 min 30 par paquet de 400.

| Heure | Tête | Paquet | Verts | Rouges neufs |
|---|---|---|---|---|
| 12:03 | 65a26882fb1 | ln, lohn (début) | 3505 | 0 |
| 12:08 | 65a26882fb1 | lohn (fin), zeitbefund, einsatzsteuerung (début) | 3597 | 4, lot h125 |
| 12:13 | 85b7a206b38 | zeitbefund, einsatzsteuerung, ln (presque tout) | 3522 | 2, les mêmes de h125 |
| 12:18 | 85b7a206b38 | ln (fin), zwillingRegler, koordination | 3478 | 0 (2 rouges aussi sur h176) |
| 12:21 | 85b7a206b38 | material, projekte, kraftstoff (début) | 3310 | 0 |
| 12:25 | 85b7a206b38 | kraftstoff (fin), zeitMeldung, projektierung, maHeute, ma-design (début) | 4338 | 4, lot h125 (essais) |
| 12:38 | 85b7a206b38 | ma-design, maDesign2, statistik, v2 (début) | 4451 | 2, lot h125 (essais) ; 2 gardes d'App.jsx rouges aussi sur h176 |
| 12:46 à 13:05 | 2c6dc1646e3 (zug5) | r00 à r04, dossiers jamais joués | 11620 | 7, lot h125 (essais), réparés |
| 13:17 | 2c6dc1646e3 (zug5) | r05, r06 | 6571 | 0 (3 rouges des registres et 1 limite de temps, réparés) |
| 13:31 | 2c6dc1646e3 (zug5) | r07, r08 | 5519 | cloche krank_tag_gearbeitet (d515571c0e4) et bancs du jumeau (683a9f62337), réparés |
| 13:49 | 33ae5dd7ead (sur zug12) | s00 | 2737 | 4 (tausch-verlauf, plan_da, Unterkunft, a4-karten), réparés dans 69194e95388 |
| 13:53 | 33ae5dd7ead | s01 | 2309 | 0 |
| 13:57 | 33ae5dd7ead | s02 | 2106 | 1, l'essai de 9844c5790fa (Lohn-Freigabe) écrit à l'heure de l'appareil ; l'app est juste ; réparé dans d1cc70da9a5 |
| 14:01 | 33ae5dd7ead | s03 | 2217 | 0 |
| 14:06 | 33ae5dd7ead | s04 | 2296 | 0 |
| 14:10 | d1cc70da9a5 (sur zug15) | s05 | 1718 | 1, l'essai de panne des Projekte (f3fb7e8645c), des minuteries du cas d'avant ; réparé (ba9993d3335) |
| 14:19 | d1cc70da9a5 | s06 | 2876 | 0 (1 limite de temps, machine chargée) |
| 14:43 | d1cc70da9a5 | s07 | 2843 | 9 : gardes de KraftstoffLeitstand, d'App.jsx et d'Unterkunft (mz-e7), réparées ; les autres dus à la charge, recette pose n verte seule (23) |
| 14:55 | d1cc70da9a5 | s08 | 2644 | 2 : ueberwachung-r8 (deux tâches posées par une migration), réparé ; Pupitre mesuré avant son titre (charge) |
| 15:08 | d7d587b595f (sur zug17) | s09 | 3555 | 3 : maxalter et Stundenlöhne au téléphone, réparés (a436fb51512) ; KontoView, navigateur tué faute de mémoire, à rejouer |

- **h125** : l'app a raison, les essais figeaient l'ancien défaut hors de l'heure de Berlin. Remède 471011292e7 (`c4/zug-h125-1224`), cinq fichiers d'essais et le jeu d'essai heuteSeed.js. Le mois d'essai rend en UTC les valeurs de Berlin au centime.
- Avant une série : rapporter les branches que des essais lisent (`coord/train-ecrans-5` et autres), sinon faux rouges.
- `c4/z5-probe-1224` : ma réunion d'essai, à ne pas poser.
- `band-handeln-1213` (rouge déjà sur h176) : réparé, aa190b92944, `c4/z5-essais-1224`. `modul-verhalten-f5b-app-1213` : empreinte d'App.jsx, une seule fois sur la dernière tête.
- Reste de h125 dans l'app, pour MA-TELEFON : `heuteSchichten` (maHeute/logic.js, ligne 35) juge la fin d'une nuit à l'heure de l'appareil, `schichtPhase` à celle de Berlin. Seulement sur un téléphone réglé hors de Berlin.
- Suite : zwillingRegler, koordination, material, projekte, kraftstoff, zeitMeldung, puis tout le reste (13 paquets).

## Rouges anciens, 13:20

- `c4/z5-rouges-1224` @ 33ae5dd7ead (réuni avec zug12) : 21 fichiers rouges anciens sur 21 verts, UTC et Berlin.
- `mehrere-belege-pglite` : 103 s, vert. La coupure venait de l'ancienne version, 8 s par écriture, mesurée 56 fois.
- `netz-eskalation-1204-pglite` : 59 s, vert. Avec 50 ms par tranche il y en avait 3064 ; avec 300 ms, 8.
- Registres (tests/ablaeufe-1216) : 75 verts sur zug12. Pour une tête neuve : recaler les lignes citées par le diff de git depuis 33ae5dd7ead, lire et inscrire les fichiers neufs, puis relancer les scripts ; ne jamais relancer `d1-zusammenfuehren.mjs` (D1.json est tenu à la main, il perdrait des entrées).
- Reste de h125, pour MA-TELEFON : `schichtVorbei` (maHeute/logic.js) juge le jour à l'horloge du téléphone.
