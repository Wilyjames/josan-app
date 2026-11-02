# Revue adverse de la fusion Istzeiten (train 2) — par O6

**Objet** `sim5/train-2-istzeiten` = `a1bd0df5d` = train-2-base `b51cdca9c`
+ `sim5/feature-istzeiten-zentral`. Merge-base `f7c4044bd`.
**Contraintes respectées** aucun staging, aucun navigateur, aucune suite
relancée (j'ai **arrêté** la mienne en recevant la consigne), bancs ciblés
`--maxWorkers=1` dans des arbres de travail **détachés**, supprimés après
mesure. Aucune écriture dans l'arbre fusionné.

## Verdict

| contrôle | verdict |
|---|---|
| **(1)** un hunk de la feature qui DÉFAIT un correctif du train-2-base | **UN DÉFAUT RÉEL** — pas un correctif défait, mais un invariant cassé : `lauf4/liens` ⑦, **verte sur le base, rouge sur la fusion**. Détail et cause ci-dessous. |
| **(2)** les deux `src/diagnose/*.json` cohérents avec l'arbre fusionné | **COHÉRENTS** — rien à régénérer. |
| **(3)** clés i18n de la feature manquantes en fr/en/tr/pl/ro | **AUCUNE MANQUANTE** — les 57 sont complètes dans les cinq langues. |

## (1) Le défaut — `sonderfallRepository` n'est pas au registre des liens

### Mesure différentielle, c'est elle qui établit la causalité

```
train-2-base  b51cdca9c  →  ⑦ VERTE  · ⑧ rouge      (1 failed | 10 passed)
fusion        a1bd0df5d  →  ⑦ ROUGE  · ⑧ rouge      (2 failed |  9 passed)
```

**La feature fait basculer ⑦.** Le rouge, mot pour mot :

```
AssertionError: expected [ …(2) ] to deeply equal []
+ [
+   "porte sonderfallRepository.aufheben absente du registre posé",
+   "porte sonderfallRepository.setzen absente du registre posé",
+ ]
  ❯ src/__tests__/lauf4/liens.test.js:331
```

### La cause, lue au code

La feature introduit une porte neuve et ses deux gestes :

| quoi | où |
|---|---|
| la porte | `src/modules/lohn/sonderfall.js:131` — `export const sonderfallRepository = seriellesRepository(LOHN_SONDERFALL_KEY, _roh, {…})` |
| le geste « marquer » | appelé en `src/modules/lohn/hooks.js:79` — `sonderfallRepository.setzen(args)` |
| le geste « lever » | appelé en `src/modules/lohn/hooks.js:84` — `sonderfallRepository.aufheben(args)` |

Le registre des liens du LAUF 4 —
`docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` — ne les connaît pas. Or
`liens.test.js` ⑦ exige exactement cela : *« le registre écrit est complet, et
ses lignes valent encore dans le code d'aujourd'hui »*. Son en-tête le dit sans
détour (l.20) : *« un registre en retard sur le code se… »*.

La feature a donc livré **une porte sans l'inscrire**. Ce n'est pas un correctif
du base qui a été défait : c'est un invariant du base que la feature enfreint.

### Pas de banc neuf à écrire, et c'est voulu

La consigne disait « défaut réel → banc ROUGE d'abord ». **Le banc rouge existe
déjà** : c'est `src/__tests__/lauf4/liens.test.js` ⑦, le garde de la maison,
rouge sur la fusion et vert sur le base. En écrire un second n'ajouterait
aucune preuve — il dirait la même chose avec mes mots au lieu des siens. Le
différentiel ci-dessus est la preuve.

### Remède — et il n'est pas à moi

Le registre est **posé par un outil** : `node scripts/v10/lauf4/liens.mjs`
(`ZIEL_REL` y est déclaré l.46). Il appartient donc au **poseur de la feature**
de le rejouer et de committer le registre régénéré, exactement comme pour les
`src/diagnose/*.json`. **Je ne l'ai pas écrit** : un registre régénéré par moi,
depuis une branche qui n'est pas la sienne, serait une écriture non mesurable
par celui qui en répond.

### Ce qui n'est PAS de la feature

⑧ — *« la table de jeu ne nomme que des liens du registre et des gestes qui
existent »* — est **rouge sur le base aussi**. Ses 20 entrées portent toutes sur
`planungRepository.writeWeekZusammengefuehrt` (liens vers `tabelle:plan_wochen`,
`schichten`, `notifications`…), sans rapport avec Istzeiten. **Antérieure, pas
imputable à la fusion**, et je ne la route pas comme telle.

## (2) Les deux `src/diagnose/*.json` — cohérents

Les deux fichiers déclarent eux-mêmes leur source, et ce ne sont pas des
scripts : ce sont des **bancs** qui les écrivent.

| fichier | `quelle` déclarée |
|---|---|
| `gate-sweep.json` | `src/__tests__/gate-sweep.test.js` |
| `schirme-nach-abbildung.json` | `src/__tests__/schirme-nach-abbildung.test.js` |

Contrôle fait : j'ai rejoué **ces deux bancs seulement** dans l'arbre fusionné,
puis relu l'arbre.

```
Test Files  2 passed (2)
      Tests  55 passed (55)
git status --porcelain src/diagnose/   →  (vide)
git diff --stat src/diagnose/          →  (vide)
```

**Aucun des deux fichiers ne bouge** : ils sont exactement ce que leur outil
produit sur l'arbre fusionné. Rien à signaler au poseur sur ce point.

## (3) Les clés i18n — complètes dans les cinq langues

57 clés allemandes ajoutées par la fusion (`src/i18n.js` +516 lignes,
`src/i18n.auto.js` +25). Je ne les ai pas comparées de l'œil : j'ai **importé le
dictionnaire fusionné** et appelé `ttFor(langue, clef)` pour chacune des 57 × 5
combinaisons.

Résultat : **une seule alerte, et c'était un faux positif de ma sonde** —
`en :: STATUS`. Ma règle était « une traduction qui égale la clé est une
traduction manquante », ce qui est faux quand le mot est le même dans les deux
langues. Levée dans la source : `"STATUS":"STATUS"` est **présente** dans le
bloc `en` du fichier fusionné (`src/i18n.js:728`), aux côtés de `"STATUS":"STATUT"`
(fr), `"DURUM"` (tr), `"STAN"` (pl), `"STARE"` (ro). C'est une traduction
identitaire délibérée, pas un trou.

**Aucune clé manquante.** Je le nomme plutôt que de le taire, pour que personne
n'aille « corriger » un faux positif venu de moi.

## Le criblage mécanique qui a précédé tout le reste

Avant de lire un seul hunk, j'ai cherché mécaniquement un correctif défait, dans
les **deux** sens, sur les 496 fichiers que la fusion change :

| recherche | résultat |
|---|---|
| lignes **ajoutées** par le train-2-base et **absentes** de la fusion | **0** |
| lignes **supprimées** par le train-2-base et **réintroduites** par la fusion | **0** |

(53 fichiers où la fusion retire des lignes, 459 lignes retirées en tout, 39 522
lignes ajoutées par le base vs la merge-base — aucune intersection.) **La fusion
est propre au niveau ligne** : elle ne défait aucune addition et ne ressuscite
aucune suppression du base. Le défaut de (1) n'est donc pas un conflit mal
résolu, c'est une **omission de la feature**.

Les quatre invariants nommés dans la consigne ont par ailleurs été joués en
ciblé sur l'arbre fusionné :

| garde | verdict |
|---|---|
| `sim5-journal-dans-der-kette-des-schluessels` (Verlauf / chaîne) | vert |
| `sim5-x14-der-spiegel-wechselt-nicht-den-besitzer` | vert |
| `audit-gesten-und-gardes` | vert |
| `agenten-konf2-S41-das-wort-der-verwaltung` (doctrine B / ausstand) | vert |
| `f1-die-kette-vom-scan-bis-zum-nachweis` (chaîne, doctrine B) | vert |
| `lauf4/liens` (gestes liens) | **⑦ ROUGE, voir (1)** |

Soit **54 tests verts sur 56** dans ce lot ciblé, les deux rouges étant ⑦ (de la
feature) et ⑧ (antérieure). « fanout » n'a aucun banc qui le nomme dans l'arbre
fusionné — je ne peux donc ni le confirmer ni l'infirmer, et je ne prétends pas
l'avoir couvert.

## À router

**→ au poseur de `sim5/feature-istzeiten-zentral`** : rejouer
`node scripts/v10/lauf4/liens.mjs` et committer
`docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` régénéré, pour que
`sonderfallRepository.setzen` et `.aufheben` y figurent. Sans cela le train 2
part avec `lauf4/liens` ⑦ rouge.

**Non routé, et dit ici** : ⑧ est antérieure au train-2-base ; le « fanout » n'a
pas de garde nommée que j'aie pu jouer.
