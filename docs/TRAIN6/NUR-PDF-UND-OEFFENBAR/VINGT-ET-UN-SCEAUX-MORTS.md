> ## ⚠ CE DOCUMENT EST DEPASSE SUR UN POINT CENTRAL — lire d'abord
> [LES-21-LIGNES-DE-PREUVE-PERIMEES.md](LES-21-LIGNES-DE-PREUVE-PERIMEES.md)
>
> Il affirme que **huit cellules scellent du vert avec un attendu qui dit
> l'inverse**, et que la colonne écran porte `pass: 2`. **C'était vrai à la
> mesure ; ce ne l'est plus.** Sur la tête courante, coloreur non corrigé :
> **0** cellule scellée par un geste mort (sur 5 751 scellées), les dix
> cellules d'unterkunft en `nicht gespielt`, et `summeSpalten.ecran.pass = 0`.
> C'est la régénération de la chaîne qui suit les neuf fiches `monat` qui l'a
> réparé — mon propre lot, en passant. Il reste **21 lignes de preuve
> inertes**, qui ne scellent rien. Le diagnostic de la CAUSE et le correctif
> ci-dessous restent valables ; seule la GRAVITÉ est d'un cran en dessous.

# Vingt-et-un sceaux verts qui citent un geste mort — trouvé, mesuré, correctif prêt, décision due

> **Un sceau hérité d'une fenêtre morte n'a pas de verdict.** La maison connaît
> cette règle depuis le 18.10 ; voici vingt-et-un cas qu'aucun banc n'attrapait.

## 1. Ce qui est mesuré

Dans `src/diagnose/gate-sweep.json`, une cellule de contrôle peut porter un
sceau `banc: PASS` avec sa preuve : le fichier `BEWEIS-BANC-<jour>.jsonl`, la
ligne, et **l'identifiant du geste** qui l'a prouvée.

**Vingt-et-une de ces preuves citent un geste qui n'existe plus** parmi les
3 234 gestes vivants du Drehbuch. Mesuré par le générateur lui-même
(`spaltenFuerTore` + `beweiseLaden`), pas par un comptage à la main :

| côté | preuves citant un geste mort | autres orphelins |
|---|---|---|
| `banc` | **19** | 0 |
| `ecran` | **2** | 0 |

Et le pire du lot : **huit de ces preuves scellaient des cellules
`CLOSED MONTH` d'unterkunft en vert, alors que le geste cité affirmait
l'INVERSE de ce que la porte fait** — son attendu disait `ergebnis: "ok"`,
« la porte ne juge aucun mois », quand la porte demande ses mois depuis le
train 5. Un vert qui cite un mort est le pire des verts : il a l'air d'une
preuve.

### Les vingt-et-un, nommés

**Jour 2026-12-04, gestes `ohne-m2` (10)** — devenus morts parce que le train 5
a couvert ces portes, ce qui a fait sortir leur geste du bloc `ohne` :
`unterkunftRepository.{aendern, belegen, loeschen}`,
`unterkunftVertragRepository.{aendern, anlegen, beenden}`,
`unterkunftZuordnungRepository.{aendern, anlegen, beenden}`,
et `einsatzleiter|ohne-m2|unterkunftRepository.tagSetzen`.

**Jours 2026-11-26/27/30, gestes `statistiker|falscher-akteur` (9)** — hors
train 6 et hors unterkunft :
`sonstigeAntraegeRepository.{antragBearbeiten, checkinKorrigieren, genehmigungZuruecknehmen, antragWiederherstellen, tauschKollegeAntwortZuruecknehmen, tauschZurueckziehen, tauschUmsetzen}`,
`verwaltungRepository.einsatzFreigabeAnfordern`,
et `material|rueckweg|materialRepository.rueckgabeNeuEntscheiden`.

**Jour 2026-12-16, côté écran (2)** — `master|datencenter-nachweis-paket|dcnp-r2`
et `master|datencenter-fiche|dcf-r1`. ⚠ **Ce sont les DEUX SEULES preuves du
côté écran**, celles dont le banc PHASE G dit « 2 lignes, 2 PASS,
`summeLauf4.ecran.pass = 2` ». Toute la colonne écran du registre repose donc
sur deux gestes morts.

## 2. Pourquoi aucun banc ne le voyait : une asymétrie

`mitDrehbuch` (`scripts/v10/lauf4/register-spalten.mjs`) pose déjà les deux
faits :

* `veraltet` — le geste a **changé** depuis qu'il a été joué. Lu, et la preuve
  est déclarée orpheline : elle ne colore rien.
* `imDrehbuch: false` — le geste a **quitté** le Drehbuch. Posé… et **lu par
  personne**.

Un geste modifié invalidait donc sa preuve ; un geste supprimé ne l'invalidait
pas. `beweisTraegtSeinGeste` ne ferme pas le trou : il vérifie que la *ligne du
fichier de preuve* nomme toujours ce geste, pas que le geste existe encore.

## 3. Le correctif, écrit et éprouvé

Une seule règle, au même endroit que sa jumelle, chez celui qui colore les
cellules :

```js
if (z.imDrehbuch === false) {
  verwaist.push(`le geste a quitté le Drehbuch depuis qu'il a été joué : la preuve ne se reporte pas`);
  return { ziele, verwaist, ohneTor, fremd };
}
```

**Mesuré avec le correctif** : les neuf sceaux d'unterkunft retombent de
`PASS` à `nicht gespielt` — c'est-à-dire **à rejouer**, ce qui est l'état
honnête. `rot` reste 0, la somme ne bouge pas.

**Et un faux positif trouvé puis corrigé**, qui vaut d'être dit : la première
version déclarait morts les gestes de tout banc qui ne fournit pas de Drehbuch.
Le témoin `PHASE G` appelle justement `beweiseLaden({ gesten: [] })` à dessein.
Conclure l'absence depuis une référence vide, c'est la faute que la maison
nomme « un fait d'absence se périme plus vite qu'un fait de présence ».
`mitDrehbuch` distingue donc **trois** états : `true`, `false` (absent d'un
Drehbuch réel), et `null` (rien à comparer). Avec cette nuance, PHASE G
repasse.

Le correctif est gardé hors du dépôt, prêt à poser :
`<scratchpad>/rs-avec-correctif.mjs`.

## 4. Pourquoi il n'est PAS commis : une décision qui n'est pas la mienne

Avec le correctif, la clause « aucune preuve du LAUF 4 ne nomme une porte ou un
contrôle inconnus : **rien ne se perd en silence** » (`gate-sweep.test.js`)
devient **rouge**, et elle a raison : elle exige zéro orphelin, et il y en a
vingt-et-un.

Trois dispositions sont possibles, et **aucune n'est un détail technique** :

| | ce que ça fait | ce que ça coûte |
|---|---|---|
| **(a) Rejouer les 21 gestes** | les cellules reçoivent un sceau honnête | une campagne du joueur de banc (K2), sur quatre domaines dont deux hors train 6 |
| **(b) Retirer les 21 lignes de preuve** | la clause redevient verte | ⚠ **ça efface la visibilité sans rejouer la mesure** : les cellules restent `nicht gespielt` et plus personne ne sait que vingt-et-une mesures sont dues. C'est l'inverse de ce que la clause existe pour obtenir |
| **(c) Les déclarer dans une liste signée** | visibles, comptées, non bloquantes | l'idiome existe (`TORE-AUSSER-REGISTER.json`), mais c'est une tolérance de plus, et une tolérance rote |

**Je n'ai pas tranché**, pour trois raisons :

1. **Onze des vingt-et-un sont hors train 6 et hors unterkunft** (`sonstigeAntraege`,
   `verwaltung`, `material`, `datencenter`) : retirer ou rejouer la preuve d'un
   autre lot n'est pas à moi.
2. **(b) est tentante et mauvaise.** Elle rend le vert sans rendre la mesure.
   Je la nomme pour qu'elle ne soit pas prise par défaut.
3. Le correctif **bloque la pose** tant que les vingt-et-un ne sont pas traités.
   Décider entre « poser avec une dette nommée » et « rejouer d'abord »
   appartient à Wilfrid et à la session de pose.

## 5. État laissé

* Le correctif du coloreur **n'est pas commis** : le dépôt garde son
  comportement d'avant sur ce point, donc la suite n'est pas bloquée par lui.
* Les neuf sceaux d'unterkunft **restent donc `PASS` sur un geste mort** dans la
  tête courante. C'est une dette **nommée**, pas un oubli, et c'est le prix
  explicite de ne pas trancher à la place de la maison.
* Tout le reste du lot « corrige tout » est commis et vert.
