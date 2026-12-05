# Relecture NZ — M12 lot 4 « emoji Fuhrpark » (m12/lot4-emoji-1205)

**SHA relu : 37202e723b** (base prod 8de73ed3ef, contenue). Clé client `fuhrpark:emoji_lot4_1205`, livrée AUS, sans migration.

## Verdict : **GO** sur 37202e723b

## Constats
1. **AUS = la prod, au caractère près.**
   - Banc à moi, hors dépôt, sur le harness fuhrpark-lot3 avec la base et la tête servies côte à côte. 13 vues × {clé lot 3 AN, AUS} × {1280 clair, 390 sombre}. `.content` innerHTML (ids useId neutralisés des deux côtés) et innerText : **52/52 identiques**, 0 erreur de page.
   - Toasts : `fz4Toast(e, t)` rend `e + " " + t` sous AUS. Les 30 sites ont été relus au diff mot à mot (17+1+1 dans FuhrparkBereich, plus les 11 autres fichiers). La chaîne est la même à l'octet, y compris les concaténations (`zText`, `fotoWartetZusatz`, gabarit `✓ ${…}`).
   - Banc lot4-emoji-toast : « clé AUS : la chaîne d'hier ».
2. **Les 8 bancs du commit 18282dd059.**
   - Seul le littéral change.
   - Le nombre d'`expect(` est identique avant le commit, après, et en prod (27, 52, 13, 38, 56, 50, 37, 25).
   - Aucune assertion n'est retirée ni affaiblie : un `indexOf` raté rendrait -1 et ferait échouer S136 et KONF2.
   - k4-plus-formulare injecte `fz4Toast` sous sa forme AUS (`(e,t)=>e+" "+t`), comme les autres aides du corps exécuté seul. C'est nécessaire et neutre.
   - Le texte d'hier reste épinglé sous AUS par lot4-emoji-toast (fz4Toast et fz4I AUS, au caractère près) et par lot4-emoji-browser (les épinglés 🗑 ✎ ⛔ ⚠ sont vus sous AUS).
3. **Fichiers intouchables.** Le diff 8de73ed3ef..37202e723b compte 22 fichiers. Aucun n'est App.jsx, styles.js, roles.js, AuthGate.jsx, un CSS commun ou lohn.js.
   - Le toast commun n'est pas modifié. Il n'existe qu'une source de `toast` (App.jsx:1197, `toastText` rend tel quel un non-texte). L'affichage `{t.msg}` (App.jsx:3304) rend un élément.
   - Tous les hôtes (FuhrparkBereich, App MA, ProfilMaquette) reçoivent ce même toast.
   - Seule la remise à zéro « ⏳ » ne lit que les chaînes, et ce cas ne concerne pas ce lot.
4. **Bancs.**
   - Lot4 (2 fichiers) **rouge sur la base** : 10 rouges et 9 verts, comme M12 l'annonce.
   - **Vert sur la tête** : les 10 fichiers changés, 118/118 en UTC et en Berlin.
   - Suite voisine, 922 fichiers (src/modules/fuhrpark + tout banc qui nomme fuhrpark/fzIkon/tuevNeu/FahrzeugBedarf), sur la tête : 914 verts, 6 skip, 2 rouges en UTC comme en Berlin, aucun dû au lot.
     - `t36/e2-stammdaten-gleiches-dom` (4 tests) : **rouge aussi sur la prod 8de73ed3ef seule**, en UTC et en Berlin (longueur HTML +15). C'est un défaut de la prod, sans rapport avec le Fuhrpark. Je le signale à M3 à part.
     - `lauf4/banc-spielen` : exige TZ=Europe/Berlin et refuse UTC par construction (vert en Berlin).
     - Berlin, sous charge : `zero-ouv-1111/p029` rouge, puis vert seul sur la tête.
   - Les rouges signalés par M12 (zwilling-rejeu-reglage R2, netz-signal-schwelle ①) et un rouge de temps vu chez moi en charge (zwilling-lernen-komplett ⑦, 50,6 > 50) : **verts seuls en Berlin, base ET tête (3 fichiers, 57/57)**. Ils ne dépendent pas du lot. Aucune borne n'a été relevée.
5. **Captures** : 8 relues sur 48.
   - fzkosten 1280 clair vorher/nachher, fzereignis 390 sombre vorher/nachher, fzversicherung 1280 sombre, fzliste 390 clair, fzzuord 1280 clair, fzprotokoll 390 sombre.
   - Les icônes au trait (stift, kreuz, alert) remplacent ✎ 🗑 ⚠. Pas de débordement. Restent les loupes 🔍 et « 🔗 Verbunden » des composants communs, comme annoncé.
   - Remarque : il n'y a pas de captures de la tête sous AUS (vorher = la prod). L'égalité AUS repose sur le constat 1, qui la prouve au DOM.
6. **Build avec des adresses factices** : OK, **140 assets** (= MAX_ASSETS). 0 référence de projet Supabase, la fausse adresse est présente, dist/ effacé.

## Remarques non bloquantes
- `tuevNeu.js` (.js) importe maintenant `fzIkon.jsx`, donc React et LinienIcon, dans un module de logique. C'est sans effet au build (140 assets) ni aux bancs, mais à garder en tête si tuevNeu doit un jour tourner hors Vite.
- Sous AN, un toast-élément ne passe plus par `fehlerKlartext`. C'est sans effet : ces messages sont des succès ou avertissements déjà traduits par `tt`, pas des erreurs brutes.
