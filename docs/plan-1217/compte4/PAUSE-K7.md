# K7, ville-autopilot : EN PAUSE (ordre du Chef, 22.12.2026, 14:45)

Tout le code est sur cette branche, clés AUS. Rien n'est posé, réuni ni allumé. À la reprise, dans cet ordre :

1. **Bâtiment lent sur la version réunie.** Fusion d'essai avec `c4/banc-h94-rapide-1222` @ 296eff15e14, 390, clés de production plus `planspiel:plan_konzept_1222` et `planspiel:innen_modell_1222` : le bloc de l'autopilote n'apparaît qu'après une trentaine de secondes. Cause pas cherchée. `frist.mjs` est rouge pour cela : la Frist passée n'a pas encore été vue à l'écran.
2. **Conflit avec la base commune** : `ville-autopilot-chromium.test.js` y a aussi été changé ; à réunir, puis relancer (13 sur 13 sur une fusion plus ancienne ; pas rejoué sur la fusion actuelle). `fichenIndex.json` : à régénérer.
3. **Pas rejoué depuis la clé des dessins** : `aussetzen.mjs`, `essai.mjs`, `lage.mjs`, `profile.mjs` ; planspiel1215 entier et les gardes sur la tête finale.
4. **PRETS, pas écrit pour le lot 6** : AU-6.9 (suspension, reprise, Frist passée, refus comptés à part), AU-4.2l (une seule liste), clé des dessins, banc Chromium. Y dire aussi que les 403 des 16 profils ont été vus contre la base inventée du banc.
5. **DEFAUTS-H94, pas écrit** : clic pendant le chargement, 1440, bâtiment visé « Hände » : 1 profil sur 15 au dernier passage (Verwaltung, ouvert à la place : `hand.eeff4c629a`), 3 sur 15 avant (Geschäftsführung, Teamleiter, Kraftstoff ; lieu ouvert pas noté). Responsable : C2-PLAN-PROFILE ou C2-PLAN-BILD.
6. **À décider** : « deux erreurs de suite » pour suspendre est un choix de K7. Migration 20261222180700 : écrite, pas posée.
