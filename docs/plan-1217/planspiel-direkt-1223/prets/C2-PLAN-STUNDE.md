PRÊT · eingang, stunde · c2/direkt-stunde-1223 @ 58cb887ae24 · égalité 6/6 · eingang 0,14 s, stunde 0,44 s (Node, monde inventé, aucune requête à eux)

- **Socle** : contient c2/direkt-lauf-1223 @ 543ad47001c ; les deux Teile suivent aussi `uhr`.
- **Égalité** : `scripts/planspiel-direkt-1223/gleich-stunde.mjs` (même minute gelée) : EIN, KATALOG, VORSCHLAG, HEUTEROT, ZIELE, STUNDEOUT. Les autres dates jouées : lundi 28.12. et 01.01.2027 (eingang égal ; stunde contrôlé seul, l'origine ne tourne que dans la KW 52). 35 tests verts dans planspielFassung (9 à moi), UTC et Berlin.
- **Noms** : `eingang` demande AS (Teil `appstand`). `stunde` livre STUNDEOUT, pas STUNDE : STUNDE vient déjà de `graph`.
- **Pas prouvé** : FILES, PROFIL15 et MOTTEIL2 n'étaient pas livrés ; le banc prend les cas de la Chefin par l'app et des valeurs inventées pour les deux autres. À rejouer sur la réunion. Pas vu dans la page.

Écarts voulus avec `f/stunde.js` :
1. Les semaines suivent K.montag (4 avant, 2 après). L'origine les écrit en dur et dit « Noch kein Wochenplan » pour les deux suivantes même quand un plan existe ; le Teil montre alors leurs heures, sans perte ni Engpass.
2. `WSTAND`, lu par l'origine, n'est fabriqué par aucun des 56 scripts : le Teil calcule ces semaines lui-même (`standBauen`).
3. L'Engpass vient des données (l'origine écrivait « g3 · Bestätigt »).
4. Le lundi, l'état commun montre la semaine d'avant (décision du 14.12.) : chaque gare commence alors par « KW 52: ».
5. Une condition dont les cas ne sont pas lus dit « nicht gelesen (Offene Fälle) ».

Pour C2-PLAN-QUELLEN (lauf.js) : un Teil n'a que des besoins obligatoires. Si `motoren` ou `profil` échoue, toute la STUNDE disparaît, alors qu'elle n'en tire que la prévision et les noms. Proposition : une liste `gern` (ordonnée comme `braucht`, sans bloquer).

Réserve R3 (dates, semaines, noms, numéros en dur dans `direkt/`), faite le 23.12. à 01:53 par recherche de texte : rien dans c2/direkt-einstellen-1223 @ 6de5892ba71, c2/direkt-lauf-1223 @ 543ad47001c, c2/direkt-sakra-1223 @ 1acdb16a1c4. À refaire quand les autres Teile arrivent.
