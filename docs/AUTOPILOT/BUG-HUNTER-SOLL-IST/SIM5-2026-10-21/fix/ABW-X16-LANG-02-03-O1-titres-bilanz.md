# ABW-X16-LANG-02/05/08/11/14 et -03/06/09/12/15, part O1 — les titres de la bilanz et du mois

**Ligne** O1 la coque · **branche** `sim5/korrektur-o1` · **22.10.2026 au matin**
**Verdict : CORRIGÉ — et deux verdicts « pas un écart » rendus avec leur preuve.**

Routé vers O1 par O6 (`ROUTAGE.jsonl`), qui n'avait pas lu les composants et le
disait.

## 1. L'écart, et ce que la mesure a vu

Mesure de S5 le 21.10, `ist/formes-X16.json`, `BROWSER_STAGING`, 1440 px et
375 px, six langues, sous `p-rolle-unterkunft` et `p-rolle-fahrgemeinschaft`.

Restés allemands sur mes écrans : « STUNDEN PRO FUNKTION », « MITARBEITER DER
WOCHE (ABGERECHNET ALS) », « ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS) »,
« DOPPELSCHICHTEN (GEMELDET ALS) » (bilanz) ; « FUNKTIONEN » et « STATUS »
(monat) ; et, dans la famille des phrases à nombre,
« MITARBEITER (#) — STUNDEN & VERDIENST » (monat) et le sous-titre
« Name = Spalte "Abgerechnet als" — … Doppelschicht-Tabelle (#) … » (bilanz).

> **⚠ ET LA LISTE DE LA MESURE EST UN MINORANT — elle le dit elle-même.**
> L'écart turc porte `"nb_total": 22` et ne montre que **quinze** exemples. Les
> titres de la même section, du même écran, écrits de la même façon, ont donc
> été traités **comme la famille qu'ils sont**, et non un par un au gré de ce
> que la troncature a laissé voir. Corriger quatre titres sur huit aurait rendu
> un écran à moitié allemand et un rapport entièrement vert. C'est la règle
> « un compte de rouges est un minorant ».

## 2. La cause — et elle n'est PAS dans le code de l'écran

`Sec` (`src/legacy/App.jsx`) passait **déjà** son titre et son sous-titre au
traducteur. Ce qui manquait, ce sont les **entrées du dictionnaire en turc, en
polonais et en roumain** ; le français et l'anglais les avaient. Une clef absente
se rend telle quelle : l'écran parlait allemand **sans que rien n'ait l'air
cassé**, et c'est pourquoi ça a duré.

Une seule chose manquait côté code, et seulement pour les deux phrases à
nombre : `Sec` appelait `tt`, qui cherche la clef **entière**. Or
« MITARBEITER (5) … » et « MITARBEITER (12) … » sont la même phrase ; le gabarit
nu n'était jamais cherché.

## 3. Le correctif

**① `Sec` passe par `ttSatz`**, pour le titre comme pour le sous-titre. `ttSatz`
masque les nombres, cherche le gabarit nu, traduit, puis remet les nombres — et
**sans gabarit il retombe exactement sur `tt`** : rien de ce qui marchait ne
change. Trois lignes réécrites, aucune ajoutée (`3  3` au numstat) ; l'import de
`ttSatz` est posé sur la ligne d'import de `tt`.

**② Les entrées du dictionnaire**, dans `src/i18n.js`, à l'intérieur de
`nachtraege()` — donc rejouées après la fusion du tableau auto, comme leurs
voisines :

- **tr, pl, ro** : les huit titres de la bilanz, les deux KPI relevés
  (« Baustellen-Tage », « Doppel (Gemeldet) »), et les trois titres du mois
  (« FUNKTIONEN », « TOP BAUSTELLEN », « STATUS »).
- **les cinq langues** : les deux gabarits à marque,
  `MITARBEITER ({0}) — STUNDEN & VERDIENST` et le sous-titre de la bilanz.

**Le nombre n'entre jamais dans la clef.** Une clef par valeur ferait des phrases
jumelles qui divergeraient au premier mot changé.

Aucun littéral `tt("…")` neuf n'a été écrit dans un `.jsx` : `i18n.coverage` ne
demande donc rien à `i18n.auto.js`, dont les lignes sont citées par le LAUF 4.

## 4. Deux verdicts « PAS UN ÉCART », avec leur preuve

### ① « BÜP », « HELFER », « # HELFER », « # BÜP » sont des CODES, pas des libellés

`FUNKTIONEN` (`src/lib/funktionen.js`) vaut « 100 SI », « 150 SA »,
**« 200 HELFER »**, **« 325 BÜP »** : un code et son sigle, l'identité d'une
fonction dans toute la maison.

**Et voici comment le relevé les a déguisés.** Pour reconnaître les gabarits, la
mesure masque chaque nombre par « # ». Le code `200` est un nombre : « 200
HELFER » est donc devenu **« # HELFER »**, et un code de fonction s'est retrouvé
classé parmi les *phrases qui portent un nombre*. Sur l'écran plan, c'est le
sigle seul — « HELFER », « BÜP » — qui est apparu comme un *littéral absent du
dictionnaire*.

Les traduire **casserait l'empreinte des fonctions**, et cette maison l'a déjà
payé : clause 553, le 21.10, un sigle renommé faisait relire « geändert » à des
confirmations intactes. Les codes restent. La clause ⑨ du banc le garde dans les
cinq langues.

### ② « TEAM » en anglais, « Showroom » en français et en anglais, « STATUS » en anglais

Le dictionnaire n'a pas d'entrée, et il n'en a pas besoin : **le mot allemand EST
le mot de la langue.** Une entrée identique n'ajouterait rien à l'écran — elle
ferait seulement taire un classement.

Ce qui compte, et que la clause ⑩ garde, c'est que les langues qui ont besoin
d'un **autre** mot l'aient : `fr` dit « ÉQUIPE », `tr` dit « Vitrin », `ro` dit
« STARE ». Celles-là manquaient pour « STATUS » et sont posées.

## 5. Rouge, vert, voisins, Gate Sweep

**Rouge** — `src/__tests__/sim5-x16-die-titel-der-bilanz-sprechen-sechs-sprachen.test.js` :

```
Tests  7 failed | 3 passed (10)
× ① les huit titres de la bilanz
× ② les deux KPI de la première section
× ③ les trois titres de l'écran du mois
× ④ `Sec` passe son titre ET son sous-titre par `ttSatz`
× ⑤ les cinq langues rendent le titre du mois, la marque intacte
× ⑦ le sous-titre de la bilanz, dans les cinq langues
× ⑩ « TEAM », « Showroom », « STATUS »  →  ttFor("ro","STATUS") rendait "STATUS"
```

Sept rouges pour la bonne raison, et **trois verts dès le rouge** : la clause ⑨
(les codes ne se traduisent pas) et la ⑧ (aucun chiffre figé) disaient déjà vrai.
Sortie : `evidence/ABW-X16-LANG-02-03-O1/fix/rouge.txt`.

**Vert**, avec le garde des six langues et six bancs voisins qui lisent `Sec`,
l'en-tête de section ou le rapport de semaine :

```
Test Files  8 passed (8)      Tests  113 passed (113)
```

Aucun ancien vert perdu. Sortie : `evidence/ABW-X16-LANG-02-03-O1/fix/vert.txt`.

**Gate Sweep** : inchangé, aucune porte de repository n'est touchée.

## 6. Ce qui reste, et à qui

La relecture à l'écran appartient à S5 : rejouer la recette d'`ist/formes-X16.json`
sur `bilanz` et `monat` en turc, polonais et roumain, aux deux largeurs. Un
correcteur n'a aucun compte staging (CONSIGNES §0).

Deux blancs nommés :

- **Les traductions turque, polonaise et roumaine sont posées sans locuteur.**
  Le doute est écrit dans `i18n.js` ; une relecture par locuteur est un blanc,
  pas un bloqueur.
- **Les sept exemples que la troncature de la mesure n'a pas montrés** (22
  annoncés, 15 listés pour le turc) n'ont pas tous été identifiés. Ceux qui
  tombent sur `bilanz` et `monat` sont couverts par la famille ci-dessus ; ceux
  qui tomberaient sur un écran d'une autre ligne restent à relever par S5 ou par
  la ligne de ce module. **Mon correctif ne prouve pas qu'il n'en reste plus.**
