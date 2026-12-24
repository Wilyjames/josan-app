# Écrans à remettre : Fuhrpark et Fahrtenbuch (Z3, 24.12.)

Comparé dans l'app montée, données inventées : a638160e5ba (clés du 22.12. 08:16) contre b57acb64781 (clés de h96, corrigées par COMPTE-CLES-1224, sans `css:info_unten_1223`). 11 écrans, Geschäftsführung et Fuhrpark, 1440 et 390. Chaque titre, bouton, champ et ligne relevé puis cherché.

**Attention (24.12.)** : la liste des clés du 22.12. utilisée ici était incomplète (654 clés allumées manquaient). Les « avant » sont à refaire avec CLES-AVANT-1222-CORRIGE.tsv ; voir compte4/reprise-1224/Z3.md.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Fahrten je Fahrzeug, 1440 et 390 | tous les véhicules l'un sous l'autre | un seul véhicule visible à la fois, dans une boîte qui défile autour d'autres boîtes qui défilent | listenBox1224.js (24.12.) | 8cba47decc3af36fd9a29602da21254f12c92076 |
| Fahrzeugliste, Auto ↔ Mitarbeiter, Übergabe-Protokolle, Führerscheine, TÜV & Wartung, 390 | la liste entière dans la page | la liste défile dans sa boîte, tout y est | même fichier, ordre du Chef du 24.12. (longues listes) | laissé |
| « … Fahrer brauchen eine Entscheidung », « Vorschlag übernehmen » (Fahrzeugliste, Zuordnung, Wartung) | sous la liste | à la même place | `css:neu_unten_1221`, déjà allumée le 22.12. ; paroles du Chef du 21.12. : ce que les clés ajoutent va en bas | tranché par COORD4 : place du 22.12. h128 l'avait mis en haut à 09:07 ; retour = ceea9d6525e6b683f374c8a9c0567e9f6aa6d2c2 |
| Josan denkt mit | une carte | une ligne, au même endroit | — | laissé, c'est une information |
| Fahrzeugpostfach, ADAC, Ereignisse, Versicherung, Kfz-Kosten, Verlauf d'un véhicule | — | rien ne manque | — | — |

« Steuerung » se dessine quand on arrive en bas : elle est là. Les dates ont maintenant l'année entière.

`ressourcen:platz_1223` est éteinte en production. Éteinte aussi par ordre depuis 09:21. La branche c4/fuhrpark-platz-offen-1224 (189bc16bd22a0d968ae7aeeff78008b17f91b6d7) ne replie plus rien si on la rallume ; avec elle, « Einstellungen — Verbrauch » passe sous la liste, donc pas comme le 22.12. Pas inscrite dans la file.

Pas essayé : la vraie production, un vrai téléphone, les autres profils, un véhicule avec des protocoles d'Übergabe (le monde inventé n'en a pas ; dans le code, rien n'est retiré du Fahrtenbuch).

## À 360, deux clés platz éteintes, 24.12. 09:35

h139 : 11 écrans, rien de perdu, tout ouvert. Fahrzeugliste, TÜV & Wartung et Zuordnung descendaient d'environ 900 px, à cause de h128. Rejoué sur h157 avec ceea9d6525e et 8cba47decc3 réunis, six écrans : tout est à sa place du 22.12.

## Koordination, en Administrator (1440 et 390)

Koordination, Alle Aufgaben, Ziele, Überwachung, h139 contre a638160e5ba : aucun bouton de travail parti, aucune liste vidée. Les longues listes défilent dans leur boîte (ordre du Chef du 24.12.) ; le bloc Josan est une ligne (S1 remet la bande et « Lage öffnen »). Rien à remettre.
