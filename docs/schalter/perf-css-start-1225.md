# `perf:css_start_1225` — d'abord les règles que le démarrage peut employer, le reste après la première image (interrupteur de BUILD)

**Interrupteur** : au build, `VITE_PERF_CSS_START_1225=an` (`build-schalter.json`). Il lui faut `VITE_PERF_CSS_DATEI_1223=an` et `VITE_PERF_MA_LEICHT_1223=an`. **AUS** : aucun plugin, le build d'hier.

**Pourquoi** : la feuille de l'app (2,6 Mo, 379 Ko compressés) arrive en entier avant la première image. En 4G lente, c'est près de 2 s de réseau.

**Ce que fait AN** (`scripts/lib/css-start-1225.mjs`, `src/lib/appStilLaden1223.js`)
- À chaque build, une feuille de départ est calculée : une règle y reste si chaque classe et chaque id de son sélecteur peut sortir du code du démarrage, écrit tel quel ou formé (`kf-${x}`). Dans le doute, elle reste. 179 Ko compressés.
- Aucune liste à tenir. La feuille en deux temps du 22.12. (`perf:css_kritisch_1221`) relevait les écrans un par un et avait oublié « Profil wählen ».
- La feuille entière suit la première image : dès qu'une pièce tardive la demande, sinon après 2,5 s. Elle prend la place de l'autre, au même endroit du `<head>` : l'état final est celui d'hier.
- Ce qui se charge après le démarrage (`faul()`, groupes tardifs de `bueroTor.jsx`) n'est montré qu'avec la feuille entière : jamais une pièce sans styles.
- Seulement sur `/`, `/lage`, `/ma`, `/ma/plan`, `/ma/heute`. Une autre adresse prend tout de suite la feuille entière.
- La feuille entière tombe : l'essai reprend seul toutes les 4 s, et la pièce qui l'attend fait comme pour un morceau de code manquant.
- Hors ligne : les deux feuilles sont dans la réserve du Mitarbeiter. Un fichier de plus dans le build.

**Retour** : retirer la ligne et reconstruire. Aucune donnée, aucune migration, aucun droit.

## Prouvé dans l'app montée (`scripts/css-messung-1223/start-feuille-1225.mjs`)
La feuille entière est retenue sur le réseau ; chaque élément visible (`::before` et `::after` compris) est lu avec l'une puis avec l'autre, plusieurs fois pendant le démarrage.
- 16 profils et « Profil wählen », 390 et 1440, clair : 34 sur 34 sans différence. Sombre (chefin, mitarbeiter, lohn, « Profil wählen ») : 8 sur 8.
- Contre-épreuve, règles de « Profil wählen » abîmées exprès : le banc devient rouge.

**Limites** : un nom de classe venu d'une donnée du serveur, écrit nulle part dans le code, ne serait stylé qu'avec la feuille entière. Pas essayé : un vrai iPhone.

**Profil** : tous. **Standardwerte** : 2,5 s (`VOLL_NACH_MS`) et 4 s (`WIEDER_MS`), dans `src/lib/appStilLaden1223.js`.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
**Empfehlung: an.**
