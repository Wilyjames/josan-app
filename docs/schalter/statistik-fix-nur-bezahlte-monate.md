# `statistik:fix_nur_bezahlte_monate` — le fixe du Bureau ne court pas avant d'exister

**Lot** T44 · 42 ST-16 · branche `m3/t44-42-st16-1116` · base `8b2c35a640`
**État livré** ÉTEINT (clé absente = AUS = le total d'aujourd'hui, au centime près)

## Ce qui est mesuré

`src/modules/statistik/firmenkosten.js`, l.105-113 (avant ce lot) :

```js
for (const [maId, k] of Object.entries(bueroKonfig || {})) {
  if (eintrittMonat[maId]) { abMonat[maId] = eintrittMonat[maId]; continue; }
  …
}
```

ST-05 avait réparé l'inverse : `k.ts` est réécrit à chaque modification de la
condition, donc une condition retouchée en novembre effaçait de la Statistik
les fixes de janvier à octobre. Le correctif a pris l'**entrée** comme borne.

Mais l'entrée n'est pas une date d'effet non plus. Une personne entrée en 2025
et payée **à l'heure** jusqu'en juillet 2026, passée au salaire fixe en août,
reçoit dans la Statistik un Fixgehalt pour **tous** les mois depuis 2025 — et
`bueroLohnMonat` écrase même le calcul horaire de ces mois-là par ce fixe
(« Le salaire mensuel FIXE écrase le calcul horaire — jamais les deux »,
`lohn/buero.js:934`). Le coût du Bureau est surestimé sur toute la période.

## Ce que ce lot NE touche pas : la paie

C'est un calcul de **coûts**. Mesuré : les seuls fichiers qui importent
`firmenkosten.js` sont `GfCockpit.jsx`, `gfPeriode.js`, `WirtschaftCockpit.jsx`,
`StatistikBereich.jsx`, `Wirtschaft.jsx`, `wirtschaft.js`,
`useFirmenErgebnisse.js`, `firmenQuellen.js`, `lohnkosten.js` et
`dokumentation/repository.js` — statistique et cockpit, **aucun écran de paie**.
L'écran de paie (BueroTab) appelle `bueroLohnMonat` avec sa propre
configuration, jamais avec la borne construite ici. Le banc le mesure (cas ⑤) :
clé AN ou AUS, `bueroLohnMonat` rend exactement le même montant.
Aucune donnée de paie n'entre ni dans cette fiche ni dans le banc : les mois
sont fabriqués, la fiche porte un identifiant, le montant est un rond inventé.

## Ce que fait la clé

| | la borne du fixe |
|---|---|
| **AUS** (absente, autre valeur, carte illisible) | l'entrée écrase tout ; sans entrée, `k.ts`. **La règle d'aujourd'hui à la ligne près** — `k.abMonat` n'est même pas lu. |
| **AN** | le **plus tard** des deux : l'entrée, et la prise d'effet de la condition (`k.abMonat` posé par L04, sinon `k.ts`). Les mois d'avant ne reçoivent plus de fixe ; leurs heures restent comptées comme elles l'étaient. |

Sans aucune date sur la condition et sans entrée, rien ne change : la borne
tirée de la première écriture Büro survit.

## Où

- **neuf** `src/modules/statistik/fixAbMonat.js` — pur, aucune écriture, aucun
  magasin lu ; ne décide que d'une **borne de mois**, jamais d'un montant.
  `fixAbMonat(k, eintritt, vorher)`, `konditionAbMonat(k)`,
  `fixNurBezahlteMonateAn()`, `fixNurBezahlteMonateSetzen()` (banc seulement).
- `src/modules/statistik/firmenkosten.js` — l'import, et le bloc l.105-113
  remplacé par l'appel. Aucune autre ligne touchée.

## Le banc

`src/__tests__/t44-st16/st16-fix-nur-fuer-bezahlte-monate.test.js`, 6 cas.

**Rouge d'abord, pour la bonne raison** : sur la base `8b2c35a640` avec le
**seul** module d'interrupteur greffé (donc pas de « module introuvable »),
les cas ② et ③ tombent — `expected 9000 to be 6000` : la clé AN ne changeait
rien, le seau portait encore les trois mois. Vert sur la branche : 6/6.

① AUS : 9000 € — le total d'aujourd'hui.
② AN : 6000 € — juillet, payé à l'heure, n'ajoute rien.
③ condition sans `abMonat` : AN se rabat sur `ts`, AUS ne bouge pas.
④ la borne elle-même, les quatre chemins, dont « sans date, la borne Büro survit ».
⑤ la paie ne bouge pas d'un centime, clé AN ou AUS.
⑥ carte absente ou illisible : AUS, et le nom de la clé est gelé.

## Parenté

L04 (`lohn:buero_kondition_datiert`) a posé `abMonat` sur la condition, côté
**paie**. ST-16 est son pendant côté **statistique** : la clé d'ici lit cet
`abMonat` quand il existe, mais ne dépend pas de L04 — sans lui, `ts` fait
borne. Les deux clés sont indépendantes et toutes deux ÉTEINTES.

## Ce qui n'est PAS fait — pour plus tard

Un mois où la personne était payée à l'heure **après** la pose de la condition
fixe (retour à l'horaire, puis re-fixe) n'est pas distingué : il faudrait lire
`k.frueher` mois par mois, ce que seul L04 AN rend possible. C'est un autre
lot, et il demande L04 allumé d'abord.
