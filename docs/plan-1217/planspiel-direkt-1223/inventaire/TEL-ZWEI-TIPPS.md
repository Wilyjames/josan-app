# Téléphone : chaque écran à deux touches (CSS-TELEFON, 23.12.)

**RETIRÉ le 23.12. à 19:20, ordre du Chef : « Remets juste ma navigation comme c'était. »** Le menu est de nouveau celui d'avant. Ne plus prendre `c4/css-telefon-zwei-tipps-1223`, ni `c4/css-telefon-1223b` @ a391ff653fc : ils portent le menu retiré. La suite vit dans `c4/css-tout-1223`.

Compté dans l'app montée à 360, monde inventé, menu de chaque profil. Une touche : la barre du bas. Deux : « Mehr », puis une ligne du menu. Trois : « Mehr », la Zentrale, puis l'onglet dans la bande.
**Limite :** ce sont les écrans du menu. Les fenêtres et les boutons à l'intérieur d'un écran ne sont pas comptés ; l'app du Mitarbeiter non plus.

| Profil | Écrans du menu | À trois touches, aujourd'hui (A) | À trois touches, version B | Lesquels |
|---|---|---|---|---|
| chefin | 70 | 48 | 0 | assistent, entscheidungen, gfcockpit, berichte, todosall, ziele, ueberwachung, todos, cockpit, quartal, bilanz, postfach, datencenter, notation, wa, unbest, durchfuehrung, antr, abwesenheiten, lohn, lohnmonat, loehne, monat, finanzen, statzuord, statkosten, defizit, auditmappe, abweichungen, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch, matverfolgung, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, verlauf, speicher |
| master | 73 | 50 | 0 | assistent, entscheidungen, gfcockpit, berichte, todosall, ziele, ueberwachung, todos, cockpit, quartal, bilanz, postfach, datencenter, notation, wa, unbest, durchfuehrung, antr, abwesenheiten, lohn, lohnmonat, loehne, monat, finanzen, statzuord, statkosten, defizit, auditmappe, abweichungen, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch, matverfolgung, fzteam, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, verlauf, speicher, diagnose |
| teamleiter | 41 | 21 | 0 | todosall, ziele, ueberwachung, todos, cockpit, quartal, bilanz, postfach, datencenter, notation, wa, unbest, durchfuehrung, antr, abwesenheiten, lohn, lohnmonat, monat, finanzen, matverfolgung, verlauf |
| einsatzleiter | 38 | 21 | 0 | todos, cockpit, quartal, bilanz, postfach, datencenter, notation, wa, unbest, durchfuehrung, antr, abwesenheiten, matverfolgung, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten |
| unterkunft | 18 | 6 | 0 | quartal, bilanz, postfach, datencenter, abwesenheiten, todos |
| fahrgemeinschaft | 20 | 7 | 0 | quartal, bilanz, postfach, datencenter, abwesenheiten, fzzuord, todos |
| statistiker | 21 | 10 | 0 | quartal, bilanz, postfach, datencenter, monat, finanzen, statzuord, statkosten, defizit, todos |
| projektmanager | 17 | 6 | 0 | quartal, bilanz, postfach, datencenter, monat, todos |
| lohn | 25 | 12 | 0 | quartal, bilanz, postfach, datencenter, unbest, durchfuehrung, antr, abwesenheiten, lohn, lohnmonat, loehne, todos |
| kraftstoff | 27 | 15 | 0 | quartal, bilanz, postfach, datencenter, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, todos |
| fuhrpark | 27 | 15 | 0 | quartal, bilanz, postfach, datencenter, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, todos |
| verwaltung | 28 | 14 | 0 | quartal, bilanz, postfach, datencenter, antr, abwesenheiten, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch, fzkosten, todos |
| material | 17 | 6 | 0 | quartal, bilanz, postfach, datencenter, matverfolgung, todos |
| lnb | 18 | 5 | 0 | quartal, bilanz, postfach, datencenter, todos |
| qm | 69 | 47 | 0 | entscheidungen, gfcockpit, berichte, todosall, ziele, ueberwachung, todos, cockpit, quartal, bilanz, postfach, datencenter, notation, wa, unbest, durchfuehrung, antr, abwesenheiten, lohn, lohnmonat, monat, finanzen, statzuord, statkosten, defizit, auditmappe, abweichungen, schulungen, urlaubverw, bestaetigungen, kosten, psakleidung, medizinisch, matverfolgung, fzzuord, fzprotokoll, fzpostfach, fzfuehrerschein, fzadac, fzwartung, fzereignis, fzfahrten, fzversicherung, fzkosten, verlauf, speicher, diagnose |

**Tranché (COORD4, 17:31) : version B.** Livrée dans `c4/css-telefon-1223b` @ a391ff653fc (la branche `c4/css-telefon-zwei-tipps-1223` porte le même commit).
- En haut du menu : toutes les Zentralen, une par rangée. Dessous : leurs écrans, deux par rangée, sous le nom de la Zentrale.
- **Recompté le 23.12. à 18:25, 15 profils, à 360 : 0 ligne cachée, donc 0 écran du menu à trois touches.**
- Vérifié à 360 et 390, clair et sombre (chefin aussi à 414), pour chefin, lohn, teamleiter, einsatzleiter et unterkunft : aucun mot coupé, rien qui déborde, tout à 44 au moins.
- Les lignes montrées étaient déjà dans la page, cachées par une règle de style. Aucun droit ne change, rien n'est ôté. L'ordinateur garde les Zentralen seules.
- Image : `css-1223/tel-menue-b-fertig.jpg` ; l'ancien état : `css-1223/tel-menue-a-b.jpg`.
