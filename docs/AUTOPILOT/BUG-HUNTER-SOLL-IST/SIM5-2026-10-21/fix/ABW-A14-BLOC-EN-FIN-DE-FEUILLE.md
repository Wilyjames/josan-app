# ABW-A14-BLOC-EN-FIN-DE-FEUILLE — mon bloc A14 était dans la queue du Wortlaut

**Lot** C · **Branche** `sim5/korrektur-checkliste-a14` · **Fichier** `src/styles.js`
**Cause** la mienne (`00909907c`).

## Le rouge

`src/__tests__/wortlaut-507-ln-unterschrift-scroll.test.js ⑤` — « après le bloc
495, puis seulement des blocs WORTLAUT plus récents, puis la fin ». Le banc lit
dans la feuille tout ce qui suit `fin WORTLAUT 507 ---- */` et exige que cela
commence par `/*` et **finisse** par `fin WORTLAUT \d+ ---- */`, tous numéros
supérieurs à 507.

Vérifié d'abord : ce rouge est absent des **cinq** fichiers `BEFUNDE-M4`
(0 occurrence), comme annoncé.

## La cause

J'avais posé le bloc A14 en **fin de fichier**, à juste titre pour ne décaler
aucune des citations par ligne de `styles.js`. Mais la queue de la feuille est
réservée aux blocs WORTLAUT numérotés, le plus récent en dernier, et la feuille
doit se fermer sur l'un d'eux. Mon `/* ---- fin ANKER-A14 ---- */` la fermait.
Le banc ne masquait rien : il garde l'ordre des blocs.

## A14 n'est PAS un bloc du Wortlaut — mesuré, pas supposé

Aucun numéro de Wortlaut n'est attaché à A14 dans tout le dépôt : seulement
« note 29 », amendée le 22.10.2026. Et ces numéros ne sont pas déductibles —
ce ne sont pas les lignes de `ANFORDERUNGEN-WORTLAUT.md` (sa ligne 517 parle
d'autre chose que le bloc `WORTLAUT 517`). **Lui fabriquer un numéro aurait été
inventer une entrée du Wortlaut**, ce que la campagne interdit. Je ne l'ai pas
fait.

## Ce que la maison fait d'un bloc non-Wortlaut, et son précédent exact

Mesuré sur toute la feuille : une soixantaine de blocs étiquetés
non-WORTLAUT (`== ANKER-xxx ==`, `== QMn-xxx ==`, `== LOT-F-M ==`,
`REDESIGN-311-*`, `F1-*`…) vivent dans le **corps**, jusqu'à
`fin RESPIRATION` (l.19472). La queue WORTLAUT vient après.

Et il y a un précédent **exactement** à l'endroit utile : le bloc
`/* ---- fin passe Heute bureau ---- */` (17.10.2026), qui n'est pas un bloc
WORTLAUT, est déjà posé **entre** `fin WORTLAUT 495` et l'en-tête
`WORTLAUT 507`. C'est là que le bloc A14 est désormais, juste après lui.

## Pourquoi ce n'est pas un « 1:1 » littéral, et pourquoi sa raison est tenue

Il m'était demandé un remplacement 1:1 « parce que `styles.js` est cité par
ligne ». Un déplacement décale des lignes : je ne peux donc pas prétendre avoir
fait un remplacement ligne pour ligne, et je ne le prétends pas. Mais la RAISON
du 1:1 est tenue, et mesurée :

- aucune citation n'existe au-delà de la ligne **21100** (mesure sur tout le
  dépôt) ;
- le déplacement n'affecte que les lignes **21130 → 21271** ;
- le fichier garde ses **21320** lignes, et le bloc est déplacé à l'identique
  (45 lignes, contenu inchangé) ;
- **sur les 139 citations de `styles.js` du dépôt, ZÉRO ligne citée a changé de
  contenu** (vérification ligne par ligne, avant/après).

La seule alternative strictement 1:1 était de renuméroter le bloc en WORTLAUT,
donc d'inventer un numéro. Entre inventer une entrée du Wortlaut et déplacer un
bloc dans une zone que rien ne cite, j'ai pris la seconde, et je la nomme.

## Mesure

| | |
|---|---|
| la feuille finit par | `/* ---- fin WORTLAUT 517 ---- */` |
| le reste après 507 commence par `/*` | oui |
| le reste finit par `fin WORTLAUT \d+ ---- */` | oui |
| numéros du reste | 511, 513, 512, 517 — tous > 507 |
| `wortlaut-507`, `u3-checkliste-charte-und-sprachen`, `wortlaut-474` | **80 essais, 80 passés** |

J'ai ajouté le banc `wortlaut-474-portrait` au rejeu de moi-même : il tient une
règle sur la MÊME queue (`reste.endsWith("`;")`), plus souple, et c'est pour
cela qu'il ne rougissait pas. Il reste vert.
