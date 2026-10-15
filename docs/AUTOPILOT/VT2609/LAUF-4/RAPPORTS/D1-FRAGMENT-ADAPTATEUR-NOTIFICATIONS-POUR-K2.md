# D1 → K2 · LE FRAGMENT D'ADAPTATEUR POUR `notificationsRepository`

**Mesuré le 15.10.2026 sur `l4c-d1`, livré sur commission de la coordination.
Je ne pose rien : `scripts/v10/lauf4/banc/aufrufer.mjs` est ton fichier.**

## POURQUOI CE FRAGMENT EXISTE

`banc/aufrufer.mjs` n'a **aucun** adaptateur pour `notificationsRepository`
(`grep notificationsRepository scripts/v10/lauf4/banc/aufrufer.mjs` → zéro
ligne). `argumenteBauen` passe donc l'enveloppe du geste — **fusionnée avec le
contexte d'acteur** (`akteur`, `drole`, `rolle`, `schreibRechte`) — comme
**premier argument**. Or les dix portes de cette façade sont **toutes
positionnelles**. Une porte positionnelle appelée en mode objet reçoit toute
l'enveloppe dans son premier paramètre (règle de M4, 15.10).

**Ce que ça coûte, mesuré :** trois objets non-avis entrent dans la boîte, et
`banc/sandkasten.mjs:78` (`sendeAlle(kopie(z.meldungen))`) les repose **à
chaque geste** — **3 appels mal formés → 3 612 cris
`[notif] ohne Empfänger` sur la seule journée du 26.11**, et un objet qui n'est
pas un avis écrit dans la boîte avec un id fabriqué (`nx-…`).

## LES SIGNATURES, RELEVÉES DANS LE CODE D'AUJOURD'HUI

`src/modules/notifications/repository.js`, façade :

```
1477  async sende(n)
1508  async sendeAlle(liste)
1420  async zurueckziehen(id)
1438  async zurueckziehenAlle(ids)
1369  async markGelesen(who, id)
1372  async markAlleGelesen(who)
1375  async erinnern(who, id, stunden)
1407  async ablehnungGrundKorrigieren(who, id, opt)      opt = { neuerGrund, grund }
1401  async letzteLesemarkierungZuruecknehmen(who, opt)  opt = { grund }
1469  async savePushSubscription(sub, userAgent)
```

Les deux `opt` sont relevés chez le backend (`l.696` et la ligne jumelle) :
`{ neuerGrund, grund } = {}` et `{ grund } = {}`.

## LES FORMES D'`eingabe` RÉELLEMENT PRÉSENTES DANS LE DREHBUCH

Mesuré sur les 86 fichiers de jour, tous gestes dont `tor` commence par
`notificationsRepository.` :

```
   2  sende      || n
   2  sende      || basis,n
   1  sende      || _zweitesOnglet,n
   2  sendeAlle  || liste
   2  sendeAlle  || basis,liste
   1  sendeAlle  || _zweitesOnglet,liste
   3  zurueckziehen     || id            2 || basis,id        1 || _zweitesOnglet,id
   2  zurueckziehenAlle || ids           2 || basis,ids       1 || _zweitesOnglet,ids
   4  markAlleGelesen   || basis,who     1 || _zweitesOnglet,who
   4  erinnern          || basis,id,stunden,who    1 || _zweitesOnglet,id,stunden,who
   5  ablehnungGrundKorrigieren || grund,id,neuerGrund,who    1 || + _zweitesOnglet
   5  letzteLesemarkierungZuruecknehmen || basis,grund,who    1 || + _zweitesOnglet
```

**`basis` et `_zweitesOnglet` sont des clés MÉTA** (la base REST du geste et le
marqueur de rejeu) : l'adaptateur doit les ignorer, jamais les passer.

## LE FRAGMENT

```js
//  notificationsRepository — les dix portes sont POSITIONNELLES.
//  `basis` et `_zweitesOnglet` sont méta : jamais passées.
"notificationsRepository.sende":            (e) => [e.n],
"notificationsRepository.sendeAlle":        (e) => [e.liste],
"notificationsRepository.zurueckziehen":    (e) => [e.id],
"notificationsRepository.zurueckziehenAlle": (e) => [e.ids],
"notificationsRepository.markGelesen":      (e) => [e.who, e.id],
"notificationsRepository.markAlleGelesen":  (e) => [e.who],
"notificationsRepository.erinnern":         (e) => [e.who, e.id, e.stunden],
"notificationsRepository.ablehnungGrundKorrigieren":
    (e) => [e.who, e.id, { neuerGrund: e.neuerGrund, grund: e.grund }],
"notificationsRepository.letzteLesemarkierungZuruecknehmen":
    (e) => [e.who, { grund: e.grund }],
```

**Neuf portes sur dix. La dixième et les cas non adaptables sont ci-dessous, et
je ne les invente pas.**

## CE QUI N'EST PAS MATIÈRE À ADAPTATEUR, NOMMÉ AVEC SON COMPTE

**① `markGelesen` : 14 gestes dont l'`eingabe` vaut `glied,kette`.** La porte
prend `(who, id)` ; ces gestes portent un chaînon et une chaîne, pas un
destinataire et un avis. **Ils ne décrivent pas les arguments de cette porte.**
Soit un maillon de chaîne les résout en `(who, id)` chez toi, soit ils sont à
redresser à la source — **je ne devine pas lequel.** Le fragment ci-dessus
donne quand même la ligne `markGelesen`, parce qu'elle est juste pour un geste
qui porterait `who,id` ; elle ne résout pas ces quatorze.

**② `savePushSubscription` : 3 gestes, trois formes différentes**
(`erlaubnis,geraet` · `basis` · une description d'affaire). La porte prend
`(sub, userAgent)`. **`geraet` est-il le `sub` ? Je ne le sais pas et je ne
l'écris pas.** À trancher par qui a écrit ces gestes.

**③ ONZE gestes dont l'`eingabe` décrit une AFFAIRE, pas des arguments :**

```
1  sende || akteur,bereich,datei,mitarbeiterId,monat,name
1  sende || akteur,dok,drole,notiz
1  sende || anr,baustelle,datum,mitarbeiter,schicht,text
1  sende || betragVorschlag,fahrzeugId,maId,name
1  sende || mitarbeiter,now
1  sende || basis                       (rien que sa base)
3  sendeAlle || anr,baustelle,datum,mitarbeiter,schicht,text
1  sendeAlle || ansicht,tag,text
1  sendeAlle || baustelle,tag,team,text
```

Ceux-là demandent un **bâtisseur** (de l'affaire vers l'avis), pas un
adaptateur. **Et l'un d'eux porte une PROSE là où une valeur allait :**
`"mitarbeiter": "{les quinze Mitarbeiter des Stammdaten, m01 à m15}"` — c'est
la troisième des trois entrées qui crient, et la seule qui n'a même pas de `n`.

## CE QUE LE FRAGMENT FERME, ET CE QU'IL NE FERME PAS

- **Il ferme les 3 612 cris** : les trois objets fautifs sont les gestes `sende`
  et `sendeAlle` en forme d'enveloppe, plus celui en prose. Les deux premiers
  sont couverts par `(e) => [e.n]` et `(e) => [e.liste]`.
- **Il ne ferme pas** `markGelesen` (14), `savePushSubscription` (3) ni les 11
  gestes d'affaire. **Trente-deux gestes restent à juger, et ce n'est pas à
  moi : je les nomme pour que personne ne les redécouvre.**
- **Il ne change rien à la porte.** La coordination a tranché le 15.10 :
  pendant le test, `sende` garde son comportement (avertir, clause n°250 ⑥), et
  la question « un objet qui n'est pas un avis s'écrit-il avec un id fabriqué,
  ou se range-t-il en refus nommé » va à la liste d'après-test, avec mes faits
  mesurés comme dossier.

## COMMENT LE VÉRIFIER APRÈS LA POSE

```
npx vitest run src/__tests__/lauf4/d1-20-avis-sans-destinataire.test.js
```

Mon banc `d1-20` tient un **cliquet** : il exige **zéro cri venant de `src/`**
(c'est la seule chose qu'un lot de D1 puisse tenir) et borne le total à 4 000.
**Il tombera de lui-même quand ton adaptateur sera posé, et il rougira si
quelqu'un en ajoute.** Sa clause ⓪ écrit dans son rapport la FORME de ce que le
semeur repose — c'est elle qui a trouvé les trois objets, et elle restera là
pour le prouver après.
