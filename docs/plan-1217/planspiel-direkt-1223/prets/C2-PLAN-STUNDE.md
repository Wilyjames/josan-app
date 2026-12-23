PRÊT · eingang, stunde, L13 Kommunikation · c2/direkt-stunde-1223 @ b3efdd8870a · égalité 6/6 (avec deux écarts voulus de K9) · eingang 0,17 s, stunde 0,45 s (Node, monde inventé)

## Deuxième lot (23.12., ordre de COORD2 de 02:12)

**À poser par COORD2 : une migration**, `20261223030000_v2_erinnerungen_zurueckgezogen_1223.sql` (inverse dans `supabase/rollback/`). Lecture seule, direction seule, un jour et un nombre. L'app appelle cette fonction depuis le 21.12., mais elle n'existait dans aucune branche. Sans elle, la maison Kommunikation dit « Zurückgezogene Erinnerungen : nicht gelesen ». Essayée sur l'arbre entier des migrations (PGlite), pose ×2 et inverse ×2 ; ni staging ni prod.

**Corrections de K9**
- Schicht annulée : elle ne compte plus dans les gares ni dans les conditions (son point 2, pour `stunde`).
- Bestätigt : 397,5 h au lieu de 360, compté par personne ; même nombre que `ZAHLEN.werte['bestaetigt.stunden']` de K9. La page lit déjà ce nombre dans le Teil (`b2-werte.js`, `g3erl`) : rien à y changer.
- Gefährdet : le nombre est calculé dans la page, pas dans mon Teil. **À changer par C2-PLAN-DESIGN / COORD2**, `seite/teile/b2-werte.js` ligne 15 : au lieu de `w0.lage.v.off`, la somme des heures ouvertes des seules Schichten dont la fin est après maintenant. `lage.v.off` reste le nombre de « Offen ».

**L13 Kommunikation** (dans la lecture commune des maisons, donc aussi dans la ville de l'app)
- Tausch terminé : visible quatre semaines dans la dernière pièce, avec ses dates.
- Relances retirées : une ligne par jour, sept jours, « 3 Erinnerungen zurückgezogen », jamais à qui.
- Fils et tâches : déjà comptés sans texte de message. Une tâche garde son titre, comme avant.
- Pour la fenêtre du Teil `bau` (c2/direkt-bau-1223 @ 42ed26e282c) : ajouter `notifications` et `uhr` à `tabellen`, sinon la maison ne se relit ni quand une relance est retirée ni à minuit.

**Contrôlé** : tests planspielFassung et maisons 1308/1308 en UTC ; planspielFassung et domaines 554/554 à Berlin. Dans planspiel1215, deux rouges restent (`wenn-eins-hand-1222`, `inventar`), les mêmes sur 58cb887ae24. `stunde` ne s'arrête plus si `profil` ou `motoren` manque (`gern`).
**Pas prouvé** : la suite entière sur ce lot ; la page à l'écran ; FILES, PROFIL15 et MOTTEIL2 réels (à rejouer sur la réunion).

## Premier lot

- **Socle** : contient c2/direkt-lauf-1223 @ 543ad47001c ; les deux Teile suivent aussi `uhr`.
- **Égalité** : `scripts/planspiel-direkt-1223/gleich-stunde.mjs` (même minute gelée) : EIN, KATALOG, VORSCHLAG, HEUTEROT, ZIELE, STUNDEOUT. Les autres dates jouées : lundi 28.12. et 01.01.2027 (eingang égal ; stunde contrôlé seul, l'origine ne tourne que dans la KW 52). 35 tests verts dans planspielFassung (9 à moi), UTC et Berlin.
- **Noms** : `eingang` demande AS (Teil `appstand`). `stunde` livre STUNDEOUT, pas STUNDE : STUNDE vient déjà de `graph`.
- **Banc** : FILES, PROFIL15 et MOTTEIL2 n'étaient pas livrés ; il prend les cas de la Chefin par l'app et des valeurs inventées pour les deux autres.

Écarts voulus avec `f/stunde.js` :
1. Les semaines suivent K.montag (4 avant, 2 après). L'origine les écrit en dur et dit « Noch kein Wochenplan » pour les deux suivantes même quand un plan existe ; le Teil montre alors leurs heures, sans perte ni Engpass.
2. `WSTAND`, lu par l'origine, n'est fabriqué par aucun des 56 scripts : le Teil calcule ces semaines lui-même (`standBauen`).
3. L'Engpass vient des données (l'origine écrivait « g3 · Bestätigt »).
4. Le lundi, l'état commun montre la semaine d'avant (décision du 14.12.) : chaque gare commence alors par « KW 52: ».
5. Une condition dont les cas ne sont pas lus dit « nicht gelesen (Offene Fälle) ».

Réserve R3 (dates, semaines, noms, numéros en dur dans `direkt/`), faite le 23.12. à 01:53 par recherche de texte : rien dans c2/direkt-einstellen-1223 @ 6de5892ba71, c2/direkt-lauf-1223 @ 543ad47001c, c2/direkt-sakra-1223 @ 1acdb16a1c4. À refaire quand les autres Teile arrivent.
