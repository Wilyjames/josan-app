# K7 vers K4 : la regle du motif de collision, en spec, banc et patch

Rendu du 13.10.2026, sur la decision de la coordination : `scripts/v10/lauf4/kontrollen.mjs` a UN propriétaire de fichier, K4, et ce lot devient livreur de regles. Rien n'est a appliquer sans lecture : la spec fait foi, le patch n'est qu'une commodite.

## 0. Ce qui a deja survecu au socle, et ce qui manque

Mesure faite par moi contre `origin/v2-socle` (tete `ea938a4f4`), par presence des symboles et par diff des modules :

| apport | etat au socle |
|---|---|
| l'adresse d'ecran des lecteurs (`schirmFuer`, `adressierbar`, `maOnglet`) | **present** |
| l'ancre verifiee contre le code (`ankerPruefen`, `code-anker.mjs`) | **present**, et AMELIORE par le socle (separateur de chemin) |
| la clef de `eingabe.basis` (`basisFuer`, `basis-tabelle.mjs`) | **present**, regle durcie intacte, et AMELIORE de meme |
| `torort.mjs` | present, identique |
| **la phrase de collision (`kollisionMotif`, `KOLLISION_GABARIT`)** | **ABSENT** : zero occurrence |

**Une seule regle manque donc, et c'est l'objet de ce rendu.** J'ai par ailleurs repris dans ma branche les deux ameliorations du socle sur mes propres modules (`basis-tabelle.mjs`, `code-anker.mjs` : le chemin cite en slashes et non avec le separateur de l'OS qui regenere), pour qu'une fusion de ma main ne les annule pas.

## 1. L'invariant, et pourquoi il passe avant la regle

**UN GESTE DE REFUS DONT LE MOTIF EST VIDE EST UN DEFAUT.** `motifPasst` (`scripts/v10/lauf4/banc/ergebnis.mjs`) commence par `if (!erwartet) return true` : un attendu vide accepte TOUT, y compris un refus qui n'a rien a voir. Un tel geste ne peut plus jamais rougir, il est AVEUGLE.

Ma premiere version de cette regle mettait le motif a `null` quand la clef ne se lisait pas, sur la foi d'une consigne qui a ete rectifiee depuis. **La spec porte donc la correction : sans clef lisible, on GARDE LE GABARIT, jamais null.**

## 2. Les deux semantiques, mesurees, parce qu'elles expliquent tout le va-et-vient

**LA TETE DE CHAQUE MESURE EST NOMMEE, parce que la reponse en depend.** K4 integrera cette regle sur un arbre ou le gabarit PASSE : s'il lit « impossible » sans la tete, il croira a un defaut qui n'existe pas chez lui.

| `motifPasst("Kollision: {key}", "Kollision: state:material")` | tete | ou |
|---|---|---|
| **false** | `lauf4-k7-woche3` a `0f3701767` | `banc/ergebnis.mjs:96` : un simple `includes`, sans joker |
| **true** | `v2-socle` a `ab3ce97d6` | l'accolade devient un joker `[\s\S]*?` |

La coordination a repris la mesure sur quatre branches en EXECUTANT la fonction : le gabarit passe au socle, chez K4 et chez K11, et ne passe QUE chez ce lot. **Donc « 474 attendus impossibles » etait vrai ici et faux ailleurs**, et la regle vaut comme resserrement partout.

**ET IL NE FAUT PAS LIRE CETTE FONCTION, IL FAUT L'APPELER.** Au socle, `motifPasst` ne fait plus que TROIS lignes (`banc/ergebnis.mjs:186-188`) et DELEGUE a `motifVergleich` (`:207`) : la semantique a demenage derriere un appel, et un grep de son corps ne voit plus rien. Une garde derriere un alias est invisible, et c'est ce qui a fait circuler puis rectifier deux fois la meme question en une matinee. C'est pourquoi le banc livre avec cette spec IMPORTE la fonction reelle et l'interroge au lieu de recopier sa regle.

Au socle, le gabarit est donc **satisfiable ET discriminant** (il refuse « Zugriff verweigert »). Nommer la clef mesuree n'est pas la reparation d'un attendu casse : c'est un **RESSERREMENT**, du joker au strict, qui prouve en plus que la porte ecrit la bonne clef. Le banc livre avec cette spec INTERROGE le juge au lieu de recopier sa regle, pour qu'il ne rougisse pas le jour ou la maison change de semantique.

## 3. La regle

1. La phrase de collision de la source est `new Error("Kollision: " + k)` ou `k` est LA CLEF du magasin : `src/supabase.js:314` au socle (`:289` sur un arbre plus court de 25 lignes). La reprise est `mitWiederholung`, `src/lib/storage.js:1515` au socle (`:1505` ici).
2. La clef que la porte ecrit se LIT dans la source, porte par porte : `basisFuer(tor, { datei })` de `scripts/v10/lauf4/basis-tabelle.mjs` rend `basis.filter.key` sous la forme `eq.<clef>`, avec la ligne du `sSet` qui l'ecrit.
3. Quand la clef se lit : le motif est `Kollision: <clef>`, et le geste cite la ligne de la mesure (`clefQuelle`).
4. Quand elle ne se lit pas (plusieurs magasins, clef calculee, rpc, magasin en memoire) : **le motif reste le gabarit**, et le geste nomme la lacune (`lacune`).
5. **Toute accolade compte**, pas seulement `{key}` : une fiche ecrit `Kollision: {clé}` en francais (mesure du banc ⑤ sur `planungRepository.writeIndex`). Le gabarit garde est ramene a UNE forme.

## 4. Le patch, en trois morceaux, a lire avant d'appliquer

Le fichier a diverge (1 379 lignes au socle, 1 342 ici) : un `.patch` ne s'appliquerait pas. Voici les trois morceaux, a porter a la main.

**① La constante devient une fonction, et le gabarit a un nom.**

```js
export const KOLLISION_QUELLE = "src/supabase.js:314";
export const KOLLISION_REPRISE = "src/lib/storage.js:1515"; // mitWiederholung
export const KOLLISION_GABARIT = "Kollision: {key}";
export const kollisionMotif = (clef) => (clef ? `Kollision: ${clef}` : KOLLISION_GABARIT);
export const KOLLISION = Object.freeze({ quelle: KOLLISION_QUELLE, reprise: KOLLISION_REPRISE });
```

**② Dans la famille `veraltet`, la clef est lue avant l'attendu.**

```js
const kb = basisFuer(t.porte, { datei: t.datei });
const kClef = kb.basis ? String(kb.basis.filter[Object.keys(kb.basis.filter)[0]]).replace(/^eq\./, "") : null;
const kMotif = kollisionMotif(kClef);
const istGabarit = (m) => /^Kollision:\s*\{[^}]*\}$/.test(String(m || ""));
const c = istGabarit(f.cas && f.cas.motif) ? { ...f.cas, motif: kMotif } : f.cas;
const erw = c.ergebnis === "refus" ? refus(c, `${t.porte}#STALE`) : { ergebnis: "ok" };
```

**③ La valeur relue et la preuve portent la meme phrase, et la citation de la mesure.**

```js
erw.werte = [
  { was: "collision du magasin", wert: kMotif, quelle: KOLLISION.quelle,
    ...(kClef ? { clefQuelle: kb.basis.quelle } : { lacune: kb.grund }) },
  { was: "état final", wert: glatt(c.endzustand) },
];
// et dans pruefungen :
kollision: { ...KOLLISION, motif: kMotif, ...(kClef ? { clefQuelle: kb.basis.quelle } : { lacune: kb.grund }) }
```

`basisFuer` s'importe de `./basis-tabelle.mjs`, deja present au socle.

## 5. Le banc

`src/__tests__/lauf4/kontrollen-motif.test.js`, cinq tests, de cette main et livre avec la spec. Il importe le VRAI `motifPasst` et mesure ce que ce juge-la fait des accolades, puis affirme ce qui est vrai des deux cotes :

1. un attendu vide accepte tout : la raison de l'invariant ;
2. la clef mesuree est acceptee et discrimine, y compris contre une AUTRE clef ;
3. le gabarit survit a l'absence de clef, et ce qu'il vaut se lit du juge ; dans les deux semantiques il vaut mieux que le vide ;
4. **l'invariant sur la sortie du generateur en memoire** : aucun refus a motif vide, et aucun « ok » a motif de refus ;
5. aucune phrase de collision ne reste a l'etat de gabarit quand la clef se lit, et un gabarit garde nomme toujours sa lacune.

Il appelle `erzeugeKontrollen()` et n'ecrit aucun fichier : il mord donc AVANT une regeneration, et non apres comme le scanner de la porte du push.

## 6. Mesures a la livraison

Sur l'arbre regenere avec cette regle, les 7 237 gestes des 86 fichiers :

| | |
|---|---|
| refus a motif PLEIN | 1 990 |
| « ok » a motif VIDE | 5 247 |
| « ok » a motif PLEIN | 0 |
| **refus a motif VIDE** | **0** |
| occurrences qui nomment la clef mesuree | 752 |
| occurrences qui gardent le gabarit, lacune nommee | 232 |

Le banc est vert, 5 sur 5, et il a trouve en passant la fiche a l'accolade francaise.

## 7. L'epreuve d'acceptation : `node --check` NE SUFFIT PAS

Signale par la coordination adjointe le 13.10 et verifie par moi : une resolution de fusion peut laisser des identifiants NON DEFINIS sans qu'aucun marqueur subsiste, parce que le bloc qui les declare arrive par un cote et leurs usages par l'autre. **`node --check` ne voit que la syntaxe, pas une portee** : la faute ne rougirait qu'a l'execution, sur la famille `veraltet`, apres la pose.

**L'epreuve est donc d'EXECUTER, et elle tient en trois commandes :**

```
node scripts/v10/lauf4/kontrollen.mjs          # le generateur doit rendre ses 15 fichiers
node scripts/v10/lauf4/geste-schema.mjs        # zero faute de schema
npx vitest run src/__tests__/lauf4/kontrollen-motif.test.js
```

Le banc ④ compte l'invariant sur la sortie EN MEMOIRE, donc il mord meme sans regeneration.

**Mesure faite par moi sur la fusion reelle**, ma branche `234e803ee` dans `v2-socle b4ae7192c`, dans un arbre de travail jetable :

| | |
|---|---|
| hunks marques dans `kontrollen.mjs` | 3 |
| apres resolution « mon cote » sur les trois | 0 marqueur, 0 declaration perdue |
| les cinq `const` de la famille STALE | presentes, et le `const c = f.cas;` du socle n'y est plus en double |
| le generateur execute | rend ses 15 fichiers |
| refus a motif VIDE dans la sortie fusionnee | **0** |
| occurrences qui nomment la clef mesuree | 758 |
| occurrences qui gardent le gabarit | 232 |
| mes trois autres apports (`schirmFuer`, `ankerPruefen`, `basisFuer`, `objektLesen`) | sites d'appel presents |

**La resolution a donc TROIS morceaux sur cette tete, et non quatre** : le bloc des cinq declarations tombe DANS un marqueur, et prendre mon cote suffit. L'avertissement reste juste comme loi, et c'est pourquoi l'epreuve ci-dessus est executee et non lue : sur une autre tete le meme bloc peut tomber hors marqueur, et alors rien ne le signalerait.

## 8. Le regime de propriete, et ce que ce lot a retire de sa branche

Le 13.10, la coordination fait de K4 le proprietaire unique de `scripts/v10/lauf4/kontrollen.mjs`, garde cote socle et resolu au train par `checkout --ours`. Un edit de ce lot sur ce fichier ne serait donc jamais pose, et entretiendrait un conflit a chaque train sans rien changer au socle.

**Ce lot a donc RETIRE ses edits de generateur de sa branche**, en remettant le fichier a l'etat de sa base `931630055` : sa branche ne porte plus aucune modification de cette main sur ce fichier, la fusion prend le cote du socle sans rien resoudre, et c'est mesure (`git merge-tree --write-tree` rend un arbre et sort a zero contre `5ff2ca364`). La regle voyage par cette spec et par le patch.

**Le banc voyage avec la spec, et il le dit.** `src/__tests__/lauf4/kontrollen-motif.test.js` LIT le generateur au lieu de l'exiger : ses tests ②, ③ et ⑤, qui portent sur la regle, s'executent la ou la regle est posee et se declarent SAUTES la ou elle ne l'est pas. Ses tests ① (un attendu vide accepte tout) et ④ (l'invariant sur la sortie en memoire) valent des deux cotes et restent actifs. Chez le livreur, aujourd'hui : 2 passes, 3 sautes. Chez K4, apres le patch : 5 sur 5. Un banc qui rougirait chez son livreur serait un banc qu'on desactive ; un banc qui se tait chez son destinataire serait un banc inutile.

## 9. La verification que seul ce lot pouvait faire : la restauration n'a defait QUE cette regle

Demandee deux fois par la coordination adjointe. Faite par LECTURE DES CORPS et non par presence des symboles, contre `v2-socle 5ff2ca364` :

| apport | ligne au socle | etat |
|---|---|---|
| `objektLesen` (l'adresse d'ecran du lecteur, la prose sous `ort`) | 388 a 393 | identique a ma version |
| le bloc `rezept` (ancre verifiee contre le code, `ankerVorschlag`, provenance citee) | 340 a 354 | identique |
| la precedence « LA FICHE D'ABORD » pour `eingabe.basis` | 365 a 371 | identique |
| `torort.mjs`, `basis-tabelle.mjs`, `code-anker.mjs` | | presents, et les deux derniers AMELIORES par le socle (chemin en slashes) |
| **la phrase de collision** | | **absente** |

**La restauration du train 27 n'a donc defait que la phrase de collision.** Rien d'autre de ce travail n'a ete perdu, et les deux ameliorations du socle sur mes modules ont ete reprises dans ma branche pour qu'une fusion de ma main ne les annule pas.

