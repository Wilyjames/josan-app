# Relecture adverse du correctif conf2 — par O6

**Objet** `sim5/conf2-version`, `e6bbffcc5` (rouge) → `6b994012a` (vert),
`src/lib/storage.js` l.253, 433, 717.
**Mandat** chercher un chemin RÉEL où la version rendue à l'écriture est FAUSSE,
et où l'écriture serait alors **refusée à tort** ou **passerait à tort**.
**Contrainte respectée** aucune écriture dans `storage.js` (c'est à O2) — je
n'ai produit que des bancs.

**Verdict : DEUX ROUGES, un de chaque sorte.** Le correctif tient sur son
chemin principal — je l'ai vérifié par un témoin vert avant de chercher à le
casser. Mais sa garantie, telle que le commit l'énonce, ne tient pas dans deux
cas, et l'un des deux **efface la confirmation de l'Einsatzleitung**, c'est-à-dire
exactement ce que l'ABW dit vouloir empêcher.

## Comment j'ai mesuré

Le correctif n'est pas sur ma branche, et je **n'ai pas fusionné la branche en
vol d'une autre ligne** pour l'essayer. J'ai monté un arbre de travail
**détaché** sur `6b994012a` (`git worktree add --detach`), j'y ai déposé un banc,
et je l'ai joué là. Rien n'a été écrit sur `sim5/conf2-version`.

- banc : `evidence/CONF2-REVUE-O6/zz-o6-revue-conf2.test.js`
- sortie mesurée : `evidence/CONF2-REVUE-O6/rouge.txt`
- harnais : celui du lot (`welt()` de `e6bbffcc5`), augmenté de `netzAusfall`
  et d'un drapeau `ohneVersionsspalte`. Dans ce magasin, comme dans le vrai,
  une attente sans `v` (ou avec `v == null`) **ne contraint rien** : c'est un
  `upsert` inconditionnel.

```
① TEMOIN — le correctif tient : lecture tombee, l'ecriture suivante est REFUSEE   ✓
② `versionVergessen` ne desarme PLUS l'attente — l'oubli ne reste pas ce qu'il dit  ×
③ base SANS colonne version (supabase.js:219) — la garantie ne tient pas            ×
   Tests  2 failed | 1 passed (3)
```

## ① Le témoin : ce que le correctif fait bien

Deux onglets, la confirmation de l'Einsatzleitung posée en version 2, la lecture
du Mitarbeiter qui tombe, puis son écriture : **refusée** (`Kollision`), et la
confirmation survit. Le mécanisme est juste, et je le dis avant de critiquer :
`zuletztBekannt` garde la dernière version LUE, l.717 la remet avant l'envoi, et
le serveur peut refuser. C'est la bonne forme.

**Deux candidats que j'ai cru tenir et qui ne tiennent pas** — je les nomme pour
que personne ne les re-cherche :

- **« l'attente déposée avant le rétablissement »** (l.711 dépose
  `versionen.get(key) || spiegelStandLesen(key)` **avant** que l.717 ne
  rétablisse). Vrai, mais sans conséquence : le `catch` de l.785 ré-enregistre
  l'attente **après** le rétablissement, donc la panne réseau est couverte.
- **« collision puis lecture tombée »**. Sans effet : `kollision` est dans
  `HALTEGRUENDE` (l.19), donc la file la **retient** et `ausstandSenden` la
  saute (l.1351). Et une collision a déjà vidé `versionen`, donc l.433 ne parque
  rien.

Le **mode démo** et les clés `demo:` sont propres : `sSet` rend la main avant le
réseau en démo (l.692), et les trois cartes (`versionen`, `zuletztBekannt`,
`nachKollision`) sont toutes indexées par `echteKey(rohKey)` — aucun mélange
entre une clé de démo et sa jumelle réelle. Le **démarrage à froid** est propre
aussi, et l'auteur le documente : « une clef jamais lue avec succès sur cet
appareil n'a rien à opposer » — aucun parc, aucune attente, rien à fausser.

## ② ROUGE — l'écriture est REFUSÉE À TORT : l'oubli de la version n'oublie plus

```js
export function versionVergessen(key){versionen.delete(key);}   // l.254, INCHANGÉ
```

`versionVergessen` vide `versionen` et **ne touche pas `zuletztBekannt`**. Donc
après une lecture tombée (qui a parqué la version), le geste qui DIT « repars
sans attente » est annulé par l.717, qui remet la version parquée. Mesuré :

```
② → Error: Kollision: state:conf2
```

L'écriture est refusée alors que l'appelant avait explicitement désarmé la
condition. **Le message du commit `6b994012a` affirme « l'oubli de la version
reste ce qu'il dit » : cette affirmation n'est pas tenue.** C'est le seul point
de cette revue qui est un défaut *dans* le correctif, et non une limite autour
de lui.

**Portée honnête** : `versionVergessen` n'a **aucun appelant de production**
aujourd'hui — seulement quatre bancs (`agenten-konf2-S97-*`,
`agenten-nachspiel-speicher-sicherung-datev`, `agenten-szenario-s97-*`,
`agenten-speicher-kollision-und-wiederherstellung`). Le défaut est donc
**latent**, pas vivant. Je ne le présente pas comme un incident : je le présente
comme une promesse écrite dans un commit et démentie par une mesure. Remède à
O2, une ligne : `versionVergessen` doit vider les DEUX cartes.

## ③ ROUGE — l'écriture PASSE À TORT, et la confirmation est effacée

`src/supabase.js:219`, chemin vivant du vrai magasin :

```js
return data ? { value: data.value, version: null, da: true } : null;
```

C'est le repli pris quand `versionSpalteDa === false` — « base pas encore
migrée : on continue sans ». **Sur une telle base, TOUTE lecture réussie rend
`version: null`.** Alors :

1. la lecture réussit → `versionAusLesung` (l.392) rend `{da:true, v:null}`,
   et l.411 le met dans `versionen` ;
2. la lecture suivante tombe → l.433 : `versionen.has(key)` est **vrai**, donc
   le parc reçoit `{da:true, v:null}` ;
3. l'écriture → l.717 remet cette attente, qui **ne contraint rien** ;
4. le magasin fait un `upsert` inconditionnel.

Mesuré, mot pour mot :

```
③ AssertionError: la confirmation de l'Einsatzleitung survit-elle ?
  expected undefined to be truthy
```

**La confirmation de l'Einsatzleitung est effacée** — le titre même de l'ABW.

**Qualification honnête, et elle importe** : ce n'est **pas une régression du
correctif**. Avant lui, le même scénario effaçait tout autant (la lecture tombée
supprimait `versionen` et l'écriture partait aveugle). Sur une base sans colonne
`version`, il n'existe aucun compare-and-swap, pour aucune écriture : **rien ne
peut tenir cette garantie là, et le correctif n'en est pas coupable.** Ce que je
reproche est plus étroit et reste réel : la garantie annoncée — « jamais d'upsert
aveugle sur une clé déjà lue » — est **conditionnée à la migration**, et cette
condition n'est écrite nulle part. Le parc accepte un jalon qui ne contraint
rien et le rend avec l'aplomb d'une version.

Deux remèdes possibles, et **le choix est à O2, pas à moi** : refuser de parquer
un jalon dont `v == null` (le correctif cesse alors de promettre ce qu'il ne
peut pas tenir), ou faire dire au code, à l'endroit du parc, que sans colonne
`version` il n'y a pas de garantie. La seconde est une ligne de vérité ; la
première change un comportement.

## Ce que je n'ai pas fait

- **Aucune écriture dans `storage.js`.** Les deux remèdes ci-dessus sont décrits,
  pas appliqués.
- **Aucune fusion de `sim5/conf2-version`** dans ma branche : un arbre détaché,
  supprimé après la mesure.
- **Le banc n'est pas sous `src/**/__tests__`** mais sous `evidence/`, et c'est
  volontaire : sur MA branche (qui n'a pas le correctif) il serait rouge pour la
  mauvaise raison — ① tomberait au titre de l'ABW d'origine, ② passerait. Il se
  joue sur `sim5/conf2-version`, où ① est le témoin vert. Le mettre dans la
  suite de ma branche aurait fabriqué un faux rouge.

Pour le rejouer :

```
git worktree add /tmp/wt-conf2 --detach 6b994012a
ln -s "$PWD/node_modules" /tmp/wt-conf2/node_modules
cp docs/.../evidence/CONF2-REVUE-O6/zz-o6-revue-conf2.test.js /tmp/wt-conf2/src/lib/__tests__/
cd /tmp/wt-conf2 && npx vitest run src/lib/__tests__/zz-o6-revue-conf2.test.js --maxWorkers=1
```

---

# Seconde lecture, sur `88c226350` — aucun défaut neuf, une fragilité nommée

La coordination a corrigé ② et écrit ③, puis m'a demandé de relire une seconde
fois avec le même œil, en désignant deux points : l'ordre `parken → delete` à
l.433, et le `versionen.delete` que `mitWiederholung` fait entre deux essais.

## D'abord : leur correctif tient. Mesuré.

Mon propre banc rejoué sur `88c226350` :

```
① TEMOIN — lecture tombee, l'ecriture suivante est REFUSEE                  ✓
② `versionVergessen` ne desarme PLUS l'attente                              ✓  (etait ×)
③ base SANS colonne version — la garantie ne tient pas                      ×  (par construction)
```

**② est réellement corrigé.** Le dispositif : `versionen` devient un `Map`
sous-classé dont `delete(k)` parque la version **seulement** si un drapeau
`parken` désigne cette clé, et **oublie le parc** dans tous les autres cas. Un
oubli explicite oublie donc aussi le parc. C'est plus net que le remède que
j'avais proposé.

**③ reste rouge, et c'est juste** : sans colonne `version`, aucune condition
n'existe pour aucune écriture. La limite est désormais écrite en tête de leur
banc. Ma clause ③ reste hors suite, comme je l'avais placée.

## `mitWiederholung` — j'ai cru tenir un trou, et la mesure l'a écarté

Mon raisonnement était : le nouveau `delete` détruit le parc, donc une collision
au rejeu jetterait la version parquée et rouvrirait l'upsert aveugle. J'ai
construit l'essai et l'ai joué **sur les deux commits** pour les comparer.

```
=========== 6b994012a ===========          =========== 88c226350 ===========
set erw={"da":true,"v":1}                  set erw={"da":true,"v":1}
  -> panne reseau                            -> panne reseau
set erw={"da":true,"v":1}                  set erw={"da":true,"v":1}
set erw={"da":true,"v":1}                  set erw={"da":true,"v":1}
set erw={"da":false,"v":null}              set erw={"da":false,"v":null}
set erw={"da":true,"v":1}                  set erw={"da":true,"v":1}
Tests  1 passed (1)                        Tests  1 passed (1)
```

Traces **identiques**, les deux verts. **Ma prémisse était fausse**, et voici
pourquoi — c'est le fruit utile de cette seconde lecture :

> `seriellSchreiben` (l.674), la file qu'emploient `sSet` **et** le rejeu
> `ausstandSenden` (l.1366), est une file **sans aucun réessai**.
> `mitWiederholung` n'est atteint que par `sSeriell` (l.1551). Deux files aux
> noms voisins, deux comportements. J'avais confondu les deux.

Et sur le chemin de `sSeriell`, jeter le parc ne coûte rien :

- le `catch` de `sSet` a **déjà** posé `nachKollision` avant de relancer, donc
  le réessai est **refusé** par la garde de l.689 (ou de l.717), jamais
  envoyé en aveugle ;
- et pour la forme habituelle d'un appel `sSeriell` — relire, modifier,
  réécrire — le réessai **refait la lecture**, qui rafraîchit la version. C'est
  exactement ce que dit le commentaire de l.300 (« il faut refaire la LECTURE
  aussi »).

Les quelques appelants qui ne relisent pas (`baustelleCascade.js:512`,
`App.jsx:8627`, `App.jsx:9510` — de la forme `sSeriell(k,()=>sSet(k,v))`)
tombent dans le premier cas : `nachKollision` les arrête.

## `parken → delete` à l.433 — pas un défaut, une fragilité qui mérite son nom

```js
versionen.parken=key;versionen.delete(key);   // l.433
```

C'est **correct aujourd'hui**, et pour trois raisons qu'il vaut mieux écrire
que supposer : les deux instructions sont adjacentes et synchrones (aucun
`await` entre elles, donc aucun entrelacement possible — JS est à un seul fil) ;
le drapeau est **à un coup**, remis à `null` dans `delete` lui-même ; et l.433
est le **seul** endroit qui le pose.

Mais `parken` est **une case globale sur l'instance**, pas une case par clé. La
justesse du correctif tient donc à l'adjacence de deux instructions, sans rien
qui la garantisse. Qu'une retouche future glisse entre elles un `await`, un
`return` hâtif ou une exception, et `parken` reste armé : le prochain
`versionen.delete(K)` **quelle qu'en soit la cause** — un `versionVergessen`,
une collision — **parquerait au lieu d'oublier**, et mon ② reviendrait sous un
autre visage, sans qu'aucun banc ne le dise.

Un `try/finally` autour de la paire, ou le passage de l'intention en
**argument** plutôt qu'en drapeau d'instance, rendrait la chose insensible à
l'ordre. **Ce n'est pas un défaut et je ne le présente pas comme tel** : c'est
une fragilité de forme, et le choix reste à O2.

## Bilan de la seconde lecture

| point désigné | verdict |
|---|---|
| ② corrigé ? | **oui, mesuré** — ma clause passe désormais |
| ③ | reste rouge **par construction**, limite écrite : correct |
| `mitWiederholung` / `versionen.delete` entre essais | **aucun défaut** — deux files distinctes, et `nachKollision` couvre le réessai. Hypothèse mienne, écartée par essai différentiel. |
| ordre `parken → delete` (l.433) | **aucun défaut**, mais une fragilité de forme nommée ci-dessus |

Aucune écriture dans `storage.js`. Les deux arbres de travail détachés
(`6b994012a`, `88c226350`) ont été supprimés après mesure.
