# GS · le banc qui tient la dette des deux verdicts sous un même mot (LOI ㉖)

**Branche** `gs-banc-deux-verdicts`, posée sur `origin/v2-socle` = `71d168f346bc7d7fcc036f99ee8a46e85d37535b`
**Source neuve, une seule** : `src/__tests__/lauf4/n-registre-porte-deux-verdicts-sous-un-mot.test.js`
**Rejoué sur le socle : 4 clauses, 4/4 vert.** Voisins rejoués sur la branche de coordination :
`register-spalten.test.js` + `kontrollen.test.js` + ce banc = 45/45.

> Ce lot remplace la livraison `aafb87e50`, qui mêlait ce banc à `JOURNAL.md` et n'était donc pas
> cueillable. **Greffer celui-ci, pas celui-là.**

## Ce qui est arrivé, et que ce banc empêche de se reperdre

Deux fenêtres ont lu `src/diagnose/gate-sweep.json` et tiré deux conclusions opposées de la MÊME
cellule — `materialRepository.qrEinzelKategorieSetzen`, contrôle IDEMPOTENCE, `stand:"gruen"` et
`banc.stand:"FAIL"`. Chacune avait raison : les deux champs ne mesurent pas la même chose.

- `stand` (+ `zeile`, `beleg`) est la colonne **CODE**, calculée sur la source du jour par
  `gruen()/rot()/ohne()` — `scripts/v10/gardes/gate-sweep.mjs:1086-1090` ;
- `banc.stand` / `ecran.stand` sont la colonne **JOUÉE**, relues de `BEWEIS-BANC-<jour>.jsonl` et
  `BEWEIS-<jour>.jsonl`, soit le verdict d'une course passée — assemblage en deux temps à
  `scripts/v10/lauf4/register-spalten.mjs:1398-1404`, `SEITEN` à la l.122.

Mesuré : 89 cellules portent `banc.stand = FAIL` avec, côté code, `gruen` 65 fois et `ohne` 24 fois,
sur 13 journées du Drehbuch. **Et une régénération ne les réconcilie pas** : elle recalcule la
colonne CODE et RELIT les mêmes fichiers de preuve. Seul un REJEU du banc rafraîchit la colonne jouée.

## Ce que le banc fait, et ce qu'il ne fait pas

**Il ne renomme rien.** Le générateur et son artefact sont à la pose, et renommer un champ touche
tous ses lecteurs : c'est un lot, avec sa chaîne et sa suite. Ce banc tient la dette ouverte et nommée.

**Aucun compte de l'artefact n'est épinglé.** Le registre se régénère ; un banc qui fixerait les 89
contradictions rougirait à la prochaine pose sans rien apprendre à personne. Ce qui est épinglé est
ce qui doit rester vrai quelle que soit la génération.

| clause | ce qu'elle tient | mesure du 25.10.2026 |
|---|---|---|
| ① | les deux vocabulaires ne se chevauchent jamais | CODE `{gruen 4277, ohne 3247}` ; JOUÉ `{nicht gespielt 9284, PASS 2829, BLOCKED 2693, FAIL 89, ohne Objekt 153}` — intersection **vide** |
| ② | le détecteur de péremption est mort, et le banc le DIT | banc 28 fichiers / 6 781 lignes / **0 empreinte** ; écran 2 / 12 / 0. Rougit au réveil **à moitié** |
| ③ | `gesteEmpreinte` ne regarde pas la source de la porte | `tor`, clefs de `kontrollen`, `deckt` bougent ; `id`, `akteur`, `tag`, `welt`, `quelle` et les deux ordres ne bougent pas |
| ④ | tout verdict joué cite sa preuve | `datei` + `zeile` présents : **5 611 sur 5 611** |

Clause ① : tant que la cellule et sa sous-cellule s'appellent toutes deux `stand`, **la différence de
vocabulaire est la seule chose qui empêche un lecteur de prendre l'une pour l'autre.** Le message de
la clause nomme le remède (`stand` → `codeStand`, ou `banc.stand` → `banc.lauf`) sans l'imposer.

Clause ② : elle ne célèbre pas ce zéro, elle le tient à découvert. Le seul détecteur est `veraltet`
(`register-spalten.mjs:291`) : `!!z.empreinte && z.empreinte !== gesteEmpreinte(g)`. La clef
`empreinte` n'est même pas dans les clefs du corpus — `!!z.empreinte` est faux partout et le test
court-circuite. Zéro partout et tout partout sont lisibles ; **c'est l'entre-deux qui mentirait.**

Clause ③, et c'est elle qui élargit le lot de renommage : `gesteEmpreinte` hache
`[tor, clefs de kontrollen, deckt]` — la DÉCLARATION du geste au Drehbuch. La garde posée le 24.10
dans `src/modules/material/repository.js:1775-1777` ne change aucun des trois. **Même nourri
d'empreintes, `veraltet` ne verrait pas une porte réparée.** Dater une preuve par la déclaration de
ce qu'on a joué ne dit rien du code qu'on a joué. Renommer rend les deux colonnes lisibles ; ça ne
rend pas le détecteur capable de dater. Le banc tient les deux issues sans en préférer une.

## Les quatre témoins de mutation, chacun sur SA clause

Les trois autres clauses restant vertes à chaque fois (loi ⑭ : deux témoins différents sur la même
garde ne rendent pas le même rouge — dire LEQUEL on a cassé).

| témoin | geste | rouge obtenu |
|---|---|---|
| ① | une cellule `banc.stand` passée à `"gruen"` | clause ① seule |
| ② | UNE ligne de `BEWEIS-BANC-2026-11-26.jsonl` dotée d'une `empreinte` | clause ② seule — « PÉREMPTION À MOITIÉ RÉVEILLÉE : 1 ligne sur 6 793 » |
| ③ | `gesteEmpreinte` mise à lire `g.id` | clause ③ seule — « id ne doit pas entrer dans l'empreinte » |
| ④ | un `beweis.zeile` retiré d'un PASS | clause ④ seule |

**Les trois sources touchées ont été restituées à l'octet** (md5 comparés avant/après :
`src/diagnose/gate-sweep.json`, `docs/…/BEWEIS-BANC-2026-11-26.jsonl`,
`scripts/v10/lauf4/register-spalten.mjs`). Aucun artefact généré n'est commis par ce lot.
