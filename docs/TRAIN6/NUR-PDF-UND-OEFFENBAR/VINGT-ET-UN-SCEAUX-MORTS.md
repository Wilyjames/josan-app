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
   appartient à le propriétaire et à la session de pose.

## 5. État laissé

* Le correctif du coloreur **n'est pas commis** : le dépôt garde son
  comportement d'avant sur ce point, donc la suite n'est pas bloquée par lui.
* Les neuf sceaux d'unterkunft **restent donc `PASS` sur un geste mort** dans la
  tête courante. C'est une dette **nommée**, pas un oubli, et c'est le prix
  explicite de ne pas trancher à la place de la maison.
* Tout le reste du lot « corrige tout » est commis et vert.

## 6. 31.10.2026, train r363.4s : douze sceaux morts de plus — et pas un seul n'en était vraiment un

> Écrit par **K3-ZUG-NACHLESE-A** sur commande du Leitstand-3 (#43 6536758397),
> après le BEFUND de K3-TRAIN-2 (#43 6536728577 §3). Tête du train
> `ext/train-r363.4s` @ `deea68a79`. **Ceci n'est pas un ajout à la dette : c'est
> la fermeture d'un report.**

**Ce que le banc a crié.** `lauf4/sceaux-morts-aucun-de-plus` ② est passé à
**1 rouge sur 4** sur la tête du train, `expected [ …(12) ] to deeply equal []`,
alors qu'il est **4/4 vert sur la base du train `0f1b13f0c`** : les douze sont
donc arrivés avec l'un des 47 merges, aucun n'est hérité.

**Une seule cause pour les douze, et elle est un ordre de la maison.** Les douze
sceaux portent sur **deux** FAKTEN seulement — `bueroRepository.pruefen` (le
haken sur une ligne) et `bueroRepository.monatPruefen` (le haken posé d'un coup
sur le mois) — et ce qui a bougé n'est ni la porte ni sa couverture, c'est
l'**acteur** :

| | avant | après |
|---|---|---|
| `passage`, `ohne-r2`, `monat-zu`, `buero-pruefen` | `lohn` | **`gf`** |
| `veraltet` | `gf` | **`lohn`** |

Commit lu, un seul : **`7183713db`** « fix(qcm B6) : les FAKTEN pruefen et
monatPruefen passent aux quatre yeux ». C'est l'**Inhaber-Entscheid QCM B6**, le
principe des quatre yeux : *la GF valide en SECONDE personne ce que la Lohn a
saisi*. Le RÜCKWEG garde la Lohn, parce qu'il appelle une autre porte
(`bueroRepository.pruefungAufheben`), hors de ce lot.

**Pourquoi aucun des douze n'est un sceau mort au sens de ce dossier.** Le §1
décrit des preuves qui *« scellent une cellule sur une mesure qui n'a plus
d'objet »*. Ici la mesure a toujours un objet : **les douze gestes de
remplacement sont au Drehbuch**, vivants, sous l'autre acteur — mesuré, pas
supposé. Et **aucun** d'eux ne portait encore de ligne de preuve : les douze
anciennes lignes étaient des **restes**, pas des sceaux verts sur du vide.

**Donc : rejoué, pas déclaré.** C'est ce que le banc exige dans son propre
message (*« il faut rejouer la cellule, pas la laisser verte »*), et c'est ce qui
a été fait — par le joueur du banc, jamais à la main : `tagSpielen`, la **chaîne
du jour jusqu'à chaque cellule** (986 gestes des 1 024 du 26.11, 336 des 495 du
03.12), le monde pris à `SCHNAPPSCHUSS-BANC-2026-11-25` et
`SCHNAPPSCHUSS-BANC-2026-12-02`, `schreiben: false` pour que le joueur n'écrive
pas dans l'arbre qu'il mesure. Les douze lignes mesurées sont **ajoutées à la fin**
de `BEWEIS-BANC-2026-11-26.jsonl` et `BEWEIS-BANC-2026-12-03.jsonl`.

**Le résultat, et c'est lui qui tranche : le verdict des douze est INCHANGÉ, un
pour un.**

| cellule rejouée (nouvel acteur) | verdict | avant, sur l'ancien acteur |
|---|---|---|
| `gf\|buero-pruefen\|M01, M03, M05, M10` (26.11) | **MONDE** ×4 | MONDE ×4 |
| `gf\|passage\|monatPruefen` (26.11) | **FAIL** | FAIL |
| `gf\|passage\|pruefen` (26.11) | **NICHT_SPIELBAR** | NICHT_SPIELBAR |
| `lohn\|veraltet\|monatPruefen` (26.11) | **FAIL** | FAIL |
| `lohn\|veraltet\|pruefen` (26.11) | **NICHT_SPIELBAR** | NICHT_SPIELBAR |
| `gf\|ohne-r2\|monatPruefen` (26.11) | **FAIL** | FAIL |
| `gf\|ohne-r2\|pruefen` (26.11) | **NICHT_SPIELBAR** | NICHT_SPIELBAR |
| `gf\|monat-zu\|monatPruefen` (03.12) | **PASS**, CLOSED MONTH vert | PASS, CLOSED MONTH vert |
| `gf\|monat-zu\|pruefen` (03.12) | **FEHLER**, `motif` identique | FEHLER, même `motif` |

**Le changement d'acteur déplace l'identité de la preuve, pas le jugement de la
porte.** Les quatre yeux n'ouvrent ni ne ferment rien ici : ils changent la main
qui coche. C'est la raison pour laquelle le rejeu était la bonne opération et le
report au registre aurait été la mauvaise — un report aurait dit « cette cellule
peut rester verte sans mesure », alors qu'il y avait une mesure à prendre.

**Ce qui reste nommé, et pourquoi.** Les douze **anciennes** lignes restent
inertes dans leur fichier et sont donc **déclarées** dans `CONNUS`, chacune avec
son motif et le rejeu qui la couvre. Ce n'est pas un aveu de dette : c'est la
règle R1 — *une ligne de preuve ne s'efface pas à la main*. Le jour où le 26.11
et le 03.12 seront rejoués en entier à la pose, elles partiront avec le fichier.

**Mesuré autour, pour que personne n'ait à me croire.**

* `src/diagnose/gate-sweep.json` est **octet pour octet identique** avant et après
  l'ajout des douze preuves. L'ajout ne touche donc **pas** le compte des cellules
  FAIL, et **n'entre pas en collision avec FEHLER 53** (`gs0 ⑥`, 50 contre 49) ni
  avec le delta de K3-FEHLER-53.
* `node scripts/v10/lauf4/kontrollen.mjs --pruefen` : **EXIT=0**, aucun fichier à
  régénérer — l'ajout de preuves ne déplace aucun registre engendré.
* `lauf4/sceaux-morts-aucun-de-plus` : **EXIT=1 (1/4)** sur `deea68a79` →
  **EXIT=0 (4/4)** après. La clause ③ (la dette baisse, elle ne rougit jamais)
  tient : `morts.length <= CONNUS.size`.

**Un seul vrai sceau mort dans ce lot : aucun.** S'il y en avait eu un — une
cellule dont le geste a quitté le Drehbuch *sans remplaçant* —, il serait nommé
ici seul, avec son motif et son commit. Il n'y en a pas, et c'est une mesure, pas
une impression.

## 7. 31.10.2026, K1E-11 / B-03 : vingt-six de plus, rejoués, verdict inchangé

> Écrit par **K1-BAU-E**, branche `fix/b6-drehbuch-fuenf-tage` (Bauliste B-03,
> `docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md` sur `origin/docs/inhaber-entscheide`).

Même cause que le §6, sur les cinq jours que le §6 laissait en dette
(`OFFEN_ANDERE_LOSE` de `qcm-b6-drehbuch-vier-augen.test.js`) : les 26 gestes
`buero-pruefen` où la Lohn validait le Bürotag qu'elle avait saisi passent à la
GF (27.11 ×11, 03.12 ×12, 04.12, 07.12, 08.12 ×1). L'id porte l'acteur, donc 26
preuves perdent leur geste.

**Rejoué, pas déclaré.** `tagSpielen`, la chaîne du jour jusqu'à la dernière
cellule (224/561 le 27.11, 141/495 le 03.12, 91/561 le 04.12, 76/238 le 07.12,
94/222 le 08.12), monde pris au `SCHNAPPSCHUSS-BANC` de la veille,
`schreiben: false`. Les 26 lignes sont ajoutées à la fin des cinq
`BEWEIS-BANC-<jour>.jsonl`.

**Verdict : 26/26 inchangés** — MONDE ×11 (27.11), PASS ×15 (03.12, 04.12,
07.12, 08.12), même motif, mêmes contrôles. Les 26 anciennes lignes restent
inertes et sont déclarées dans `CONNUS` avec `[rejeu: …]` (R1).

`src/diagnose/gate-sweep.json` (régénéré par son banc, `ERZEUGEN=1`) ne bouge que
dans les pointeurs de preuve de `bueroRepository.pruefen` (geste, ligne, compte
`n`) et les compteurs de lignes lues ; aucun `stand` ne change.
