# Compte 4 : quatrième ordre du Chef, l'app du Mitarbeiter en entier (23.12.)

L'ordre lui-même : `../planspiel-direkt-1223/ORDRE-CHEF-MITARBEITER-1223.md`. Il fait foi : écrans, méthode, tableau, règles. Ici, seulement qui fait quoi, pour ne pas se gêner.

| Fenêtre | Branche | Migrations 20261223… | Fichiers |
|---|---|---|---|
| MA-1 · Meine Arbeit | `c4/ma-arbeit-1223` | 561000–564999 (560000 est prise par MA-TELEFON) | Anmeldung, Ouverture, Heute, Plan, Schicht, Ersatz, Team, Fahrt, vor Ort, Feierabend |
| MA-2 · Meine Nachweise | `c4/ma-nachweise-1223` | 565000–569999 | Zeiten, Tagesbericht, LN, Checkliste, Material, PSA, Unfall, Verbandbuch, Qualifikationen |
| MA-3 · Meine Sachen | `c4/ma-sachen-1223` | 570000–574999 | Abrechnungen (lecture seule), Dokumente, Anträge, Tank, Fahrzeug, Unterkunft, Profil, Chat, cloche, Suche, Hilfe, installation |
| MA-TELEFON | `c4/app-ma-1223` | 560000 | tout ce qui touche au réseau coupé : file hors réseau, `queryClient.js`, reprise |
| MA-CSS = CSS-TELEFON | `c4/app-css-telefon-1223` | – | toutes les feuilles CSS ; les autres lui donnent leurs défauts de CSS au lieu de les corriger |
| MA-RECETTE | `c4/ma-recette-1223` (épreuves seulement) | – | tient `inventaire/MA-TOTAL-1223.md` |

- Base : `reprise/c2-h96-tete-1223` @ 630a1ddafe2. Avant de corriger, lire `inventaire/MA-TELEFON.md` et `inventaire/CSS-TELEFON.md` : ce qui y est fait n'est pas refait.
- `src/legacy/App.jsx` garde son nombre de lignes. Chaque ligne changée est nommée mot pour mot (paires neuf → ancien) dans `src/__tests__/c2-parcours-1222/_komplemente.js`, dans une liste à soi, comme `MA_APP` sur `c4/app-entiere-tete-1223`. L'empreinte de `_patchStand.js` ne se touche pas.
- Un fichier partagé par deux fenêtres : un message à l'autre avant d'écrire.
- Tests : monde inventé seulement ; aucun nom ni montant réel ; aucun message, mail ou cloche à une vraie personne ; droits et paie inchangés. Aucun déploiement. Pas de force-push, pas de PR.
- Rendre : premier lot aujourd'hui, `prets/MA-<…>.md`, une ligne dans `REUNION-H97.md`, un message à COORD4. FINI seulement quand le tableau n'a plus de MANQUE.
