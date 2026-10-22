# X16 — clefs tt() encore manquantes dans une des cinq langues traduites

Mesure statique du 2026-10-22T14:38:32.114Z, script `scripts/sim5/_x16-couverture-i18n.mjs` (lecture seule, aucun compte, aucune correction).

**Portee** : les sept proprietaires effectivement cites par un ecart X16 dans `ROUTAGE.jsonl` (32 lignes `ABW-X16-LANG-*`) — O1, O3, O4, O5, O6, O7, O8. **O2 n'y figure jamais** (fichiers de logique pure, sans JSX ni `tt()`) et n'est donc pas releve ici.

**Ce que le banc officiel `src/__tests__/i18n.coverage.test.js` couvre deja** : tous les `tt()` des fichiers `.jsx` de `src/` — VERT au 22.10 (10/10 tests rejoues avant cette passe, avec les quatre autres bancs i18n : `i18n.doublons`, `i18n.logik`, `i18n.material-antraege`, `i18n-tardif-les-841-ko-ne-partent-plus-au-demarrage` — 38/38 tests verts au total). **Ce que ce script ajoute** : les `tt()` ecrits dans des fichiers `.js` (logic.js, repository.js, etc.), que le banc officiel ne parcourt pas (son `fichiersJsx()` ne lit que `.jsx`).

Fichiers source scannes au total : 836 (dont 342 hors des huit perimetres nommes par PERIMETRES-SIM5.md — non releves ici, ni a O1-O8 ni a personne d'autre). Clefs `tt()` distinctes verifiees dans les sept perimetres X16 : 8207. **Clefs manquantes dans au moins une langue : 0.**

## O1

Fichiers lus : 8 `.jsx` + 6 `.js` ; 1699 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O3

Fichiers lus : 30 `.jsx` + 47 `.js` ; 939 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O4

Fichiers lus : 25 `.jsx` + 77 `.js` ; 1406 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O5

Fichiers lus : 28 `.jsx` + 49 `.js` ; 1479 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O6

Fichiers lus : 45 `.jsx` + 46 `.js` ; 1693 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O7

Fichiers lus : 47 `.jsx` + 54 `.js` ; 798 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O8

Fichiers lus : 24 `.jsx` + 8 `.js` ; 193 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## Note de methode

Memes exclusions que le banc officiel (`TERMES_INTERNATIONAUX` — noms de maison, sigles, unites deja juges non traduisibles). Un fichier hors des huit perimetres nommes (ex. `src/data/repositories/*` autres que les deux cites, `src/i18n*.js` lui-meme, `src/App.jsx` racine s'il existe) n'est rattache a AUCUN proprietaire par ce script et n'apparait donc dans aucune section ci-dessus — ce n'est pas une absence de dette, c'est un angle mort de perimetre, a signaler separement si des `tt()` non couverts s'y trouvent.

**⚠ Ce que ce script NE mesure PAS** : il ne verifie que les clefs DEJA passees a `tt("...")`. Les textes ecrits en dur, JAMAIS passes par `tt()`, sont une famille de defaut DIFFERENTE et DEJA TRACEE ailleurs — ex. `ROUTAGE.jsonl` (`ABW-X16-LANG-01/04/07/10/13` etc.), ou `src/modules/datencenter/logic.js` porte `AUTO_NAME.anfrage` (« Anhang Anfrage ») en constante brute, jamais passee a `tt()`. Verifie sur cette passe (grep cible) : **aucun `tt()` n'existe dans `logic.js`** (0 occurrence), donc ce fichier precis ne pouvait de toute facon pas apparaitre dans les tableaux ci-dessus — sa dette reste entierement dans `ROUTAGE.jsonl`, pas ici. Un recensement des textes hors `tt()` demanderait un script distinct (et un risque de faux positifs plus eleve : texte technique, log, nom de variable).

