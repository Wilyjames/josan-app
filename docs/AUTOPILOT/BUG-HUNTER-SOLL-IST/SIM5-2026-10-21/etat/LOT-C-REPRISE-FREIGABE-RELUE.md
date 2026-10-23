# Lot C — la reprise Kraftstoff relue (23.10) : mes six points, un par un

Pièce : `sim5/korrektur-kraftstoff-a8`, commit **`5cccb431a`**
(« tolérance + Freigabe 1:1 rendues — décisions lot C ①②③④⑥ »), qui reprend
`1118f8284` après ma relecture `1bc9b995a`. **Rien corrigé.**

Et cette fois j'ai pu faire mieux que lire : j'ai **exécuté** sa fonction et
**joué sa suite** depuis un arbre extrait du commit.

| mon point | verdict |
|---|---|
| ① une main quand l'estimation manque | **tenu, et dit** |
| ② deux tolérances d'argent dans le module | **répondu par un libellé, pas par la duplication** — reste ouvert |
| ③ plafond de la libération automatique | **tenu** (+100 %), et le commentaire du dépôt corrigé |
| ④ le bord exact | **tenu, et au-delà** : 0 bascule sur 2 000 montants |
| ⑤ le 1:1 | **deux fichiers améliorés, un aggravé** |
| ⑥ la tolérance pendant le chargement | **NON tenu — perdu dans le routage, pas refusé** |

---

## ① Tenu, et dit sur le geste

`korrekturBrauchtHand` rend maintenant **`true`** sans estimation. Exécuté :

```
① sans estimation : true   / zero : true
```

Et le libellé de la question change pour dire **pourquoi** — « Keine Schätzung —
Freigabe von Hand », **5/5** au dictionnaire, choisi sur
`!(a.betragVorschlag > 0)` dans `korrekturKonfirmierung`. Les deux moitiés de
mon ① (exiger une main **et** le dire) sont donc tenues.

## ③ Tenu : +100 %, et la phrase du dépôt ne ment plus

`Math.min(schwelle, 100)`. Exécuté, pour quatre réglages :

```
schwelle  20 % → +200 % exige une main : true  | +100 % pile : true  | +101 % : true
schwelle 100 % → +200 % exige une main : true  | +100 % pile : false | +101 % : true
schwelle 300 % → +200 % exige une main : true  | +100 % pile : false | +101 % : true
schwelle 500 % → +200 % exige une main : true  | +100 % pile : false | +101 % : true
```

À 500 % — le maximum que la porte accepte pour l'alarme — un montant corrigé au
triple de l'estimation **exige une main**. C'était exactement le danger nommé.

Et le commentaire de `repository.js:1089-1090`, que je donnais pour devenu faux,
est **réécrit** : « rien n est bloque pour l alarme (jusqu a 500 %), mais la
Freigabe auto plafonne a +100 % (logic.js) ». La phrase d'écran qui le dit au
manager est au dictionnaire, 5/5.

## ④ Tenu, et au-delà de ce que je demandais

L'arithmétique est entière de bout en bout :

```js
return abweichungCent * 1000 > schwelleX10 * vorschlagCent;
```

L'algèbre tient (`|Δ|/vorschlag·100 > schwelle` multiplié par `vorschlagCent`
puis par 10), et il n'y a plus **aucune** division flottante. Exécuté sur les
2 000 montants de 0,10 € à 200,00 €, au centime :

| | avant (`1118f8284`) | maintenant |
|---|---|---|
| bords exacts en hausse exigeant une main | **799** / 2 000 | **0** / 2 000 |
| bords exacts en baisse exigeant une main | **707** / 2 000 | **0** / 2 000 |
| un centime **au-delà** du bord passant sans main | — | **0** / 2 000 |

La tolérance couvre son propre bord partout, et un seul centime de plus demande
une main partout. La clause du banc dit désormais ce que l'arithmétique fait.

## ⑤ Le 1:1 : deux fichiers améliorés, un aggravé

Mesuré du socle (`d509bfd07`) au rendu (`5cccb431a`), hunks puis renvois :

| fichier | renvois décalés | de | premier jet |
|---|---|---|---|
| `LeitstandAnfragen.jsx` | 1 448 / 1 496 | **+1** | +17 |
| `kraftstoff/logic.js` | 62 / 62 | **+4** | +19 |
| `KraftstoffLeitstand.jsx` | **521 / 523** | **+5 à +14** | **0** |

**Le progrès est réel** là où je l'avais demandé : le bloc de confirmation est
extrait en `korrekturKonfirmierung` posée **après la dernière ligne**, et l'appel
tient en **une** ligne (204) — dix-sept lignes devenues une.

**Deux réserves, mesurées.**

1. `kraftstoff/logic.js` : la phrase du message — « plus aucune ligne
   PRÉ-EXISTANTE ne change de numéro » — est **inexacte**. Le hunk
   `@@ -20,0 +21,4 @@` insère **quatre lignes d'import** : les 1 712 lignes
   suivantes glissent de 4, et les **62** renvois du fichier avec elles. Ce qui
   est vrai, et que le message dit aussi, c'est que rien **avant** elles ne
   bouge. La sortie à zéro décalage existe et je l'ai prise pour mon propre
   (14) : **étendre une ligne d'import existante** au lieu d'en ajouter une.
2. `KraftstoffLeitstand.jsx` : le premier jet ne décalait **aucun** renvoi (une
   ligne remplacée par deux, à 119, sans rien de cité après). Le rendu en décale
   **521 sur 523**, parce qu'un onglet Einstellungen neuf, une `useQuery` et des
   props sont ajoutés **dans le corps** (hunks à 32, 47, 116, 120, 133, 136). Le
   message nomme honnêtement le delta (+14) et le dit « addition pure » — mais
   une addition pure dans le corps d'un fichier cité 523 fois n'est pas sans
   coût, et c'est le seul endroit où la reprise a reculé.

**Sévérité, telle qu'elle est : aucun banc ne rougit.** Les 521 vivent dans les
artefacts d'ancres (`ANKER-LECTEUR-V3-PREUVES` 168, `V3-TABLE` 120,
`KONTROLLE-PREUVES` 108, `KONTROLLE-TABLE` 56, `K7-PREUVES` 36…), régénérés par
`scripts/v10/lauf4/ecran/ankren-lecteur.mjs` ; `kontrollen.mjs` ne cite ni l'un
ni l'autre fichier, aucun `drehbuch/*.kontrolle.json` non plus, et les deux
bancs qui citent `KraftstoffLeitstand.jsx` le font **en commentaire**
(`be-2409-…:271` → `:33`, `sim5-tankanfragen-…:33` → `:55`). Les deux décisions
`ancre-a-poser` de `LeitstandAnfragen.jsx` (l.392 et 395) restent décalées
**d'une** ligne, ce que la pièce écrit elle-même.

## ⑥ Non tenu — et ce n'est pas un refus, c'est un routage

`KraftstoffLeitstand.jsx:121` est **inchangé** :

```jsx
schwelleProzent={qRegeln.data ? qRegeln.data.schwelleProzent : null}
```

Tant que la requête du réglage n'a pas rendu, la carte reçoit `null` et la
fonction retombe sur les 20 % de la maison. Manager réglé **plus strict**
(1–19 %) : dans cette fenêtre, un écart intermédiaire **part seul** alors qu'il
devait attendre une main.

Le ⑥ du message de la pièce répond sur **les ancres** — une renumérotation de
mes points — et le routage de la coordination avait collapsé « ⑤ et ⑥ » en
« refaits en 1:1 ». Mon ⑥ n'a donc pas été écarté sur le fond : il est tombé
entre deux numéros. Il reste petit (fenêtre courte, requête mise en cache après
la première visite) et sa direction est permissive.

## ② Répondu par un libellé, et il reste ouvert

Le ② de la pièce constate — à juste titre, vérifié — que l'écran Einstellungen
**disait déjà** que le seuil sert « für zwei Zwecke : die Alarmschwelle … und die
automatische Freigabe … ». C'est la **transparence** de la valeur partagée.

Ma trouvaille était autre : `plausibilitaet.js:27` tient toujours
`toleranzBeleg: 0.1` — « 10 % d'écart versé/prouvé encore normal » — de sorte
que **deux** tolérances d'argent cohabitent dans le module, l'une câblée à 10 %
(soupçon), l'autre réglable (libération). Le plafond de ③ **borne** désormais
leur écart (10 % contre ≤ 100 % au lieu de ≤ 500 %) ; il ne le supprime pas. Je
ne la compte donc pas comme réglée, et je ne la compte pas non plus comme un
défaut de cette reprise.

## Une observation de plus, née de la reprise elle-même

Les deux inconnues sont maintenant traitées à l'**opposé** :

```js
if (!(betragVorschlag > 0)) return true;                              // prudent
if (betragNeu == null || !Number.isFinite(+betragNeu)) return false;  // permissif
```

Pas d'estimation → une main ; pas de montant → aucune main. C'est inatteignable
depuis l'écran (`parseFloat` puis `if (!(b >= 0)) return` sont avant la porte),
donc je le donne comme observation et non comme défaut — mais la seconde ligne
porte encore la philosophie que la première vient d'abandonner.

## Ce que j'ai joué moi-même

Depuis un arbre extrait du commit (`git archive 5cccb431a`), avec les mêmes
dépendances :

- **module `kraftstoff` : 75 fichiers, 848 tests, 0 rouge** ;
- **`i18n.coverage` + `i18n.doublons` + `i18n.logik` : 22/22**.

Cohérent avec les « 870/870, 78 fichiers » du message, qui compte les deux
ensembles.

Et **l'exécution directe de `logic.js#korrekturBrauchtHand`** pour ① ③ ④ : les
chiffres de ce rapport sortent de la fonction rendue, pas de ma lecture.

## Ce que je n'ai PAS couvert

- Je n'ai pas joué les bancs **hors** `kraftstoff` et i18n : un effet de bord
  ailleurs (le nouvel onglet Einstellungen est une surface neuve) n'est pas
  exclu par ce que j'ai mesuré.
- Je n'ai pas relu le **nouvel onglet** Einstellungen pour lui-même (droits,
  rendu, bornes de saisie) : il n'était pas dans mes six points.
- La **fenêtre réelle** du ⑥ (combien de temps `qRegeln` reste pendante devant un
  manager qui clique) n'est pas chiffrée.
