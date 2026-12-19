# fix:leser_akteur_1218

**Clé** : `read_from["fix:leser_akteur_1218"] = "an"` (AUS par défaut). ROUGE PROD du 18.12.2026 (journaux edge 18:50–19:30Z,
après la pose k) : des 403 « Nur für das Büro » restaient sur `zwilling_schutz_regler_lesen` et `zwilling_ablauf_stufen_lesen`,
seulement pour des comptes Mitarbeiter **neufs**. Clé lue côté client seulement (`src/lib/vernetzung/leserRpc.js`). Aucune
migration → pas d'entrée dans `ETAT-CIBLE.json`. Agit avec `zwilling:freigabe_vorab_1216` (AN en prod).

**Profil** : Kein Bildschirm: Mitarbeiter-Konten und Konten ohne Büro-Profil rufen die Regler-Lesungen nicht mehr auf; Büro-Profile wie bisher. Rechte unverändert.

**Cause** : la première carte des clés arrive avant que l'app pose l'acteur de la session (effet de session d'App.jsx) ;
l'acteur est encore inconnu, la règle du bureau rend « inconnu » et l'appel partait ; le serveur refusait.

**AUS** (absente, ≠ « an ») : comme aujourd'hui — acteur inconnu, l'appel part au même tour.

**AN** : acteur inconnu → la lecture **attend l'acteur** (lecture synchrone de l'acteur courant toutes les 250 ms, 15 s au plus) :
- Mitarbeiter ou compte sans profil du bureau → **aucun appel** (la lecture vaut un échec : les constantes d'aujourd'hui) ;
- compte du bureau → l'appel part, une fois ;
- toujours inconnu après 15 s → **aucun appel**, rien n'est affirmé.

Aucun texte d'écran ne change. Banc : `src/lib/vernetzung/__tests__/leser-akteur-1218.test.js` (① à ⑤).
