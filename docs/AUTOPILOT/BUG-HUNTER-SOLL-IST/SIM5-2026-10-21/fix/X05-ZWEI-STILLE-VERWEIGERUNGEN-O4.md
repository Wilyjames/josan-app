# Deux silences de refus — X05 MISSING REASON, dans la paie et sous elle

**O4 · branche `sim5/korrektur-o4` · 23.10.2026 · pour le TRAIN 4**
Banc : `src/lib/__tests__/sim5-x05-zwei-stille-verweigerungen.test.js`
— **9 / 9**, correctifs mis de côté **5 rouges / 9**.
Preuves : `evidence/X05-ZWEI-STILLE-VERWEIGERUNGEN/{rouge.txt,vert.txt}`.

**Périmètre :** extension **écrite** (`CONSIGNES-SIM5.md` §0 bis, `8aff7d93a`,
23.10 à 04 h 38) — `src/lib/lohnsaetze.js` et `src/lib/storage.js`, **pour ces
deux écarts seulement**. C'est une décision **déléguée**, et le texte le dit
lui-même : « non mot de le propriétaire ». Vérifiée à la source, diff lu. Écarts
routés par O1.

---

## ① STAMM-REFUS-MUET-BEREITS-GEMELDET-01

**La promesse.** `stammdatenSchreiben` posait, quand l'écriture des taux rend
`false` :

```js
e.bereitsGemeldet = true;   // « spiegelSchreiben a déjà montré la vraie collision »
```

et `App.jsx:2441` s'y fiait : `if(!e?.bereitsGemeldet) toast(...)`.

**La prémisse est fausse hors collision.** `spiegelSchreiben` (`App.jsx:1928`)
fait, en toutes lettres :

```js
if(!istKollision(e)){console.warn("[storage]",key,e);return false;}
```

Un refus de **droit**, une contrainte violée, une charge trop grosse : la
fonction rend `false` après un simple `console.warn`, **sans aucun toast**.
Seule la branche collision toaste. Donc **un refus définitif de la clef de
paie ne montrait rien** : `lohnsaetze` affirmait qu'on avait parlé, et
`App.jsx` se taisait sur cette affirmation.

**La cause profonde : `false` ne porte aucune raison.** On ne peut pas savoir,
à cet endroit, *pourquoi* l'écriture a échoué — donc on ne peut pas affirmer
qu'elle a été montrée. C'était une **supposition écrite comme un fait**.

**Le correctif :** on cesse de l'affirmer. L'erreur est jetée sans
`bereitsGemeldet`, l'appelant parle, et un refus ne se tait jamais.

### Ce que ce correctif coûte, et je le dis

Sur une **vraie collision**, `App.jsx` ajoutera désormais sa phrase générique
**après** la phrase nommée de `spiegelSchreiben` : deux messages pour un
refus. Un désagrément contre une perte de paie muette — le change est bon,
mais ce n'est pas gratuit.

### 🔸 Pour O1 — la cure complète est chez vous, à `App.jsx:1928`

Je ne touche pas `App.jsx`. La ligne qui porte le vrai défaut est :

```js
if(!istKollision(e)){console.warn("[storage]",key,e);return false;}
```

Elle **jette la raison** et rend un `false` nu. Si `spiegelSchreiben` rendait
la raison (ou toastait aussi le refus, comme elle toaste la collision),
l'appelant saurait s'il doit parler — et le double message disparaîtrait. Tant
que ce `false` est muet, aucun appelant ne peut faire mieux que ce que je fais
ici.

---

## ② ABW-REFUS-SANS-STATUT-NOMME-HORS-LIGNE

**Le défaut.** `istVerweigert` (`storage.js:13-16`) ne reconnaissait un refus
que par un `status` **4xx numérique**. Son propre commentaire nommait pourtant
le cas — « RLS qui refuse l'écriture à ce rôle (403 / **42501**) » : il
**nommait** 42501 et ne le **testait** pas.

Or supabase-js rend une erreur de base **sans `status`** :
`{ code: "42501", message, details, hint }`. Elle tombait donc dans la branche
du **tunnel** : la saisie partait en file et se rejouait à chaque retour de
réseau, et la personne lisait **« hors ligne »** là où le serveur avait dit
**non**.

**Ce n'est pas une intention neuve** — c'est celle que l'unique appelant
(`storage.js:754`) a déjà écrite, pour le cas que le prédicat manquait :

> « tout ce qui n'était ni collision ni 401 tombait donc dans la branche du
> tunnel : la file annonçait "rien n'est perdu" pour une écriture que le
> serveur avait refusée POUR DE BON. Un refus définitif se dit à l'appelant. »

**Et la maison savait déjà le reconnaître :** `istRechtRefus`
(`planung.js:436-441`) le fait par `42501` **ou** « Keine Berechtigung ».
**Deux prédicats pour un même refus**, et c'était le plus permissif qui
gardait la saisie en otage. Le banc les joue **côte à côte**, cas par cas, et
exige qu'ils disent la même chose.

**Sans import, à dessein** : l'en-tête de `storage.js` le demande (« la règle
de reconnaissance vit à côté, sans import, pour rester relisible »), et une
`lib` n'importe pas d'un repository.

**Ce qui ne change pas :** un 408 ou un 429 reste un « réessaie », un 401 reste
une session, un `Failed to fetch` reste un vrai hors ligne, et une session
morte garde le dernier mot (`!istSitzungTot`).

---

## REMPLACER JAMAIS INSÉRER — la forme était contrainte

| fichier | citations par ligne | ce que j'ai fait |
|---|---|---|
| `storage.js` | **une soixantaine** (`:19`, `:31`, `:40`, `:42`, `:43`, `:119`, `:754`…) | **ligne 15 remplacée une pour une**, explication ajoutée **après la dernière ligne**. `git diff -U0` : `@@ -15 +15 @@` et `@@ -1646,0 +1647,50 @@`. Les sept lignes citées vérifiées **inchangées** une à une. |
| `lohnsaetze.js` | seize, **toutes ≤ 536** | changement à la **ligne 591**, donc après la dernière citation : rien ne bouge. Vérifié ligne à ligne sur 153, 426, 489, 500, 521, 536. |

---

## Ce que je n'ai pas corrigé — `BLANC-O4-X05-06`

Une collision qui porte un `status` 4xx (par exemple 409) est classée
`verweigert` par `istVerweigert` : `istSitzungTot` rend `false` sur
`e.kollision`, et 409 est dans la plage. Les deux motifs retiennent la file
(`HALTEGRUENDE`), donc **rien n'est perdu** — mais ce n'est pas le même mot.

**Je ne le corrige pas** : l'extension écrite vaut « pour ces deux écarts
seulement », et celui-ci n'en est pas un. La clause du banc le **mesure sans
l'approuver** (`toBe(true)`, « l'état actuel, figé sans être approuvé »), pour
qu'il ne se perde pas.

---

## Mesures

```
banc                          9 / 9 verts
correctifs mis de côté        5 ROUGES / 9
src/lib/__tests__             262 fichiers / 3817 tests — 3817 verts
src/data + lohn + verwaltung  260 fichiers / 2998 tests — 2998 verts
eslint                        0 erreur
gate-sweep                    673 portes / 4206 verts / 0 ROUGE / 3197 ohne / 69 ohneTor
```

`storage.js` et `lohnsaetze.js` restaurés par `cmp` **octet pour octet** après
le rouge. **Aucun ancien vert perdu** — et `storage.js` est au cœur de l'app,
donc c'est la mesure qui compte.
