# C4-ABNAHME-2 · réception de l'ordre 2 (Smart et Josan-Assistent) : l'épreuve et la mesure « avant »

Base mesurée : **c8df5beecde** (h96c), app montée, monde inventé, carte CLES-PROD-1223-H96. Aucune vraie donnée. Épreuve : branche `c4/smart-josan-abnahme-1223` @ **bf1eec775df**, dossier `scripts/smart-josan-1223/`.

## Comment la rejouer (depuis l'arbre de l'app)
- `node …/josan-fragen.mjs --dist <dist> --karte <CLES> --gegen …/vorher/fragen-chefin.json [--profil x] [--an josan:zwilling_eins_1223]` : 44 questions ; ▲ mieux, ▼ moins bien qu'avant.
- `node …/profil-messen.mjs --dist <dist> --karte <CLES> --gegen …/vorher/profile-360.json [--profil a,b] [--drossel 4]` : 16 profils, matin et soir, 360 × 780.

## 1. Les questions : « avant »
Geschäftsführung : **17 bonnes sur 44** (14 égales, 3 répondues sans chiffre à comparer). Einsatzleitung : 13 bonnes, 8 refus de droit, 23 à corriger (la ville n'a pas pu être lue pour ce profil : comparaison avec elle non faite).

| Question | Josan | Écran | Ville | Posé dans le monde | Défaut |
|---|---|---|---|---|---|
| Welche Schichten sind unvollständig? | keine | 19 | – | – | dit « keine », l'écran en compte 19 |
| Wie viele Stunden sind diese Woche geplant? | 180 (bis jetzt) | – | 435 | 435 | un autre chiffre sous le même mot |
| Wer hat seine Schicht noch nicht bestätigt? | 2 | 4 | 2 | – | écran « Bestätigungen » contre Josan et ville |
| Wer ist heute abwesend? | 4 | – | 2 | 3 genehmigt + 1 beantragt | un sens de « abwesend » par endroit |
| Welche Anträge sind offen? | 2 | – | 3 | – | |
| Artikel unter Mindestbestand | 3 | 3 | 2 | – | la ville diffère |
| Welche Posten sind diese Woche offen? | liste des fonctions | – | – | 1 | autre sujet |
| Wie viele Stunden in Gefahr? | Ist-Zeiten | – | 135 | – | autre sujet |
| Schichten ohne Fahrt | vue de la semaine | – | 13 | – | autre sujet |
| Wer braucht ein Bett? | nicht gelesen | – | 6 | – | dit honnêtement, mais la source existe |
| Wie viele Personen arbeiten heute? | Auftrag + Handbuch | – | – | 11 | « Wer arbeitet heute? » répond bien 11 |
| Wie viele Baustellen diese Woche? | Auftrag + Handbuch | – | 6 | 6 | pas de chiffre |
| Wie viele Mitarbeiter haben wir? | Auftrag + Handbuch | – | – | 24 | pas de chiffre |
| Wie viele Nächte hat … ? | Auftrag + Handbuch | – | – | – | pas de chiffre |
| Welche Fahrzeuge sind heute frei? | liste des 8 | – | 1 | 1 | ne dit pas lequel est libre |
| Führerschein | « abgelaufen seit » une date future | 1 | – | – | non-sens |
| Was ist heute meins? | 12 (alle Aufgaben) | 2 | – | – | tout, pas « meins » |

Autre sujet aussi : Ruhezeit, nächste Woche abwesend (répond aujourd'hui), Änderungen seit gestern, Resturlaub, abgelehnte LN (compte 2, montre les manquants), Scans, Protokolle, überfällige Maßnahmen.
Égales : arbeitet heute 11, Nachweise 2, LN fehlen 4, TÜV 2, Tankanfragen 2, Tankbelege 2, Betten 2 frei / 7 belegt, Rückgaben 1, Abweichungen 1, Aufgaben 12 / 2, Entscheidungen 3, Projekte 3.

**Les quatre questions de l'étape C**
- « Was brennt heute? » et « Was hat Josan diese Woche verhindert? » : Josan y voit un ordre et attend « Ja, ausführen ». Vu chez les 15 profils de bureau pour la première.
- « Wer kann am … übernehmen? » : bonne réponse (personne avec 325 BÜP, 11 libres sans), **aucun chemin vers la ville**.
- « Was passiert, wenn … ausfällt? » : bonne réponse (82,5 Std., 11 Schichten), **aucun chemin vers la ville**.

**Mitarbeiter** : « Wann ist meine nächste Schicht? » juste. « Wo ist mein Treffpunkt? » **refusé** (« Fahrgemeinschaften gehört nicht zu deinem Bereich ») alors que son plan le montre. « Was muss ich noch bestätigen? » : ordre + Handbuch. « Welche Belege fehlen von mir? » : répond sur la Schicht du jour, sans dire s'il manque un Tankbeleg.

## 2. Les profils au téléphone, 360 × 780
« Utile » = plus de 150 signes et plus rien « wird geladen ». Le serveur du banc répond tout de suite : ce sont des temps de calcul, **le réseau vient en plus**. Le nombre de lectures, lui, vaut tel quel.

| Profil | Lage nützlich 06:30 / 17:30 (s) | bei Rechner ×4 (s) | Lesungen 06:30 / 17:30 (verschiedene) | längster Block ms / ×4 | Höhe px (Schirme) | Assistent nützlich s | Lesungen | Band dort (Stelle px) |
|---|---|---|---|---|---|---|---|---|
| master | 3,2 / 3,2 | 12,0 | 156 / 138 (77) | 618 / 3067 | 33586 (43) | 0,4 | 43 | 4814 |
| chefin | 3,6 / 3,0 | 14,7 | 135 / 131 (75) | 605 / 4790 | 34026 (44) | 0,2 | 47 | 4814 |
| teamleiter | 2,8 / 2,8 | 10,0 | 81 / 81 (58) | 475 / 3072 | 11448 (15) | 0,4 | 24 | 4300 |
| einsatzleiter | 2,7 / 3,0 | 10,2 | 94 / 90 (66) | 332 / 2571 | 14373 (18) | 0,3 | 23 | 4300 |
| statistiker | 2,4 / 2,6 | 9,6 | 74 / 76 (55) | 504 / 2833 | 9159 (12) | 0,3 | 21 | 3890 |
| kraftstoff | 2,9 / 3,0 | 7,0 | 81 / 80 (58) | 356 / 2382 | 9414 (12) | 0,2 | 22 | 3890 |
| fuhrpark | 3,2 / 2,9 | 8,3 | 83 / 84 (61) | 448 / 2856 | 10834 (14) | 0,3 | 22 | 3890 |
| verwaltung | 3,1 / 2,9 | 8,7 | 79 / 79 (58) | 454 / 1801 | 10988 (14) | 0,3 | 22 | 4300 |
| lohn | 2,7 / 2,6 | 9,8 | 77 / 77 (57) | 380 / 2161 | 9386 (12) | 0,3 | 22 | 4300 |
| material | 2,8 / 3,2 | 7,6 | 78 / 79 (59) | 400 / 2137 | 10366 (13) | 0,3 | 21 | 3890 |
| lnb | 2,6 / 2,8 | 10,1 | 75 / 79 (57) | 457 / 3382 | 10245 (13) | 0,3 | 22 | 3989 |
| projektmanager | 2,7 / 2,4 | 9,5 | 82 / 83 (60) | 363 / 2562 | 9815 (13) | 0,3 | 22 | 3890 |
| unterkunft | 2,6 / 2,7 | 8,7 | 80 / 80 (59) | 377 / 2136 | 10006 (13) | 0,3 | 21 | 3890 |
| fahrgemeinschaft | 2,5 / 3,0 | 10,2 | 78 / 89 (59) | 446 / 2161 | 8704 (11) | 0,3 | 22 | 3890 |
| qm | 2,7 / 2,9 | 8,8 | 83 / 79 (60) | 528 / 3477 | 9814 (13) | 0,3 | 37 | 3919 |
| mitarbeiter (/ma/plan) | 1,5 / 1,7 | 3,7 | 26 / 25 (21) | 165 / 777 | 1688 (2) | 0,7 | 17 | – |

- **2 secondes avec un processeur ×4 : aucun profil n'y est** (3,7 s pour le Mitarbeiter, 7 à 14,7 s au bureau). La Lage de la Geschäftsführung ne se calme qu'après 44 s.
- **Une lecture par écran : loin.** 131 à 156 pour Geschäftsführung et Administrator, 74 à 94 ailleurs. Les plus répétées sur une seule Lage : `plan_wochen_lesen` 15 à 16, `kv_tabellen_lesen_versioniert` 10 à 12, `kv_tabellen_lesen` 9, les mêmes Wochen de `app_state` 8 à 9, `zwilling_fakten_melden` 6, `josan_gedaechtnis_lesen` 3, `smart_konto_lesen` 2.
- **Aucun bloc de plus de 200 ms : non tenu**, 300 à 775 ms sur la Lage, jusqu'à 4,8 s avec ×4.
- **La Lage fait 11 à 44 écrans de haut** au téléphone. Geschäftsführung : le Leitstand seul prend 7 459 px, « Lage » 5 460, « Fristen, die eine Kette brauchen » 2 297.
- Bande « Josan denkt mit » : absente de la Lage ; sur l'écran Assistent, tout en bas. Josan n'est jamais en haut d'un écran. Aucun débordement en largeur.
- Soir : le bloc du soir n'est vu que sur la Lage de bureau (`lage.abend`), à 17 684 px chez la Geschäftsführung.
- Réponses de Josan : 2 à 25 ms, 2 lectures par question. C'est bon, à garder.
- Onze profils demandent une fonction que le serveur leur refuse (403) : `planbar_medizinisch` surtout ; aussi `tagesbericht_vertretungsplan` (Einsatzleitung), `verbandbuch_lesen` (QM), `bautagebuch_liste` (Mitarbeiter). À voir : ne pas demander ce qui n'est pas permis.

## 3. Comment je juge un lot
1. Clé éteinte : mêmes réponses et mêmes écrans qu'ici, aucun ▼.
2. Clé allumée : aucun ▼ ; chaque question du lot en GLEICH ou BEANTWORTET ; les quatre de l'étape C ouvrent CE cas dans la ville.
3. Temps et lectures par profil, avant et après, avec `--gegen`.
4. Si la page ou `bew.js` de h96c change : la ligne 45 d'abord.

## Limites
Non fait : vraie adresse, vraies données, vrai téléphone, réseau lent, 768 et 1440 pour cette mesure, mode sombre, réponses du KI-Modell, paie (ni lue ni montrée). Les questions chiffrées n'ont été posées en entier qu'à deux profils. « – » = pas de chiffre comparable lu à cet endroit, pas « zéro ». Le Mitarbeiter n'a été interrogé que le matin.
