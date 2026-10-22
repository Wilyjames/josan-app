# ESSAI-CLOUD-SONNET5 · la preuve de modification — `telHref` perdait encore l'indicatif

**Ce n'est PAS un écart SIM5.** C'est le petit fait vérifiable demandé à l'agent
d'essai cloud pour prouver que la chaîne **rouge → cause → correctif → vert →
bancs voisins → commit → push** fonctionne dans cet environnement. Il n'a été
trouvé par aucun écran et n'entre dans aucun total de la campagne.

## Le constat

`src/lib/kontakt.js#telHref` promet, en toutes lettres dans son propre en-tête :
« Lien tel: normalisé (garde le + international, retire les séparateurs) », et la
note S068-4/S068-5 juste en dessous dit pourquoi cela compte : sans l'indicatif,
« le lien devenait alors `tel:49171123` — un numéro que le téléphone compose
comme un numéro LOCAL, sans un mot ».

Mesuré sur le code de `sim5/kampagne` (91326e507) :

| écriture du même numéro | `telHref` rendait |
|---|---|
| `+49 171 1234567` | `tel:+491711234567` ✅ |
| ` +49 171 1234567 ` | `tel:+491711234567` ✅ (c'est S068-4/5, déjà fermé) |
| `(+49) 171 1234567` | `tel:491711234567` ❌ **l'indicatif tombe** |
| `(+49)171 1234567` | `tel:491711234567` ❌ |
| `Tel. +49 171 1234567` | `tel:491711234567` ❌ |

## La cause

La garde `/(?!^)\+/g` ne garde le « + » que s'il est **au tout premier caractère
de la chaîne brute**. S068-4/S068-5 ont fermé le cas du blanc de tête en coupant
les blancs d'abord (`.trim()`), mais la place du plus continuait d'être jugée
**avant** que les séparateurs soient retirés. Dès qu'un signe quelconque précède
le plus — une parenthèse de carte de visite, un « Tel. », un tiret — le plus
n'est plus en première position, il est donc retiré, et l'indicatif pays tombe
exactement comme dans S068-4. Le défaut est **silencieux** : aucun message, un
lien qui compose un autre numéro.

`(+49) 171 …` n'est pas un cas de laboratoire : c'est l'écriture courante d'un
numéro sur une carte de visite et dans une signature de courriel, et la maison
écrit les téléphones dans des champs **libres** (Wortlaut 45).

## Le test, rouge d'abord

`src/lib/__tests__/sim5-essai-cloud-telhref-klammer.test.js`

- rouge : `evidence/ESSAI-CLOUD-SONNET5/fix/rouge.txt`
  — 2 échecs sur 3 cas, pour la bonne raison
  (`expected 'tel:491711234567' to contain '+49'`) ; le troisième cas, celui qui
  épingle ce qui ne doit PAS bouger, passait déjà.
- vert : `evidence/ESSAI-CLOUD-SONNET5/fix/vert.txt` — 3/3.

## Le correctif

Une seule ligne de code, `src/lib/kontakt.js` : les deux `replace` sont
**échangés**. Les séparateurs sont retirés d'abord, puis le « + » est jugé parmi
les signes **gardés** (chiffres et plus), pas à sa place dans le texte d'origine.

```js
// avant
const d = String(tel || "").trim().replace(/(?!^)\+/g, "").replace(/[^\d+]/g, "");
// après
const d = String(tel || "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
```

Le `.trim()` disparaît parce qu'il devient redondant : `[^\d+]` retire déjà les
blancs. L'en-tête du fichier est réécrit en place pour dire la cause complète.

⚠ **REMPLACER, JAMAIS INSÉRER respecté.** `src/lib/kontakt.js:27` est cité par
`docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json:19836`. Le fichier fait
**37 lignes avant comme après**, et la ligne 27 porte toujours
`export function mailHref(mail) {`. Vérifié après le correctif.

## Les bancs rejoués — aucun ancien vert perdu

`evidence/ESSAI-CLOUD-SONNET5/fix/voisins.txt` — **7 fichiers, 100 tests, 100
verts** :

- `src/__tests__/bugs947/l04/S068-4.test.js` et `S068-5.test.js` (le même défaut,
  vu du code et de l'écran) ;
- `src/__tests__/bugs947/l04/S064-7.test.js` ;
- `src/__tests__/n167-die-nummer-war-roh.test.js` ;
- `src/lib/__tests__/kontakt.test.js` ;
- `src/modules/ln/__tests__/management.test.js` ;
- le banc neuf.

**Gate Sweep** : aucun. `kontakt.js` ne porte aucune porte `torWache` et n'est
nommé par aucun contrôle du Gate Sweep — rien à rejouer de ce côté. La suite
complète n'est pas jouée ici : c'est la coordination qui la joue (§10).

## Ce qui n'a PAS été touché, et pourquoi

`normTel` (`src/lib/format.js`), par où passe `waHref`, est un **autre**
normalisateur : il retire tous les non-chiffres et mappe `0171…` → `49171…`. Il
ne perd pas d'indicatif et ne partageait pas ce défaut. Élargir le correctif
jusqu'à lui aurait dépassé ce que le rouge demande.
