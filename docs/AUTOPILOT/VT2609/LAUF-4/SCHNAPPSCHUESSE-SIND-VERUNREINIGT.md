# ⚠ CES INSTANTANÉS PORTENT LA MARQUE DE L'INSTRUMENT QUI LES A FAITS

**Un lot qui repart d'un `SCHNAPPSCHUSS-BANC-<jour>.json` de ce dossier hérite
d'une saleté que le banc K2 y a écrite, et non d'un défaut de l'app.**

Ce fichier est posé À CÔTÉ des instantanés et non dedans : un avertissement
écrit DANS un instantané deviendrait lui-même une donnée qu'on relirait comme
venant du monde — c'est exactement la faute qu'il décrit.

Les instantanés sont livrés tels quels. **On ne nettoie pas une pièce à
conviction** : ils sont la preuve du défaut en même temps qu'ils en portent la
trace.

Rejeu du 15.10.2026, 28 jours (2026-11-26 → 2027-01-07), instrument `313222203`.

## Ce qui est écrit, et où

### ① Les clefs de MESURE du banc, passées comme arguments d'app

`basis` et `_zweitesOnglet` sont des clefs que le banc ajoute au geste pour se
mesurer lui-même (`kontrollen.mjs:784` pose la seconde ; `_outils/fakten-manque.mjs:73`
les déclare toutes deux techniques depuis longtemps). L'appelant du banc ne les
retire pas avant de bâtir les arguments, donc une porte qui ÉTALE son paramètre
(`{ ...X }`) les enregistre.

```
état      nombre d'enregistrements atteints, au 2026-12-09 : 57
croît     2026-12-01 : basis ×28   2026-12-04 : ×63   2026-12-09 : ×69
exemple   .state:material.audit[0]
          { kategorie:"werkzeug", wer:"Bettina Rau",
            basis:{ art:"rest", tabelle:"app_state", methode:"PATCH", … } }
```

### ② La chaîne `"[object Object]"`, jusque dans le journal permanent

`clean()` (`src/lib/format.js:20`) est `String(x ?? "").trim()`. Sur une
enveloppe il rend `"[object Object]"`, **qui est vrai** : la garde d'entrée ne
part donc jamais, le geste passe, et la valeur est enregistrée.

```
champs    kunde ×182   ·   grund ×86        (DEUX champs, et deux seulement)
croît     2026-11-26 : ×2    2026-12-04 : ×26    2026-12-14 : ×29
portes    projekteRepository.katalogSetzen(kunde, code, preis, akteur)  -> ref.kunde
          notationRepository.regelnZuruecksetzen(grund)                 -> ref.grund
atteint   state:eventlog, state:eventlog_tag_*, state:eventlog_archiv_tag_*,
          backup:admin_reset:latest, backup:vor_monat_oeffnen:latest
```

**Le journal d'événements de la maison a été ARCHIVÉ puis SAUVEGARDÉ avec cette
chaîne dedans.** Le catalogue de prix porte une entrée sous la clef
`"[object Object]"`.

Que les champs touchés soient **exactement deux** est ce qui établit que la cause
n'est pas `clean()` lui-même mais deux appels mal formés : si c'était `clean()`,
la liste serait longue.

## Ce que cela n'est pas

**Ce n'est pas un défaut de l'app.** L'écran ne passe jamais d'enveloppe à ces
portes ; c'est le repli de l'appelant du banc qui l'a fait. Aucune entrée de file
n'est ouverte contre ces portes (décision de la coordination, 15.10.2026).

**Cela n'a changé aucun verdict du rejeu.** Aucun PASS, aucun FAIL ne repose sur
ces valeurs ; `abweichung` compare des clefs d'état de premier rang et la
pollution passe sous le seuil où le banc regarde. Les quatre motifs qui les
citent sont des abstentions `NICHT_SPIELBAR` sur `planungRepository.writeIndex`.
**Les 28 jours restent valides tels que mesurés.**

## Si vous repartez d'un de ces instantanés

Retirez `basis` et `_zweitesOnglet` de tout enregistrement, et traitez
`"[object Object]"` dans `kunde` et `grund` comme une valeur absente. Ou
attendez le rejeu suivant : le correctif de l'appelant est le premier des
quatre de la file K2.
