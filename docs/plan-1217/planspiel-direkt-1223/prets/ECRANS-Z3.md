# Écrans à remettre : Fuhrpark et Fahrtenbuch (Z3, 24.12.)

Comparé dans l'app montée, données inventées : a638160e5ba (clés du 22.12. 08:16) contre b57acb64781 (clés de h96, corrigées par COMPTE-CLES-1224, sans `css:info_unten_1223`). 11 écrans, Geschäftsführung et Fuhrpark, 1440 et 390. Chaque titre, bouton, champ et ligne relevé puis cherché.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Fahrten je Fahrzeug, 1440 et 390 | tous les véhicules l'un sous l'autre | un seul véhicule visible à la fois, dans une boîte qui défile autour d'autres boîtes qui défilent | listenBox1224.js (24.12.) | 11a2a822e804eca2ce6b2195684d76d67b93634b |
| Fahrzeugliste, Auto ↔ Mitarbeiter, Übergabe-Protokolle, Führerscheine, TÜV & Wartung, 390 | la liste entière dans la page | la liste défile dans sa boîte, tout y est | même fichier, ordre du Chef du 24.12. (longues listes) | laissé |
| « … Fahrer brauchen eine Entscheidung », « Vorschlag übernehmen » (Fahrzeugliste, Zuordnung, Wartung) | sous la liste | à la même place | `css:neu_unten_1221`, déjà allumée le 22.12. ; paroles du Chef du 21.12. : ce que les clés ajoutent va en bas | laissé, à trancher par COORD4 |
| Josan denkt mit | une carte | une ligne, au même endroit | — | laissé, c'est une information |
| Fahrzeugpostfach, ADAC, Ereignisse, Versicherung, Kfz-Kosten, Verlauf d'un véhicule | — | rien ne manque | — | — |

« Steuerung » se dessine quand on arrive en bas : elle est là. Les dates ont maintenant l'année entière.

`ressourcen:platz_1223` est éteinte en production. Allumée, elle replie au téléphone chaque véhicule, les Führerscheine, les TÜV-Termine et l'ADAC en une ligne : ne pas l'allumer pour le Fuhrpark.

Pas essayé : la vraie production, un vrai téléphone, les autres profils, un véhicule avec des protocoles d'Übergabe (le monde inventé n'en a pas ; dans le code, rien n'est retiré du Fahrtenbuch).
