# RENDU — T10 · la confirmation du Mitarbeiter ne se renverse plus elle-même

Branche : `t10-bestaetigung-selbstkipp` (depuis `v2-socle` = `71d168f34`).
Plainte MA du 24.10 (via Thierry) : « Quand je confirme le Schicht ça prend,
après ça remet Non confirmé » — retour **immédiat**, sans recharger la page.
Cause mesurée d'avance dans `docs/RENDUS/plainte-ma-24-10.md`
(branche `origin/rendu-plainte-ma`) ; ce lot ne refait pas la mesure, il la ferme.

## 1. Ce qui est livré

| | |
|---|---|
| Correction | `src/legacy/App.jsx` — **voie ①** : `best.statusMap` retiré des dépendances de l'effet A2, remplacé par `best.laedt` |
| Banc | `src/modules/bestaetigung/__tests__/t10-bestaetigung-selbstkipp.test.js` (nouveau, 248 lignes, 5 cas) |
| Voie ② | **non employée** — raison détaillée au §4 |

### numstat (`git diff --numstat 71d168f34..HEAD`)

```
4	4	src/legacy/App.jsx
248	0	src/modules/bestaetigung/__tests__/t10-bestaetigung-selbstkipp.test.js
```

`App.jsx` : **4 + / 4 −**, remplacements 1:1 — `wc -l` **22593 avant, 22593 après**.
Une ligne est la liste des dépendances ; les trois autres sont le commentaire A2
réécrit à longueur égale, pour que la dépendance ne revienne pas par
distraction. Aucun fichier d'artefact fabriqué, aucun `font-weight:900`
littéral, aucune couleur en dur : le lot ne touche à aucun style.

### La ligne

```diff
-  },[week&&week.tag,best.statusMap,abs,verf,nurLesen]);
+  },[week&&week.tag,best.laedt,abs,verf,nurLesen]);
```

Pourquoi `best.laedt` et non rien du tout : la garde de l'effet
(`App.jsx:7654`) sort tant que `best.laedt` est vrai. Sans ce booléen en
dépendance, l'abgleich ne tournerait **plus jamais au chargement** d'une
semaine — le premier rendu sort par la garde, et plus rien ne rappellerait
l'effet. `laedt` vaut `q.isLoading` (`hooks.js:108`) : il bascule une seule
fois, quand la semaine arrive, et **pas** au refetch d'une mutation (les
données sont déjà là). C'est exactement le déclencheur « chargement » du brief,
et rien de plus.

Ce qui reste surveillé, donc ce qui continue de déclencher la détection :
la semaine (`week.tag`), les absences (`abs`, `useMemo` sur `[antraege]`), les
disponibilités (`verf`, un `useState`), le profil lecture seule. Ce qui
disparaît, et cela seul : le re-déclenchement par simple **changement de
référence** du `Map` — donc le suicide de la confirmation.

## 2. Codes nus — rouge puis vert

Commande : `npx vitest run <fichiers> > /tmp/b.log 2>&1; echo EXIT=$?`

| Banc | sur `71d168f34` | avec la correction |
|---|---|---|
| `t10-bestaetigung-selbstkipp.test.js` | **EXIT=1** — 2 rouges / 3 verts | **EXIT=0** — 5 verts |
| `absenz.test.js` + `rueck.test.js` + `repository.test.js` + `logic.test.js` | EXIT=0 — 65 verts | EXIT=0 — 65 verts |
| module entier `src/modules/bestaetigung` | — | EXIT=0 — 30 fichiers, 364 verts |

Les deux rouges du banc, mot pour mot :

```
AssertionError: la confirmation que le MA vient de donner doit tenir —
  pas de retour immédiat à « Non confirmé »: expected 'pendeln' to be 'bestaetigt'
AssertionError: `best.statusMap` est un Map neuf à chaque refetch — y compris
  celui de la confirmation: expected [ 'week&&week.tag', …(4) ] to not include 'best.statusMap'
```

Les trois autres cas du banc sont **verts avant comme après** : ils gardent la
sémantique, et c'est leur rôle (§3).

`t9-rueckzug-sagt-sich-dem-ma.test.js` n'existe pas sur cette tête
(`71d168f34`) — ni le banc, ni `RueckzugHinweis` : le lot t9 n'est pas encore
fondu dans `v2-socle`. Rien à rejouer de ce côté.

## 3. Le banc — où il regarde, et pourquoi là

Le magasin, lui, **a raison** : appelé avec un conflit réel,
`abwesenheitAbgleichen` doit basculer. Le défaut est entièrement dans la
**décision de rappeler l'effet**. Le banc regarde donc là où vit le défaut : il
lit la liste des dépendances **dans la source de `App.jsx`** — plutôt que de
réciter sa propre idée d'icelle — et rejoue la chaîne de rendu telle qu'elle
tourne : un rendu relit la query (`statusMap` neuf, `hooks.js:69-73`), et
l'effet repart si et seulement si cette liste a changé de valeur
(`Object.is`, comme React). Une dépendance inconnue **arrête** le banc au lieu
d'être devinée.

Les cinq cas :

1. **ROUGE → VERT.** `conf2` vide, `verf[id][isoTag]='nein'` déjà posé sur une
   Schicht `zaehlt=true`, le MA confirme ; le rendu suivant porte le
   `statusMap` neuf de sa propre réponse. La confirmation doit **tenir**, et
   aucun `planungs_fall` ne doit s'ouvrir sur son dos.
2. **vert avant et après.** Un `'nein'` posé **après** la confirmation (`verf`
   est un état, donc un objet neuf) relance l'abgleich : retour en `pendeln`
   avec son motif `Abwesenheit (nicht verfügbar) am … — Zuweisung erneut prüfen`,
   un fall, une fois.
3. **vert avant et après.** Même chose par le chemin `abs` (une
   `Abwesenheit genehmigt` « Urlaub » saisie après coup) : le second chemin de
   `istAbwesend` n'est pas désarmé.
4. **ROUGE → VERT.** La dépendance elle-même : `best.statusMap` absent,
   `best.laedt` présent, et `week.tag` / `abs` / `verf` / `nurLesen` toujours là.
5. **vert avant et après.** Le magasin n'a pas changé d'avis : appelé sur un
   conflit réel, il bascule tout de suite, documente son fall et sonne
   l'Einsatzleitung.

Le cas 1 vérifie aussi que **l'abgleich tourne au chargement** (le premier
rendu part, et ne trouve rien puisque personne n'a encore confirmé).

Une chose à savoir pour qui reprendra ce banc : sans le refetch
(`bestaetigungRepository.list`) avant chaque passage, il serait **vert pour la
mauvaise raison**. `kv.list` réarme la porte de confirmation
(`setBestaetigungsTor`, `lib/woche.js:74`) dont dépend `wirk.zaehlt`, et
`abwesenheitsKonflikte` ignore ce qui ne compte pas : la première écriture du
banc ne voyait aucune Schicht. Le banc rejoue donc la chaîne entière,
refetch compris, comme l'écran.

## 4. La voie ② — essayée, puis retirée, et pourquoi

Le brief l'autorisait « si ① ne suffit pas au banc ». Dans la forme littérale
du §6 de la mesure (confirmer, puis appeler `abwesenheitAbgleichen`
directement, et exiger que la confirmation tienne), ① **ne peut pas** suffire :
c'est un fait de rendu, aucun appel direct au magasin ne le sent. ② était donc
nécessaire à **cette forme de banc**.

Elle a été écrite : un registre de poste (`frischeBestaetigung.js`, fenêtre
d'une minute) armé par `antwort`/`wocheBestaetigen` et lu par
`abwesenheitAbgleichen`, qui écartait de la bascule ce que ce poste venait de
confirmer. Banc vert, `absenz.test.js` et `rueck.test.js` verts — **mais trois
bancs de la maison rouges** :

```
src/modules/bestaetigung/__tests__/agenten-axe-r09-a4-a5-a6-a7-a10-a14-und-quer.test.js
  × cascade absence · une Zuweisung VERTE repasse pendeln, avec son cas et sa cloche
  × …et la cascade est IDEMPOTENTE : rejouee, elle ne recree pas un second cas
  × clore le cas laisse sa ligne — un dossier ouvert au journal s'y ferme (n158)
```

Ces trois-là confirment (`schichtBestaetigen`) puis réconcilient **dans le même
souffle**, et épinglent délibérément la bascule immédiate. Les rendre verts
aurait voulu dire réécrire la mesure de quelqu'un d'autre pour sauver la forme
d'un banc — alors que le magasin a raison : le défaut n'est pas dans ce qu'il
fait, il est dans **quand on l'appelle**.

Donc : ② **retirée** (aucune trace dans le livré — ni fichier, ni ligne dans
`repository.js`), et le banc déplacé sur la décision, où le défaut vit
réellement. Il y est rouge sur `71d168f34` et vert ici, sans qu'aucun autre
banc change de couleur.

Ce que cela laisse ouvert, et qui est le choix de la mesure elle-même : la
Schicht confirmée un jour où une absence existait **déjà** garde son conflit
jusqu'au prochain passage réel de l'effet — chargement de la semaine, ou
changement d'absence/de disponibilité. Elle bascule alors en `pendeln` avec son
fall et sa cloche, comme avant. Seul l'**instant** de la bascule a bougé : hors
du cycle de rendu où le Mitarbeiter regarde sa propre réponse.

## 5. Suite entière

`npx vitest run` (suite complète) sur cette branche : **17 fichiers rouges, 73
cas** — tous dans `src/__tests__/lauf4/`, et **tous dus au clone superficiel**
de la session : ces bancs résolvent des révisions git (`fatal: invalid object
name 'ab3ce97d6'`), absentes d'un clone `--depth`. Après
`git fetch --deepen=800 origin v2-socle` :

```
npx vitest run src/__tests__/lauf4   → EXIT=0 · 143 fichiers, 1569 verts
```

Aucun des 73 ne touche à `bestaetigung`, à `App.jsx` ou à ce lot. Et la suite
entière rejouée sur le clone profond le confirme :

```
npx vitest run   → EXIT=0
Test Files  2931 passed | 1 skipped (2932)
     Tests  37977 passed | 10 skipped (37987)
```

**0 rouge.** 37972 verts au socle, + les 5 cas du banc T10 = 37977 : le compte
tombe juste, rien d'autre n'a bougé de couleur.

## 6. Commits

```
855d8faf  T10 banc ROUGE · la confirmation du MA se renversait dans le passage qu'elle déclenche
fd8ed5c8  T10 banc rouge · il regarde la DÉCISION de rappeler l'effet, pas le magasin
a66866f5  T10 correction ① · l'effet A2 ne repart plus sur la référence du statusMap
```

Plus `622ed2b03` pour ce compte-rendu.
Les deux premiers sont rouges, le troisième ferme. Le second dit pourquoi le
banc a changé de point de vue (§4) : le brief demandait de dire, en cas de ②,
pourquoi — ici il faut dire pourquoi **pas**.

Rien n'est poussé ailleurs que sur `t10-bestaetigung-selbstkipp` : ni
`v2-socle`, ni la production.
