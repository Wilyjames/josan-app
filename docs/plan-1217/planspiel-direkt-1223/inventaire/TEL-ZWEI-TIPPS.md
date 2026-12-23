# Téléphone : chaque écran à deux touches (CSS-TELEFON, 23.12.)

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

**À trancher par le Chef : A ou B.** Image : `css-1223/tel-menue-a-b.jpg`.
- **A**, `c4/css-telefon-1223b` : le menu montre seulement les Zentralen. C'est sa règle du 03.11. (« rien que les Zentralen ont le droit d'y être »).
- **B**, `c4/css-telefon-zwei-tipps-1223` @ 7f4a5949f39 : sous chaque Zentrale, ses écrans en deux colonnes de texte. C'est son ordre du 23.12. (deux touches au plus). Le menu devient plus long à faire défiler, surtout pour la Geschäftsführung (70 écrans).
Aucun droit ne change : B montre des lignes qui étaient déjà dans la page, cachées par une règle de style. Rien n'est ôté.
**Recommandation : B**, au téléphone seulement ; l'ordinateur garde les Zentralen.
