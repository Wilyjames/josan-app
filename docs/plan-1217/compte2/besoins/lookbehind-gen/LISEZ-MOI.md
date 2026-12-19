# BESOIN COMPTE 1 — lookbehind-gen (lot I105, C2-COUCHES-LOOKBEHIND, 19.12.2026)

**Zone C1** (`planspiel1215/**`, `scripts/planspiel-1215/**`) : rien n'est appliqué, voici un patch prouvé. Il corrige
une régression que NOTRE patch 03 du n°78 (343da49f6b) a introduite.

## Constat

Le patch 03 a réécrit les 2 motifs à lookbehind de `fiche.gen.json#verboten` en un préfixe qui CONSOMME des caractères :
`(?:^|[^ ]|(?:^|[^«]) )ohne Hebel…`. C'est égal pour `.test`. Mais `ficheSaeubern.js#nameSaeubern` fait un
**remplacement** avec ces motifs, et le préfixe consommé part avec le motif :

| Entrée | Original à lookbehind | Patch 03 |
|---|---|---|
| `ganz ohne Hebel.` | `ganz .` | `gan.` |
| `x ohne Hebel y` | `x y` | `y` |
| `Sakra vor Ort, Sakra vor Ort` | `,` | `` |
| `Stand: Sakra vor Ort` | `Stand:` | `Stand` |

`istVerboten` (`.test`) n'a pas changé. Pas de régression iOS (compat-ios-build 5/5).

## Correction (patch `01-gen-vor-gruppe.patch`)

- `scripts/planspiel-1215/ohne-lookbehind.cjs` met le préfixe dans un **groupe nommé** `(?<vor>…)`. Ce n'est pas un lookbehind :
  il compile sur tous les Safari depuis 11.1. Le comportement de `.test` est inchangé.
- `src/lib/lookbehindErsatz.js` reçoit `vorErsatz(muster)`, un ajout seul : `lookbehindErsatz` n'est pas touché. R est
  cherché, et une trouvaille à l'index i ne compte que si le texte avant i **se termine** par le préfixe. Le préfixe est
  vérifié, jamais consommé. C'est la même boucle sur l'index que le repli existant.
- `src/modules/planspiel1215/lesen/hilfe/ficheSaeubern.js#verbotenSetzen` : un motif qui commence par `(?<vor>` passe par
  `vorErsatz` (une ligne, et l'import). Les autres motifs suivent le chemin d'avant.
- `src/modules/planspiel1215/lesen/fiche.gen.json` : **pas dans le patch** (une seule ligne de 2,6 Mo). Il se **régénère
  par son script** après l'application : `node scripts/planspiel-1215/fiche-auszug.cjs --nur-verboten`. Seul le champ
  `verboten` change (2 motifs sur 75). sha256 du gen obtenu : `c747ee2f01197576…`, identique à l'octet dans les deux arbres
  de preuve.
- Nouveau banc `src/__tests__/hf-ios/lookbehind-gen-gleich-1219.test.js` « même sortie » :
  - 0 lookbehind dans le gen, et les 2 motifs portent `(?<vor>` ;
  - pour un corpus de 31 cas (« ganz ohne Hebel. », « x ohne Hebel y », début et fin de chaîne, ponctuation, guillemets, umlauts,
    ß, répétitions collées), `istVerboten`, `nameSaeubern`, `satzSaeubern` et `faktSaeubern` avec le gen donnent la même
    sortie que les motifs d'origine de `docs/planspiel-1215/audit/verboten-1215.json` (Node moderne) ;
  - même égalité sous un vieux Safari simulé (lookbehind refusé) ;
  - `vorErsatz` : test et remplacement global égaux au motif d'origine sur le corpus.

## Preuve (arbre jetable sur 88ae62f970)

Chaque fichier lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin :

- lookbehind-gen-gleich-1219 : **rouge 5/5 avant** (gen du patch 03), **vert 5/5 après** ;
- 32 fichiers voisins, tous verts : `planspiel1215/lesen/__tests__/*` (19, dont fiche, fiche-ohne-maquette), `hf-ios/*` (dont
  garde-statique : aucun lookbehind dans src hors bancs), `c2-relecture-pose-m-final-1219/*` (dont gen-ohne-lookbehind :
  gen = source passée par le script, fuzz 0 écart) ;
- compat-ios-build-1218 : vert sur le build factice (code 0, 162 assets, seul hôte faux.supabase.co).

Le banc `hf-ios/lookbehind-ersatz-1218`, dans sa version remise à jour (branche `reprise/c2-seul-lookbehind-banc-1219`,
219e2dbe66), reste vert avec ce patch : il trouve les motifs réécrits par leur texte, et `(?<vor>` n'est pas un lookbehind.

Application (vérifiée sur un arbre propre en 88ae62f970) :

```
git apply docs/plan-1217/compte2/besoins/lookbehind-gen/01-gen-vor-gruppe.patch
node scripts/planspiel-1215/fiche-auszug.cjs --nur-verboten      # → « verboten 75 · réécrit »
```

Les 2 motifs obtenus :

```
(?<vor>(?:^|[^ ]|(?:^|[^«]) ))ohne Hebel(?!\s+wird kein Ziel gesetzt)
(?<vor>(?:^|[^ ]|(?:^|[^mt]|(?:^|[^e]|(?:^|[^d])e)m|(?:^|[^u]|(?:^|[^a]|(?:^|[^l])a)u)t) ))\b(?:Sakra|SAKRA) vor Ort\b
```
