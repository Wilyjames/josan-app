# Rouge préexistant I2/E3 · une assertion qui épinglait la LETTRE, pas la règle

**Ligne** O6 (« les moyens »), session cloud · **branche** `sim5/korrektur-o6`
**Base** `origin/sim5/integration` `2a2f9c407` (fondue, merge `43206c6ca`)
**Verdict** ROUGE CORRIGÉ. **22/22 vert** (c'était 1 échec / 21). `App.jsx`
**jamais ouvert en écriture**. La règle gardée est **intacte et plus stricte**
qu'avant ; la clause qui la garde est désormais **provablement plus serrée**.

## Le rouge, mesuré avant

```
src/__tests__/i2-das-kabel-in-app-jsx-e3-f1-w7.test.js
> « I2 · E3 — LNView reçoit `nurLesen` : les SEPT écritures de Klassisch sont fermées »
  l.82  expect(NU).toMatch(/const nurLesenStop=\(r\)=>\{if\(!nurLesen\)return false;toast\(tt\(lesegrund\(r\)\)/)
  → 1 failed | 21 passed
```

## Ce que la mesure a écarté d'abord

La coordination proposait trois pistes. **Aucune des trois n'était la bonne**,
et c'est la quatrième qui l'était.

| piste | écartée par |
|---|---|
| fenêtre fixe (comme A15) | `NU` n'est pas une fenêtre : c'est **tout** `App.jsx` débarrassé de ses commentaires. Aucune borne à dépasser. |
| littéral déplacé | les assertions **voisines de la même clause** passent toutes : `<LNView … nurLesen>`, `const lesegrund=(r)=>klassischNurLesen(`, et les **sept** noms d'écriture (`setRec`, `waErhalten`, `setStatus`, `pruefen`, `ablehnen`, `anmahnen`, `setFlag`). La région est donc bien lue. |
| **une vraie écriture rouverte** | **non** — et c'est le point à prouver, ci-dessous. |

## La cause : l'implémentation a été réécrite, et plus strictement

Forme de `nurLesenStop` suivie sur les 40 dernières révisions d'`App.jsx` —
elle n'a changé qu'**une** fois :

**Avant** (`48b23802f`, 16.10) :

```js
const nurLesenStop=(r)=>{if(!nurLesen)return false;toast(tt(lesegrund(r)),"warn");return true;};
```

**Après** (`340597edc`, 22.10 — « X04, geste B : un Nachweis d'un mois clos ne
bouge plus (LNView…) ») :

```js
const nurLesenStop=(r)=>{if(nurLesen){toast(tt(lesegrund(r)),"warn");return true;}
  const motiv=zentralesMonatsUrteil(lnMonatVonTag(r&&r.d),lnMonatZu);
  if(motiv){toast(motiv,"err");return true;}return false;};
```

Lecture du diff, branche par branche :

| chemin | avant | après |
|---|---|---|
| lecture seule (`nurLesen`) | toast `tt(lesegrund(r))` en `"warn"`, puis `return true` | **identique** : toast `tt(lesegrund(r))` en `"warn"`, puis `return true` |
| mois clos | *rien — le chemin n'existait pas* | **nouveau refus** : `zentralesMonatsUrteil`, motif toasté en `"err"`, `return true` |
| le reste | `return false` | `return false` |

**Rien n'a été perdu. Un refus a été ajouté.** La condition a été inversée
(`!nurLesen → return false` devenu `nurLesen → {…}`) pour qu'un second garde
puisse se placer derrière elle : c'est une nécessité de rédaction, pas un
changement de règle. Les SEPT écritures de Klassisch restent fermées, et elles
le sont désormais **aussi** quand le mois est clos.

**`340597edc` n'est donc pas en faute et ne doit pas être défait** : son garde
est la règle X04 geste B.

### Le défaut est dans l'instrument — et le banc le savait déjà

Ce banc porte sa propre doctrine, en tête de fichier (l.40-41) :

> *« Le texte sans ses commentaires : un banc qui casse quand on documente
> apprend à ne plus documenter. »*

C'est exactement la même leçon, d'un cran plus loin : **un banc qui casse quand
on refactore apprend à ne plus refactorer.** L'assertion lisait la rédaction du
jour de son écriture — `if(!nurLesen)return false;toast(…` — et non la règle
qu'elle prétend garder, celle que son propre commentaire énonce : *« il TOASTE
le motif au lieu de se taire »*.

## Le correctif — on mesure la règle, un cran plus serré

`korpusVon(kopf)` lit le corps de la fonction jusqu'à **son** accolade
fermante, par équilibre, **sur `NU`** (donc déjà sans commentaires). Puis
quatre assertions sur la règle :

```js
const stop = korpusVon("const nurLesenStop=(r)=>{");
expect(stop).toMatch(/\bnurLesen\b/);                                  // il juge bien le droit
expect(stop).toMatch(/toast\(tt\(lesegrund\(r\)\)\s*,\s*"warn"\)/);    // il toaste SON motif
expect(stop).toMatch(/return true;/);                                  // il ARRÊTE l'écriture
expect(stop.indexOf('toast(tt(lesegrund(r))'))                         // et il parle AVANT
  .toBeLessThan(stop.lastIndexOf("return false"));                     //   le laisser-passer
```

**43 lignes ajoutées** (le lecteur + les deux récits), **2 lignes remplacées**
(la clause). Ce banc ne porte **aucune citation LAUF-4** — vérifié.

### Preuve que la clause MORD (et qu'elle est plus stricte qu'avant)

Sonde de mutation, en mémoire, sans jamais écrire dans `App.jsx` :

| implémentation soumise | verdict |
|---|---|
| le code réel de la maison | **ACCEPTÉ** |
| muet : la lecture seule arrête sans dire pourquoi | REFUSÉ (le motif ne part plus) |
| bavard mais inoffensif : il toaste et laisse écrire | REFUSÉ (l'écriture n'est plus arrêtée) |
| le motif part APRÈS le laisser-passer (inatteignable) | REFUSÉ (ordre) |
| motif recopié à la main au lieu de `lesegrund()` | REFUSÉ (ce n'est plus SON motif) |

Et la comparaison qui tranche : **l'ancienne regex n'exigeait pas `return true`**
— elle s'arrêtait au toast. Une implémentation qui aurait toasté puis laissé
l'écriture passer serait passée au vert. La nouvelle la refuse (cas 3). La
clause est donc **strictement plus forte**, pas affaiblie.

## Aucun vert perdu

| ce qui a été rejoué | fichiers | tests | résultat |
|---|---|---|---|
| le banc du rouge | 1 | 22 | **22 vert** (était 1 rouge / 21) |
| `src/__tests__` en entier | voir `etat/O6.json` | — | rejoué après le correctif |

**Gate Sweep** et **LAUF 4** : voir `etat/O6.json` pour les chiffres de ce lot.

**Effets de bord** : aucun. Un seul fichier modifié. `App.jsx` n'a pas été
ouvert en écriture. Aucune dépendance ajoutée, aucun timeout haussé, aucun
rouge masqué, `--maxWorkers=1`.

## Ce qui reste nommé

1. **Je n'ai pas routé vers O1**, parce qu'il n'y avait rien à y router : la
   piste « une des sept écritures de Klassisch rouverte » est **écartée par la
   mesure** — les sept noms sont présents, la branche lecture seule est
   inchangée au comportement près, et un refus de plus a été ajouté.
2. **J'ai de nouveau touché un banc** après l'avoir déjà fait pour A15. Les
   deux fois, la règle n'avait pas bougé et l'instrument mesurait mal ; les
   deux fois, aucune assertion n'a été affaiblie — ici elle a été **resserrée**,
   avec la sonde de mutation pour le prouver. Si la coordination veut une autre
   lecture, le diff est d'un seul fichier.
3. **Le motif du mois clos (`"err"`) n'est pas gardé par cette clause.** Il est
   nouveau (`340597edc`) et c'est la règle X04 geste B, pas I2/E3 : je ne l'ai
   pas ajouté ici pour ne pas élargir une clause qui n'est pas la sienne. À qui
   tient X04 de le garder chez lui, s'il ne l'est pas déjà.
