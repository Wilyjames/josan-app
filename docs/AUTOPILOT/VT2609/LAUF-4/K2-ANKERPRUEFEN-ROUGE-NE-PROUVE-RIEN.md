# ⚠ CORRECTION DE MA PROPRE GARDE : `ankerPruefen` ROUGE N'EST PAS UNE PREUVE D'ABSENCE

Tête `a600b434b` sur `l4c-k2`. **Ceci corrige le conseil que j'ai donné à la coordination ce matin**, et
qu'elle a relayé aux cinq producteurs : « vérifie tes ancres par `ankerPruefen` ». La moitié de ce
conseil est bonne, l'autre est dangereuse, et je l'écris avant que quelqu'un ne supprime un pas qui
marche.

## CE QUE J'AI FAILLI PUBLIER

J'ai mesuré les pas posés dans `rezept.schritte` de tout le Drehbuch et résolu chaque nom par
`ankerPruefen` :

```
2 166 pas posés, dont 412 visant un NOM d'ancre
180 pas (43,7 %) dont le nom ne résout pas — 86 noms distincts, 28 jours
```

**J'allais annoncer 180 pas morts. Ils ne le sont pas.** J'ai isolé avant de publier, comme ce matin
sur `fussabdruck`, et le résultat est l'inverse de l'alarme.

## LES TROIS CÉCITÉS DU RELEVÉ, CHACUNE AVEC SON CAS MESURÉ

`codeAnker()` ne lit **que** l'attribut littéral `data-anker` / `data-testid`, une table gelée RENDUE
dans l'expression de ces deux attributs, le prop `anker`, et `data-geste`. **`ankerPruefen` le DIT dans
son propre motif** — « soit c'est le vocabulaire des fiches, soit l'ancre traverse une FONCTION avant
d'atteindre la balise … ce que ce relevé ne suit pas ». Je suis entré dans cette ignorance déclarée en
croyant mesurer l'app.

| # | cécité | cas mesuré |
|---|---|---|
| ① | **attribut CALCULÉ** — `data-anker={…}` construit par une expression | `k2-gemeldet-feld` : refusé par `ankerPruefen`, et `src/modules/einsatzsteuerung/__tests__/w3-namenswahl-schirm.test.jsx:128` exige `data-anker="k2-gemeldet-feld"` dans le rendu. **13 pas posés.** |
| ② | **`id` nu** — `selektorVon` cherche `#<nom>`, le relevé ne collecte pas `id` | `aufg-eingabe-erledigen` : `AufgabePanel.jsx:294` pose `` const feldId = `aufg-eingabe-${b.id}` ``. **4 pas posés.** |
| ③ | **clef de recette de la maison**, pas une ancre du DOM | `mitarbeiter-urlaub`, `teamleiter-aufgabe-zuweisen`… : ce sont les CLEFS des cartes de `scripts/v10/schirm/proben/be/*.mjs` (`"mitarbeiter-urlaub": async (page, o, g) => …`, `be/mitarbeiter-2.mjs:2787`), et les gestes qui les portent nomment leur famille `be/<fichier>.mjs`. **82 des 86 noms.** |

Le compte honnête : sur les 86 noms refusés, **1** est un attribut littéral ailleurs, **82** sont des
clefs de recette de la maison, **3** ne sont nulle part — et les trois s'expliquent aussi (ci-dessous).
**Aucun des 86 n'est démontrément mort.** Mon 180 était du bruit d'instrument, pas une faute de campagne.

## LA RÈGLE, DANS LES DEUX SENS

> **`ankerPruefen` VERT est un bon signal** — l'app porte ce nom, et sa source est citée.
> **`ankerPruefen` ROUGE ne dit rien de l'app** : il dit que *ce relevé-là* n'a pas suivi le nom.
> Avant de conclure à une ancre morte, il faut encore chercher **l'attribut calculé**, **l'`id` nu**, et
> **la carte de recette de la maison** — et seule leur absence à toutes les trois fait une faute.

C'est exactement la discipline que CET a tenue dans son audit du 15.10 : ses trois vraies fautes, elle
ne les a déclarées **qu'après** avoir constaté que le nom existait dans l'app « comme id ou comme classe
CSS, jamais comme data-anker ». Je n'ai pas tenu cette discipline du premier coup ; elle l'avait tenue.

**ET LE VERT A SON ANGLE MORT AUSSI, celui que j'ai trouvé ce matin sur `lehren`** : une ancre peut
résoudre et n'être pas ATTEIGNABLE — `erfahrung.festhalten-speichern` vit dans un `<details>` sans
attribut `open`. Les deux gardes se complètent, et aucune ne se suffit.

## LA SEULE VRAIE FRAGILITÉ QUE CETTE MESURE A SORTIE, ET ELLE EST PRÉCISE

`2026-11-27|verwaltung|funktion|verwaltung-verfall-aufheben#v3` pose le pas `{"klick": "verfall-zurueck-2026"}`.

L'app construit ce `testId` **à partir de l'horloge** :
`VerwaltungBereich.jsx:1986` — `testId={"verfall-zurueck-" + now.getFullYear()}`.

Le geste grave **l'année 2026 en dur** dans un identifiant que l'app recalcule. Il tient tant que
l'horloge de la maison est posée sur la fenêtre VT2609, et il tombe partout ailleurs — silencieusement,
en « ancre absente », pas en défaut d'app.

**LE CORRECTIF EST DÉJÀ ÉCRIT À CÔTÉ, DANS UN GABARIT POSÉ.**
`scripts/v10/lauf4/ecran/rezepte/tor-verwaltungRepository-uebertragVerfallAufheben.json`, même porte,
premier pas : `{"klick": "button[data-testid^=\"verfall-zurueck-\"]", "nav": true}` — **la forme
préfixe**, qui ne grave aucune année. Le geste n'a qu'à prendre la même.

Ce geste n'est pas de mon lot : je le nomme, je ne le touche pas.

## CE QUE JE N'AI PAS MESURÉ, ET QUE JE NE DEVINE PAS

Si les 82 clefs de recette de la maison sont effectivement JOUÉES par le joueur du LAUF 4 — c'est-à-dire
si `be/*.mjs` est atteint depuis `ecran/`, et lesquelles des familles sont chargées. La coordination a
déjà un cas ouvert là-dessus (`be/fuhrpark-1/2/3.mjs` hors des 136 chargées). **Je pose la question, je
ne réponds pas à sa place** : mon relevé ne sait pas exécuter, et c'est précisément ce qui m'a trompé.
`pruefen.mjs` ne flagge aucun de ces gestes, et il dit lui-même pourquoi en tête de fichier : « Il ne
peut PAS dire si une ancre existe dans l'app : cela se mesure à l'écran, ou par le balisage du banc
(`--banc-anker`) ». **L'instrument de cette question existe et ce n'est pas le mien.**
