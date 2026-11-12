# RAPPORT E2 — Lohn, une seule vérité salariale (update 10, Wortlaut 219)

Mission E2 de la phase E, 30.09.2026.
Branche `worktree-wf_e0befa73-c6d-2`, partie de `origin/v2-socle` (50888d3c) plus la fusion de Z3 (bbe8294b, les lecteurs d'heures passent par le Zeitbefund).

Clauses citées : Wortlaut 219 (le concept de professionnalisation), 228 (le rendu premium), 232 (les onze contrôles du Gate Sweep), 249 (aucune saisie ne refuse lettre par lettre), 226 et 158 (la trace), 230 (un seul arrondi), 321 (le nom comme clé), n°60 (les menus sacrés), BEFUND LNS-005 (le VMA).

---

## 1. Ce qui manquait, mesuré avant d'écrire

La cartographie complète, avec les numéros de ligne, est dans `docs/AUTOPILOT/PHASE-E/ECART-updates-9-13.md`, section « Lohn ». En bref, trois faits.

**Le moteur par Einsatz est déjà unique.** `lohnVoll` (`src/lib/lohn.js:603`) est la seule porte qui transforme une Schicht en euros. Rien à faire de ce côté.

**L'agrégateur du mois existe en deux exemplaires.** `berechneLohnMonat` (`src/modules/lohn/logic.js:255`) d'un côté, et de l'autre le `useMemo` nommé `rows` de `LohnMonatView` (`src/legacy/App.jsx:11679` à `11741`), qui rappelle `lohnVoll` par Einsatz, refait sa carte, refait ses Zuschläge par Lohnart, refait son arrondi, puis alimente ses propres `csv` (l.11788) et `datev` (l.11816). Sept faits que le second ne tient pas, dont deux sont de l'argent : la ligne VMA du mois (régime « auszahlung », Lohnart 1005, quatorze euros par jour et par homme) et l'arrondi de Brutto réglé aux Konditionen.

**Le taux horaire n'avait pas de date d'effet.** Les règles de Zuschlag en ont une depuis le 05.09, le régime VMA aussi. Le taux, non : `sd.loehne[maId]` porte trois nombres nus. L'onglet Konditionen les écrit par `setStammdaten` sans porte (`LohnBereich.jsx:1593`), donc un Grundlohn porté de 15,00 à 16,50 euros le 3 octobre change aussi septembre, pour tout lecteur qui rejoue le mois : second tirage DATEV, Stundenzettel réimprimé, photographie du Monatsabschluss.

---

## 2. Ce qui est posé

### `src/modules/lohn/konditionen.js` (pur, 320 lignes)

La couche datée du barème. Une Kondition est une version datée d'un des trois nombres que `rateFor` consulte : `grundlohn` (`sd.loehne[maId].std`), `fest` (le taux explicite d'une fonction) et `zusatz` (le Funktionszusatz individuel par code).

La promesse centrale : `loehneAm(sd, konditionen, datum)` rend `sd.loehne` lui-même, la même référence, tant qu'aucune version n'existe. Le banc le prouve par identité, pas par égalité. Une maison sans Konditionen datées paie exactement ce qu'elle payait hier.

Le calcul reste où il est. `rateFor`, `zusatzFuer` et `satzHerkunft` demeurent l'unique autorité du taux : on ne leur donne que le barème du bon jour.

### Les deux portes, dans `src/modules/lohn/repository.js`

`konditionenSetzen({ kondition, akteur, drole })` et `konditionenZuruecknehmen({ id, grund, akteur, drole })`, plus la lecture nue `konditionen()`.

Onze contrôles verts chacune, vérifiés porte par porte :

```
lohnRepository.konditionenSetzen
  GOOD ACTOR / WRONG ACTOR / LIVE RIGHT REMOVED  gruen  wache: torWache("lohn", {...})
  CLOSED MONTH                                   gruen  abschlussRepository.istGeschlossen
  MISSING REASON                                 ohne   la porte ne défait rien
  STALE VERSION/CAS                              gruen  sSet(LOHN_KONDITIONEN_KEY, ...)
  DOUBLE CLICK                                   gruen  la même version au même jour ne se pose pas deux fois
  IDEMPOTENCE                                    gruen  id de cloche déterministe
  AUDIT                                          gruen  logEreignis lohn_kondition_gesetzt
  NOTIFICATION                                   gruen  chefin et Lohnbuchhaltung
  RÜCKWEG                                        ohne   la porte jumelle existe

lohnRepository.konditionenZuruecknehmen
  ... les mêmes, plus MISSING REASON gruen (Grund ist Pflicht)
  RÜCKWEG                                        ohne   « Dieses Tor IST ein Rückweg »
```

Balayage complet : **502 portes, 0 rouge.**

### `src/modules/lohn/einheit.js` (pur, 200 lignes)

Pas un troisième agrégateur : un adaptateur. `lohnMonatEinheitlich(args)` appelle `berechneLohnMonat` et rend `{ res, karte, tot }`. La carte est indexée par `namensSchluessel` et porte les deux graphies de chaque champ, `net` et `netMin`, `zu` et `zuschlagSum`, `nom` et `name`, `noRate` et `ohneSatz`. Sur chaque ligne d'Einsatz, `L.zu` et `L.zuschlaege` désignent le même objet, comme `einsatzAnzeigeTotal` le fait déjà depuis le n°230.

`LOHN_EINGAENGE` tient les quatre entrées et leurs responsabilités exclusives ; `doppelteZustaendigkeiten` rend les doublons, et le banc exige la liste vide.

`lohnDivergenz(messungen)` nomme un écart au lieu de le masquer par une somme recalculée. `wert: null` veut dire « nicht gemessen », ce qui n'est pas zéro, et les quatre états sont `einig`, `abweichung`, `unvollstaendig`, `nicht gemessen`.

### `src/modules/lohn/components/KonditionenGueltigAb.jsx`

L'écran « Konditionen mit Gültig-ab ». Une entrée neuve, rien de retiré : l'onglet Konditionen existant garde ses champs, ses règles de Zuschlag, ses Pausen et son régime VMA.

Il montre un sélecteur de jour (« Stand am »), le brouillon d'une version, la preuve à l'écran de ce que ce jour-là paie (« Am 15.09.2026 gilt : 15,00 € aus den Stammdaten »), la liste des séries, et pour chacune son histoire avec la plage de validité et l'état de chaque version.

### Le bloc de styles, les langues, le code d'action

`src/styles.js`, bloc nommé `== ANKER-E2-KONDITIONEN ==` à `---- fin ANKER-E2-KONDITIONEN ----`, préfixe `.kge-`.
`src/i18n.auto.js` : cinquante chaînes en cinq langues avec leurs signes.
`src/modules/verlauf/aktionen.js` : `lohn_kondition_gesetzt` et `lohn_kondition_zurueckgenommen` (K-1676).
`src/modules/lohn/index.js` : la surface publique du module.

---

## 3. Le trou trouvé en écrivant le banc

`gueltigAbVon` (`src/lib/lohn.js:160`) ne juge que la forme d'une date. « 2026-13-45 » la passe, et ce n'est pas un jour. Pour une règle de Zuschlag c'était sans conséquence visible ; pour un taux, cela ouvrait deux portes.

D'abord la serrure du mois : elle aurait comparé « 2026-13 » à un Monatsabschluss qui n'existera jamais, donc elle n'aurait rien refusé. Ensuite le rangement : la version se serait placée dans l'ordre lexical à un endroit que personne ne peut atteindre.

La question est posée par `istEchterTag`, dans `konditionen.js`, à la porte qui en a besoin. `gueltigAbVon` n'est pas touché : c'est un garde existant, partagé avec les Zuschläge et le VMA, et le durcir sous d'autres portes n'appartient pas à cette mission. **À rendre à la maison** : la même question devrait être posée aux règles de Zuschlag et au régime VMA.

---

## 4. Les bancs

| Fichier | Étage | Cas |
|---|---|---|
| `src/modules/lohn/__tests__/e2-konditionen-mit-gueltig-ab.test.js` | UNIT ① à ⑤ et KETTE ⑥ à ⑨ | 37 |
| `src/modules/lohn/__tests__/e2-ein-aggregator-vier-eingaenge.test.js` | UNIT ① à ⑥ | 21 |
| `src/modules/lohn/__tests__/e2-kette-eine-schicht-ein-mensch.test.js` | KETTE, les cinq surfaces | 12 |
| `src/modules/lohn/__tests__/e2-konditionen-schirm-charte.test.js` | l'écran, charte 4B et cinq langues | 26 |

Le banc de chaîne prend la phrase du concept au mot : un homme, une Schicht de huit heures nettes, un mois, et cinq surfaces interrogées l'une après l'autre. Lohn (`berechneLohnMonat`), Lohn-Monat (`lohnMonatEinheitlich`), Nachweis (`nachweisMonat`), AZK (`nachweisMonat().azk`) et export (`csvMonat`, `datevZeilen`). Les cinq disent huit heures et cent vingt euros, et `lohnDivergenz` posée entre elles rend « einig », écart zéro, aucune surface muette.

Avec une Kondition datée au 1er octobre, septembre reste à 120,00 euros sur les cinq surfaces et octobre paie 132,00 euros sur les cinq, dans le même tirage.

Là où les surfaces ne peuvent pas dire le même nombre, le banc le nomme au lieu de le contourner : le VMA versé fait « Lohnkosten-Gesamt » du Stundenzettel à 134,00 euros pendant que le brut imposable reste à 120,00 euros, et `lohnDivergenz` rend « abweichung » avec un écart qui vaut exactement le VMA.

**Ce qu'aucun de ces bancs ne prouve** : le rendu en pixels à 375 px sur un vrai téléphone, le contraste réellement peint, et le nombre de clics d'un Lohn-Manager. Un banc n'est pas un navigateur.

---

## 5. Ce que l'intégrateur doit changer dans `src/legacy/App.jsx`

Réservé aux intégrateurs, donc nommé ligne par ligne. Les numéros sont ceux de 50888d3c plus la fusion de Z3.

### 5.1 `LohnMonatView` lit l'agrégateur unique

**Ligne 11679 à 11741** (le `useMemo` nommé `rows`) : remplacer tout le bloc par un seul appel.

```js
const einheit = useMemo(() => lohnMonatEinheitlich({
  einsaetze: list, sd, konfig: kfg, ist,
  monat: mk, statusMap: null,
  kategorienJeMa: katsJeMa,
}), [list, sd, ist, kfg, mk, katsJeMa]);
const rows = einheit.karte;
```

`katsJeMa` est la `Map` nom vers catégories que la boucle actuelle des lignes 11712 à 11722 construit par `kategorienAusDaten` : la sortir en `useMemo` à part, comme le module le fait dans `LohnBereich.jsx:190`, et la passer telle quelle. `kfg` est la Konfig du Lohn : la vue ne l'a pas aujourd'hui, elle doit la recevoir par `useLohnKonfig()` ou par sa prop.

**Ligne 11742** (le `tot`) : remplacer par `const tot = einheit.tot;`.

Ce que la vue gagne sans un mot de plus : la ligne VMA (`rows[cle].vma`, `vmaTage`, `vmaLohnart`), l'arrondi de Brutto réglé (`bruttoGerundet`), l'identifiant d'un homme parti (`maId`), et quatre faits de plus (`ausfallMin`, `istCount`, `einsatzStd`, `katTage`).

Ce que la vue ne perd pas : la carte est indexée par la même clé, chaque ligne porte les mêmes noms de champs (`nom`, `count`, `net`, `grund`, `zu`, `brutto`, `noRate`, `rows`, `zuschlaege`, `katStunden`, `katBetrag`, `katJe`), et chaque `r.L` répond à `L.zu`, `L.net`, `L.rate`, `L.grund`, `L.ist`, `L.von`, `L.bis` comme avant.

### 5.2 Les deux exports de la même vue

**Ligne 11788** (`const csv=async()=>{`) : le corps peut appeler `csvMonat(einheit.res, sd, abschluss)` au lieu de composer ses lignes. Le nom de fichier et la garde `darfExport` ne bougent pas.

**Ligne 11816** (`const datev=async()=>{`) : de même avec `datevZeilen(einheit.res, sd)` puis `csvDatev(einheit.res, sd, abschluss)`.

Effet mesurable : la ligne de Lohnart du VMA entre dans le fichier remis au Steuerberater, et l'arrondi devient celui de l'agrégateur.

Un préalable honnête : ces deux fonctions portent aussi le `vermerk` de clôture (n°231) et la Steuerklasse (JOSAN-P1-018). `csvMonat` et `csvDatev` les portent déjà tous les deux. À vérifier colonne par colonne avant de basculer, avec le banc `n231-die-exporttuer-liest-den-abschluss`.

### 5.3 L'écran neuf, monté sous « Stundenlöhne »

**Ligne 3901** : `{view==="loehne"&&<LohnSaetzeView {...props} satzZiel={satzZiel}/>}`.
Ajouter l'écran sous la vue existante, sans rien retirer :

```jsx
{view==="loehne"&&<>
  <LohnSaetzeView {...props} satzZiel={satzZiel}/>
  <KonditionenGueltigAb sd={data.stammdaten} drole={drole} toast={toast}/>
</>}
```

`KonditionenGueltigAb` s'importe en chargement paresseux, comme `LohnBereich` ligne 361 :
`const KonditionenGueltigAb=faul(()=>import("../modules/lohn/components/KonditionenGueltigAb.jsx"));`

L'écran ne touche pas `sd.loehne` : il pose des versions par la porte, et la porte invalide sa propre clé de cache. Rien à recâbler côté `setStammdaten`.

### 5.4 Ce que la maison doit trancher, pas moi

La suite logique est que le barème soit LU À LA DATE partout où un mois se recalcule : `lohnVoll` recevrait `sdAm(sd, konditionen, e.date)` plutôt que `sd`. Cela touche la paie, le Nachweis, la Statistik et le bandeau du plan, et cela change le montant de tout mois recalculé après un changement de taux, ce qui est exactement le but, et exactement ce qu'on ne fait pas sans que le propriétaire l'ait demandé dans sa fenêtre. Voir « offen ».

---

## 6. Les ancres et la recette (registre F7)

Écran : `KonditionenGueltigAb`, préfixe d'ancre `kondition.`.

| Ancre | Zone |
|---|---|
| `kondition.schirm` | la section entière |
| `kondition.kopf` | l'en-tête collant |
| `kondition.stichtag` | le sélecteur « Stand am » |
| `kondition.unbekannt` | rien n'a été lu |
| `kondition.leer` | lu, aucune version datée |
| `kondition.verworfen` | des entrées illisibles ont été comptées |
| `kondition.neu` | la carte du brouillon |
| `kondition.mitarbeiter` | le choix de l'homme |
| `kondition.art` | le choix de l'art |
| `kondition.funktion` | le code de fonction |
| `kondition.betrag` | le montant par heure |
| `kondition.gueltig-ab` | la date d'effet |
| `kondition.notiz` | la note |
| `kondition.probe` | ce que le jour choisi paie |
| `kondition.aktionen` | la barre d'actions |
| `kondition.speichern` | le bouton d'enregistrement |
| `kondition.serien` | la liste des séries |
| `kondition.serie` | une série |
| `kondition.serie-auf` | l'ouverture de son histoire |
| `kondition.verlauf` | l'histoire |
| `kondition.version` | une version |
| `kondition.stand` | la pastille d'état |
| `kondition.zuruecknehmen` | le bouton de reprise |
| `kondition.ruecknahme` | le panneau de reprise |
| `kondition.grund` | le motif obligatoire |
| `kondition.abbrechen` | annuler la reprise |
| `kondition.ruecknahme-los` | confirmer la reprise |

Recette, sept actes.

1. Ouvrir « Stundenlöhne » sous le profil Lohnbuchhaltung. `kondition.schirm` est là. Sans version, `kondition.leer` dit « Keine datierte Kondition. Es gilt der Satz aus den Stammdaten. »
2. Choisir un homme à `kondition.mitarbeiter`. `kondition.probe` annonce le taux du jour et sa provenance, « aus den Stammdaten ».
3. Saisir un montant à `kondition.betrag` lettre par lettre. Aucun refus ne part avant la sortie du champ (clause 249) ; `kondition.speichern` porte en `title` le motif tant qu'il refuse, « Gültig ab ist Pflicht ».
4. Poser une date d'effet au premier du mois prochain, enregistrer. La série apparaît sous `kondition.serie` avec le compteur à 1. Le Verlauf porte une ligne `lohn_kondition_gesetzt` et deux cloches sont parties.
5. Ramener `kondition.stichtag` au mois en cours : `kondition.probe` rend l'ancien taux. L'avancer au mois prochain : il rend le neuf. La pastille de la version passe de `künftig` à `gilt`.
6. Poser une date d'effet dans un mois clos : la porte refuse en nommant le mois, et rien n'entre.
7. Reprendre la version par `kondition.zuruecknehmen`. Sans motif, `kondition.ruecknahme-los` est désactivé et porte « Grund ist Pflicht ». Avec motif, la version reste dans la liste, marquée, et le taux revient à celui des Stammdaten.

Recette sous 430 px : les six champs passent en une colonne, l'en-tête colle, les actions prennent toute la largeur, la ligne d'une version se replie, aucun défilement horizontal.

---

## 7. API livrée

### `src/modules/lohn/konditionen.js`

| Fonction | Rend |
|---|---|
| `KONDITION_ARTEN` | `["grundlohn", "fest", "zusatz"]` |
| `KONDITION_ART_LABEL` | le libellé allemand de chaque art |
| `konditionSchluessel(k)` | `"maId|art|schluessel"`, ou `""` |
| `konditionFehler(k)` | la phrase du refus, ou `""` |
| `normKondition(k)` | la version normalisée, ou `null` |
| `konditionenBefund(liste)` | `{ stand, liste, n, verworfen }`, `stand` parmi `unbekannt`, `leer`, `gemessen` |
| `konditionenNorm(liste)` | les versions vivantes |
| `konditionTag(datum)` | le jour auquel une lecture juge |
| `konditionAm(liste, schluessel, datum)` | la version en vigueur, ou `null` |
| `konditionHistorie(liste, schluessel, datum)` | les versions avec `bis` et `stand` |
| `konditionSerien(liste)` | les séries connues, triées |
| `konditionMonat(gueltigAb)` | `"YYYY-MM"` ou `""` |
| `istEchterTag(iso)` | ce jour existe-t-il |
| `tagDavor(iso)` | la veille, en heure locale |
| `loehneAm(sd, konditionen, datum)` | le barème du jour, ou `sd.loehne` lui-même |
| `sdAm(sd, konditionen, datum)` | les Stammdaten du jour, ou `sd` lui-même |
| `satzAm(sd, konditionen, maId, fn, datum)` | `{ satz, art, quelle, version, gueltigAb, ... }` |
| `konditionText(k)` | une ligne lisible |

### `src/modules/lohn/einheit.js`

| Fonction | Rend |
|---|---|
| `LOHN_EINGAENGE` | les quatre entrées et leurs responsabilités exclusives |
| `doppelteZustaendigkeiten(eingaenge?)` | les responsabilités partagées |
| `lohnMonatKarte(res)` | la carte du mois, indexée par `namensSchluessel` |
| `lohnMonatSumme(res)` | le total, lu sur `res.summe` |
| `lohnMonatEinheitlich(args)` | `{ res, karte, tot }` |
| `lohnDivergenz(messungen)` | `{ stand, spanne, werte, fehlend }` |

### `src/modules/lohn/repository.js`

| Porte | Signature |
|---|---|
| `lohnRepository.konditionen()` | lecture nue, rend toujours un tableau |
| `lohnRepository.konditionenSetzen({ kondition, akteur, drole })` | la version posée |
| `lohnRepository.konditionenZuruecknehmen({ id, grund, akteur, drole })` | la version reprise |
| `LOHN_KONDITIONEN_KEY` | `"state:lohnkonditionen"` |
| `LOHN_KONDITIONEN_QK` | `["lohn", "konditionen"]` |
| `konditionRechtText()` | la phrase du refus de droit |
| `konditionZeile(k)` | une version, en une ligne lisible |

### Composant

`<KonditionenGueltigAb sd drole toast heute />`. `sd` sont les Stammdaten, `drole` le profil de la session, `toast` la fonction d'avis, `heute` le jour de départ du sélecteur, facultatif.

---

## 8. Ce qui reste ouvert

1. **Le barème lu à la date, partout.** `sdAm` existe et les bancs le prouvent, mais aucun consommateur de production ne l'appelle encore. Le faire appeler par `lohnVoll`, `nachweisMonat`, la Statistik et le bandeau du plan change le montant de tout mois recalculé après un changement de taux. C'est le but, et c'est une décision de le propriétaire dans sa fenêtre.
2. **La date d'effet des Zuschläge et du VMA ne vérifie pas que le jour existe.** `istEchterTag` est écrit, prouvé et disponible ; l'appliquer à `vmaRegelSetzen` et aux règles de Zuschlag durcirait deux portes que E2 n'a pas mandat de toucher.
3. **Le Zusatz GLOBAL d'un code** (`sd.funktionsZusaetze`) n'a pas de version datée : il n'appartient à personne, et une version par personne le dirait mal. À trancher si la maison veut l'historiser.
4. **Le nombre de clics réellement économisé** n'est pas mesuré : il demande une sonde d'écran, pas un banc.
5. **Les quatre entrées ne sont pas recâblées** : section 5 de ce rapport, pour l'intégrateur.
6. **Les responsabilités exclusives ne sont pas encore AFFICHÉES.** `LOHN_EINGAENGE` les tient et le banc les prouve uniques ; les peindre en tête de chaque entrée demande de toucher les quatre vues, dont trois sont dans `App.jsx`.
7. **`src/modules/lohn/index.js` est importé EN DUR par `App.jsx:302`** (pour `seedeDemoLohn`), donc tout composant réexporté de ce fichier entre dans le morceau de démarrage et son `faul(() => import(…))` devient sans effet. Le build le dit déjà pour `LohnBereich` : « INEFFECTIVE_DYNAMIC_IMPORT ». L'écran neuf n'est donc PAS réexporté de `index.js`, et le compte des avertissements reste à vingt, comme avant cette mission. Le défaut de fond (les 95 morceaux au démarrage, les 94 modulepreload) reste ouvert : `seedeDemoLohn` mériterait son propre fichier.
