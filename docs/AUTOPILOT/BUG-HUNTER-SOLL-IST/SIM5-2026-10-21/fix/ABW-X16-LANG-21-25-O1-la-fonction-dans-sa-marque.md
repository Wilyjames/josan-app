# ABW-X16-LANG-21/25, volet `em.wm-fn` — la marque de fonction était plafonnée en **pixels** pour un contenu compté en **signes**

O1, « la coque ». Une ligne remplacée dans `src/styles.js`, plus **deux
verdicts « pas un écart »** et **une décision de dessin routée**.

## 1. La correction : `max-width:44px` → `max-width:9ch`

Mesure d'O6 : `[wochenplan.besetzung]>div.wm-crow>em.wm-fn`, libellé coupé,
**la même forme dans les six langues**. C'est cohérent : le JSX
(`App.jsx:6744`) peint `t.fn.replace(/\b\d+\s+/g,"")` — la **partie mot** du
code de fonction, qui **n'est pas traduite** (verdict de ce lot : « BÜP » et
« HELFER » sont des **codes**, `lib/funktionen.js` ; les traduire casserait
l'empreinte des fonctions). Même mot allemand partout, même défaut partout.

**Le compte, calculé et non écrit à la main** : des **26** fonctions de la
maison, la plus longue partie mot fait **huit signes — « ATWS BED »**. Un
plafond de **44 px** pour une police de **11 px** (`--fs-3xs`) en graisse
**700** avec `letter-spacing:.03em` ne les tient **par aucune métrique
plausible** : ils s'ellipsaient.

Le recours existe — `title={t.fn}` — mais **« un title ne se survole pas au
doigt »**, ce sont les mots de la maison dans sa note du 12.10, et la clause
474 demande le responsive mesuré à 360, 375 et 412 px.

> **Une borne absolue en pixels pour un contenu compté en signes est
> précisément ce qui a produit ce défaut.** La borne passe donc dans l'unité
> qui suit la police, comme partout ailleurs dans cette feuille (`11ch`,
> `14ch`, `18ch`). L'ellipse **reste** : on admet le plus long contenu
> **vrai**, on ne promet pas l'infini.

Un seul hunk, `@@ -15073 +15073 @@`. **21 274 lignes avant et après.**
`css.length` = 1 430 513.

## 2. Ce que la correction a mis au jour, et que je ne tranche pas

**`.wm-fn` est déclarée DEUX FOIS, à spécificité égale** —
`styles.js:615` et `:15073` — et **la seconde gagne sur tout ce qu'elle
redéclare**. Le rendu d'aujourd'hui est donc un **hybride que personne n'a
dessiné** :

| provenance | ce qui survit |
|---|---|
| base `:615` | le fond d'or pâle, le retrait, l'arrondi, `white-space:nowrap`, `flex-shrink:0` |
| seconde `:15073` | la teinte **ardoise** (contre l'or), la graisse **700** (contre 900), le plafond |

Et **toutes les voisines de `:15073` sont préfixées `.wm-linien`** — ce qui
suggère fortement une règle écrite pour la mise en page « lignes » et qui en
est **sortie**.

**La maison a déjà payé cet accident**, et sa note le dit mieux que moi
(`styles.js:636`) :

> « Une seconde écriture de `.wm-slot-t`, plus bas et à spécificité **égale**,
> redéclare EXACTEMENT ces mêmes propriétés … et **gagne à chaque fois**. …
> **le recouvrement se RETIRE, la règle fautive se réécrit là où elle est
> fausse.** »

**Mais savoir LAQUELLE des deux est la vraie est une décision de dessin, pas
une lecture de source** : scoper `:15073` en `.wm-linien .wm-fn` rendrait au
badge son or et sa graisse 900 **partout ailleurs** — un changement visible
que personne n'a mesuré et que **aucun banc ne couvre** (`grep` sur `.wm-fn`
dans les bancs : **vide**). Je ne le décide pas seul.
→ Routé : **`ABW-WM-FN-DOUBLE-DECLARATION`**.

J'ai donc corrigé **ce qui a été mesuré** (la coupe) **sans toucher au
dessin** : le hybride rend exactement comme avant, en dix pixels plus large.

## 3. Deux verdicts « pas un écart », établis au source

### `.msgs-layout .msg-thread{display:none}` (`styles.js:2024`, routé par O7)

C'est le va-et-vient **une-vue-à-la-fois**, et ses **deux moitiés sont là** :

* `styles.js:2023-2025` — une colonne ; `.m-list` cache le fil, `.m-thread`
  cache la liste. Un interrupteur à deux états, symétrique.
* `App.jsx:13705` — l'état `mobV`, « list » par défaut ;
  `:13826` — toucher une conversation passe à `thread` ;
  **`:13839` — `<button className="msg-back" …aria-label={tt("Zurück zur Liste")}>`**, le chemin du retour, étiqueté pour les lecteurs d'écran.
* et `styles.js:2018` + `:2026` — le bouton de retour est `display:none` au
  bureau et `inline-flex` dans le bloc étroit : **il ne paraît que là où il a
  un sens**.

**Rien ne manque.** Aucune ligne changée.

### `.wm-mat` caché (`styles.js:14995`, routé par O6)

La règle est `.wm-dichte-uebersicht .wm-crew, .wm-dichte-uebersicht .wm-mat,
… .wm-dichte-normal .wm-mat{display:none}` — et son commentaire, deux lignes
plus haut, dit ce qu'elle est : **« Lot F (concept 8.4 et 8.5) : trois
densités »**. Cacher la ligne de matériel dans la densité « vue d'ensemble »
**est la fonctionnalité**, choisie par l'utilisateur, et **elle ne dépend
d'aucune largeur**.

**Rien ne manque.** Aucune ligne changée.

## 4. Les gardes

Voisins joués un par un (tous les bancs citant `wm-fn`, `wm-crow`,
`wm-linien`, `wm-dichte`, `wm-crew`, plus
`lauf4/harmonie-sombre-wochenplan` que la note du `:636` nomme comme sa
preuve) : **6 bancs, 0 rouge**. Mon banc : **9/9**, rouge d'abord **4 sur 9**.
`gate-sweep` : **4206 grün · rot 0** — inchangé.
