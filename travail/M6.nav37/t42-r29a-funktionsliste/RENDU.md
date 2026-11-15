# RENDU — l'écran FunktionsListe, ouvert EN LOCAL sur le 42 contre la base

**M6.nav37 · 2026-11-15T23:39Z** — demande M4 (bus `djd8`, point 2). Rouge neuf du 42 : `r29a-funktionsliste` (cause `840e7f4d3c`).

- Arbres : **`87eff8bbab`** (42) contre **`643d1e3cc2`** (base, et ancêtre direct : `merge-base` = `643d1e3cc2`).
- 4 bancs par arbre : `stamm` › « Mitarbeiter nach Funktion einordnen », profil `master`, **375 et 1280**, clair et sombre. Deux passes par arbre.
- Builds LOCAUX par le harnais, clés `VITE_SUPABASE_*` factices. Rien posé, rien déployé, rien allumé, jamais l'app du staging ni de la prod.

## VERDICT

**L'ÉCRAN NE CASSE PAS AU 42.** Il s'ouvre, il se construit, il se remplit, et il est **identique à la base sur les 4 bancs** : zéro écart, sur aucune des 24 grandeurs relevées. Donc **pas d'URGENT, pas de correctif de code à demander** : le rouge `r29a` est un défaut du BANC.

Et je ne m'arrête pas à « l'écran va bien » : j'ai rejoué à la main le build du banc, et j'ai la raison exacte du rouge. Elle est au point ③.

## ① L'ÉCRAN SE CONSTRUIT — LES MÊMES CHIFFRES DES DEUX CÔTÉS

Sur chacun des 4 bancs, à l'identique entre `87eff8bbab` et `643d1e3cc2` :

| grandeur | valeur |
|---|---|
| section `[data-anker="stammdaten.funktionen"]` | présente |
| boîte à 1280 | top 32, **916 × 948** px ; contenu 914 × 946 |
| boîte à 375 | hauteur **4 377** px (la liste entière, dépliée) |
| en-tête compté | « 5 Mitarbeiter · 5 nicht eingeordnet » |
| éléments dans la section | **324** |
| pastilles | 13 |
| boutons | 12, dont 5 grisés — et **0 grisé sans motif** |
| boutons « Übernehmen » | 6 |
| « nicht eingeordnet » | 6 occurrences |
| caractères de texte | **3 191** |
| placeholders / squelettes de chargement restants | **0** |
| mot « Fehler » / « fehlgeschlagen » | **0** |
| largeur de défilement du document | 375 et 1280 — **aucun débordement** |
| classes CSS (les 25 plus fréquentes) | **aucune différence** |

Le bloc paresseux s'est bien résolu : aucun placeholder ne subsiste, et le compte de 324 éléments pour 3 191 caractères n'est pas celui d'une coquille vide.

## ② L'`import()` DU MODULE ABOUTIT, DANS LE VRAI NAVIGATEUR

`FunktionsListe.jsx` est monté par `faul(() => import(...))` (App.jsx l.677) dans un `StammFaulBlock`. Mesuré par Resource Timing, sur les 4 bancs des deux arbres :

| | base | 42 |
|---|---|---|
| chunk chargé | `FunktionsListe-BbU1eBjZ.js` | `FunktionsListe-BdKe1sza.js` |
| statut HTTP | **200** | **200** |
| octets | **12 298** | **12 298** |
| chunks `.js` de la page | 39 (1280) / 40 (375) | 39 / 40 |
| chunks `.js` en 4xx | **0** | **0** |
| chunks `.js` vides | **0** | **0** |
| « Failed to fetch dynamically imported module » & co. | **non** | **non** |
| limite d'erreur React visible | **non** | **non** |
| requêtes sortantes hors du double | **0** | **0** |

Le hachis du nom de chunk change, les **12 298 octets** sont les mêmes : le même module, compilé par le même outil, livré et exécuté.

**Console** : un seul message par banc, le même des deux côtés, et je l'ai nommé — `admin-accounts` en **404**, une fonction edge que le double REST local n'implémente pas. Artefact du banc local, présent à la base, sans rapport avec cet écran. Détail dans `mesures/les-404.txt`.

## ③ POURQUOI LE BANC r29a EST ROUGE — LE BUILD REJOUÉ À LA MAIN

Le banc ne monte pas l'app : il empaquette `FunktionsListe.jsx` **seul**, avec rolldown, en format **`iife`**, et l'injecte par `addScriptTag`. J'ai rejoué ce build, mêmes options, sur les deux arbres :

- base `643d1e3cc2` → **BUILD OK**
- 42 `87eff8bbab` → **BUILD KO** :

```
Build failed with 1 error:
[INVALID_OPTION] Invalid value "iife" for option "output.format"
  - UMD and IIFE are not supported for code-splitting builds.
    For single entry builds, you can set `output.codeSplitting` to `false`
    to disable code-splitting.
```

Le banc ne garde que la première ligne (`.split("\n")[0]`), donc il affiche « Build failed with 1 error: » et cache la raison. La voici.

**Le mécanisme, chiffré.** Graphe d'import de l'écran :

| | base | 42 |
|---|---|---|
| modules atteints en tout | 102 | 103 |
| modules atteints **par import statique** | **91** | **75** |
| appels `import()` dans le graphe | 22 | 22 |

Le nombre d'`import()` ne bouge pas ; c'est la part statique qui tombe de 91 à 75. Cibles d'`import()` qui ne sont plus atteintes statiquement : à la base `kvEintraege`, `liesZeile`, `verlauf`, `supabase` ; au 42, **les mêmes plus `data/backendFlag.js` et `lib/kvEigen.js`**.

`840e7f4d3c` a remplacé les derniers imports statiques de `data/backendFlag.js` par `lib/schalterKarte.js` — le lecteur pur. Il ne reste donc qu'un seul chemin vers `backendFlag.js` : l'`import()` de `src/supabase.js`. rolldown a enfin de quoi **découper**, et le découpage est incompatible avec `iife`.

**Le rouge est donc le prix d'une réussite de 840e** — « plus aucun chemin statique vers le magasin depuis le graphe de la règle » : c'est exactement ce que le graphe montre. Il tombe sur une option du banc. Le message d'erreur nomme lui-même sa sortie ; je ne tranche pas, le correctif du banc est chez VERLAUF (décision M4, `djd8` point 1).

Note : le composant lui-même, `lib/funktionsliste.js`, `funktionenRepository.js` et `sipo425.js` sont **identiques** entre les deux arbres. Le seul module neuf dans le graphe est `src/lib/lohnEinstellungenWirkung.js`, qui arrive par `lnAbgleich.js ← lohn.js ← … ← funktionsliste.js` ; il n'est pas la cause du refus d'`iife`.

## ④ LES TROIS TERMES, TOUS À ZÉRO

| comparaison | écarts |
|---|---|
| bruit de la base : passe 1 contre passe 2 | **0** sur 4 bancs |
| bruit du 42 : passe 1 contre passe 2 | **0** sur 4 bancs |
| **42 contre base**, passe 1 | **0** sur 4 bancs |
| **42 contre base**, passe 2 | **0** sur 4 bancs |

Le bruit est nul, et l'écart aussi : l'égalité des deux arbres est donc une mesure, pas une coïncidence.

## FICHIERS

- `mesures/passe1-42-contre-base.txt`, `mesures/passe2-42-contre-base.txt` — les 4 bancs, grandeur par grandeur.
- `mesures/bruit-42-p1-contre-p2.txt`, `mesures/bruit-base-p1-contre-p2.txt` — les deux termes de bruit.
- `mesures/le-paquet-du-banc.txt` — le build du banc rejoué, le message entier, le graphe chiffré.
- `mesures/les-404.txt` — le message de console, nommé.

Aucune vignette : cet écran liste des Mitarbeiter du monde de démo et porte donc des prénoms (E78). Toutes les grandeurs relevées sont des comptes, des boîtes, des noms de classe et des noms de chunk — aucun texte libre de l'écran n'est consigné.
