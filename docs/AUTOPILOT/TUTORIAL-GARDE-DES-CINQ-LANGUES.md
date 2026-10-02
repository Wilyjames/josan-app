# Le garde des cinq langues du Tutorial — ce qui a été mesuré le 02.10.2026

Wortlaut 347. Fenêtre 3, branche `redesign-311`.

## Ce qui a été cherché, et pourquoi

En posant les traductions du chapitre « statistiker », le banc général des
traductions (`src/__tests__/i18n.logik.test.js`) n'a réclamé que **neuf** des
textes du fichier, alors que le chapitre en affiche trente et un. Un garde qui
en demande neuf sur trente et un ne demande pas des traductions : il demande ce
que sa recherche sait voir.

## Le fait, mesuré

Ce banc cherche les textes dans le **source** avec deux expressions
régulières (lignes 30 et 31). La seconde,

    /^\s*[a-z_]+:\s*"([^"]{3,})",?\s*$/gm

exige que la chaîne soit suivie de la **fin de ligne**. Deux formes d'écriture
parfaitement ordinaires lui échappent donc :

* `satz: "…" },` — la phrase et l'accolade de fin sur la même ligne ;
* `merke: [ "…", "…" ]` — une chaîne dans un tableau, sans nom de champ devant.

Relevé sur les trois chapitres du dépôt, en faisant tourner les deux motifs du
banc tels quels :

| fichier | phrases affichées | vues par le garde | échappent |
|---|---|---|---|
| `einsatzleiter.js` | 22 | 6 | 16 |
| `mitarbeiter.js` | 30 | 12 | 18 |
| `statistiker.js` | 31 | 9 | 22 |
| **total** | **83** | **27** | **56** |

## Ce qui n'est PAS cassé, vérifié avant d'alerter

Les 83 phrases ont bien leurs cinq langues, cherchées dans les **deux**
dictionnaires (`src/i18n.js` et `src/i18n.auto.js`), ainsi que les 64 chaînes de
`PROFIL_TEXT`. Zéro absence en service. Les trois auteurs avaient traduit tout,
y compris ce que ce garde-là ne leur réclamait pas.

## La correction de ma propre conclusion

J'ai d'abord écrit que ce garde « aurait laissé passer l'absence ». **C'était
faux**, et c'est la fenêtre 1 qui l'a dit : un second garde existe,
`src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js`, cas « les
six langues », et il lit les **objets** des chapitres par
`scripts/tutorial/texte.mjs`. L'absence aurait rougi là.

J'avais appliqué la règle « une absence ne se prouve pas en cherchant à un seul
endroit » aux dictionnaires, et je l'avais oubliée pour les **gardes**. Chercher
une faille à un seul endroit se trompe exactement comme chercher une traduction
à un seul endroit.

## Ce qui a été fait

La régex de `i18n.logik` n'a **pas** été élargie, et c'est une décision de la
fenêtre 1 : ce banc balaie tout `src/`, et l'élargir ferait rougir des dizaines
de fichiers qui ne sont pas de l'écran. Décision tranchée, pas contournée.

Un banc ciblé a été ajouté,
`src/lib/tutorial/__tests__/kapitel-chaque-phrase-affichee-a-ses-cinq-langues.test.js`.
Il ne refait pas la liste des textes : il importe `tutorialTexte()` de
`scripts/tutorial/texte.mjs`, parce que deux listes finissent par diverger et
que personne ne saurait alors laquelle a tort. Il n'apporte que deux choses que
les bancs existants n'avaient pas :

1. **Il appelle la fonction de traduction de l'écran** (`ttFor`, après
   `uebersetzungenEinmischen`) au lieu de vérifier qu'une clé se trouve dans un
   fichier. Une clé rangée dans le mauvais bloc de langue existe sans jamais
   sortir ; ce qui compte n'est pas qu'une chaîne soit écrite quelque part,
   c'est que `tt()` la rende.
2. **Il relit la liste des champs chez le joueur.** `texte.mjs` nomme les
   champs qu'il relève un par un, et rien ne l'avertirait le jour où un écran
   affiche un champ de plus. Le banc lit donc les champs que les trois écrans
   passent à `tt()`, et il exige que `texte.mjs` les connaisse — et que les
   trois écrans qu'il nomme en dur soient bien les trois qui existent.

Trois gardes l'empêchent de devenir muet : un témoin positif, un témoin
**négatif** qui doit échouer à traduire une phrase inventée, et un plancher sur
le nombre de phrases parcourues. Un banc qui parcourt zéro phrase est vert.

## Ce que cela coûterait de l'oublier

Le texte qui échappe le plus au garde général est `satz`, et c'est celui que
`TutorialSpieler.jsx` passe à `vorlesen()`. Non traduit, il ne serait pas
seulement affiché en allemand : il serait **lu à voix haute** en allemand à
quelqu'un qui a choisi le turc.
