# KASTEN-01 — une lecture n'appauvrit pas les tables

**O4 — paie et administration · branche `sim5/korrektur-o4` · 23.10.2026**
Banc : `src/data/__tests__/sim5-kasten-01-lesen-schreibt-nicht-aermer.test.js`
— **9 / 9**, correctif mis de côté **3 rouges / 9**.
Preuves : `evidence/KASTEN-01/{rouge.txt,vert.txt}`.

---

## 0. Pourquoi ce lot est le mien, et pourquoi il ne l'était pas

J'ai **refusé** de le prendre (`f0a35a5da`) : il m'était assigné « au titre du
§9 », or §9 de `CONSIGNES-SIM5.md` (l.730) est la **méthode** de correction en
six étapes et ne dit rien d'une réaffectation ; le mot `KASTEN` n'apparaissait
nulle part dans les consignes ; et `src/data/repositories/planung.js` n'était
dans aucun de mes périmètres écrits.

Il l'est maintenant : **`CONSIGNES-SIM5.md` §0 bis, `32711a067`**, 23.10 à
00 h 46, par délégation de le propriétaire — vérifié à la source, diff lu. Périmètre
ajouté à O4 et à lui seul : `planung.js`, fonctions `readWeek`,
`tabellenLesen`, `tabellenAbgleichen`, `istRechtRefus` et leurs bancs, **pour
KASTEN-01 uniquement**. C'est cette ligne qui manquait, et rien d'autre.

---

## 1. Ce que je ne refais pas, et ce que je n'ai pas vu

**Je n'ai pas accès au staging.** Le fait — l'écran de `unterkunft` vide alors
que les tables tiennent 31 blocs (`S058-CREATION-2026-10-22T12-56-23-590Z.json`)
— est **relayé**.

**La note d'O1 (`9d317842b`) avait déjà établi** que `planung.js:804` est la
bonne ligne, vérifiée sur l'acte, et que l'écriture ne peut pas à elle seule
vider l'écran (`:511` ne part que si le KV diffère ; `:519-522` attrape
l'échec et rend `ausKv` ; `:430-435` est la correction voulue d'`urgence-1410`).
Je l'ai relue sur le fichier plutôt que de la croire, et elle est juste. Mon
apport est le **départage** qu'elle demandait.

---

## 2. Le départage, mesuré

### (b) L'écriture qui réussit — **ROUGE, et c'est une perte de données**

| clause | avant | après |
|---|---|---|
| ① 31 blocs dans les tables, 1 dans le KV | `readWeek` rend **1** bloc et écrit la copie pauvre dans les tables — **30 blocs détruits sur une LECTURE** | rend **31**, n'écrit **rien** |
| ③ 31 contre 30 | **1 bloc perdu** | 31 tenus |
| ② le refus parlait-il ? | **aucune ligne** au journal | une ligne qui nomme ce qui a été refusé |

**La cause n'est pas la règle Wortlaut 532, c'est son raisonnement.** La règle
veut qu'un KV écrit par un autre chemin (page ouverte avant la bascule,
`scripts/dispo/woche-ersetzen.mjs`) ne se perde pas : « si les deux divergent,
quelqu'un a donc écrit le KV sans passer par la table ». Cette déduction est
**fausse quand la copie KV est simplement plus pauvre** — et
`tabellenAbgleichen` n'a ni version ni heure pour les distinguer, son propre
commentaire le dit : « SANS HORLOGE : l'heure du KV est celle du navigateur
qui écrit ». Il lui manquait le seul signe disponible sans horloge : **le
volume**.

### (a) Les deux sources refusées — **VERT, donc mesuré et NON corrigé**

`tabellenLesen:448` (refus de droit) et `:450` (pas encore dans les tables)
sortent par **la même porte** : les deux rendent `null`. Les clauses ⑧ et ⑨
figent ce fait — un refus de droit et une semaine jamais créée rendent
**exactement la même chose**, donc l'écran reçoit une semaine vide **et
planifiable** sans que personne soit prévenu.

**Je ne l'ai pas corrigé, et le mandat dit de ne corriger que ce qui rougit.**
Le corriger demanderait de faire parler le refus **jusqu'à l'écran**, donc de
toucher ce que l'écran fait d'un `null` — hors de ce périmètre. C'est
`BLANC-O4-KASTEN-01`, mesuré, nommé, pas maquillé en vert.

---

## 3. Le correctif, et sa forme contrainte

**Une ligne remplacée, une pour une** (`planung.js:511`) :

```js
if (!ausKv || gleichwertig(ohneStand(ausTabellen), ohneStand(ausKv))
    || kvKopieIstAermer(tag, ausTabellen, ausKv)) return ausTabellen;
```

**et 53 lignes ajoutées APRÈS la dernière ligne du fichier** (`kvKopieIstAermer`,
`getrageneKaesten`, et le commentaire qui les explique).

**Pourquoi cette forme :** une quarantaine de lignes de `planung.js` sont
citées par numéro dans les documents de la campagne (`:460`, `:530`, `:804`,
`:1001`, `:1077`…). Insérer quoi que ce soit au milieu les déplacerait toutes
— d'où **REMPLACER JAMAIS INSÉRER**. Vérifié ligne par ligne : `git diff -U0`
ne montre que `@@ -511 +511 @@` et `@@ -1079,0 +1080,53 @@`. Une déclaration
`function` est hissée, donc l'appel en 511 trouve une fonction définie en bas.

**Un Kasten est « porté »** quand sa forme **emballée** diffère de celle d'un
`emptyBlock()` : on réutilise la sérialisation de la maison plutôt que
d'inventer une notion de vide, et `ohneStand` retire d'abord les estampilles
pour qu'une date de dernière modification ne compte pas pour du contenu.

### Ce que le correctif ne fait pas

- **Il ne tranche aucun conflit.** Un KV aussi riche (clause ④) ou **plus
  riche** (clause ⑤) gagne exactement comme avant et repart aux tables : la
  règle ne devient pas un verrou, elle cesse d'être un couteau.
- **Il ne touche aucune écriture.** `writeWeek` ne passe pas par là.
- **Il n'enlève rien d'`urgence-1410`** (clause ⑥ : refus de droit sur les
  tables → la lecture rend le KV et ne lève pas).
- **Il ne se tait pas.** Le refus part au journal de réconciliation que
  `leseSyncFehler` rend — un refus silencieux serait le défaut suivant.
- **Aucun droit donné ni retiré.**

---

## 4. Mesures

```
banc KASTEN-01              9 / 9 verts
correctif mis de côté       3 ROUGES / 9 (①, ②, ③ — tout (b))
src/data (le domaine)       18 fichiers / 190 tests — 190 verts
src/lib/__tests__           261 fichiers / 3808 tests — 3808 verts
eslint                      0 erreur
gate-sweep                  673 portes / 4206 verts / 0 ROUGE / 3197 ohne / 69 ohneTor
```

Les deux gardes qui comptaient tiennent : `wortlaut-532-tabellen-pfad` et
`urgence-1410-der-mitarbeiter-las-keine-woche-mehr` sont dans les 190.
**Aucun ancien vert ne s'est perdu.**

`planung.js` restauré par `cmp` **octet pour octet** après le rouge.
