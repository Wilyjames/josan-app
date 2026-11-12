# MONATSSPERRE ÉTENDUES — porte ① : `unterkunftRepository.tagSetzen`

**O6 · 23.10.2026 · pour le train 4, sur `sim5/korrektur-o6`. Rien n'entre au
train 3.**

## La décision, et elle renverse la mienne

Consignes §0 bis, 23.10.2026 à 02 h 37 — **coordinateur cloud, par délégation**
(et non les mots de le propriétaire : la distinction compte, et je l'avais déjà manquée
une fois dans l'autre sens aujourd'hui) :

> tout mois dont une **nuit**, un **loyer** ou un **montant** change se demande
> au verrou, pas seulement les mois de l'ancienne et de la nouvelle borne.

C'est la question que j'avais **routée moi-même** sous
`MONATSSPERRE-BORNES-OU-ETENDUES-01`, plutôt que de rendre ma porte plus stricte
que sa voisine et de créer deux vocabulaires pour un seul fait. L'en-tête de
`monatsTore.js` la portait en « limite connue, et dite plutôt que cachée ». Elle
est tranchée : **étendues**.

La mise en œuvre imposée : par O6, **après** la pose du train 3, **une porte par
commit, rouge d'abord**, en réemployant `monatsTore.js`, le refus restant dans
`monatSperrePruefen`, seule autorité. Ceci est la **première** des quelque vingt
portes.

## La cause, mesurée dans la porte — et pas celle que je croyais

`tagSetzen` a **deux** branches, et **une seule** déplace une étendue :

| branche | ce que la porte fait | ce qui s'en va |
| --- | --- | --- |
| `von !== datum` | **borne le séjour à la veille** — `{ ...b, bis: tagVorher(datum) }` | **toutes** les nuits du jour cliqué jusqu'à l'ancien `bis` |
| `von === datum` | **fait repartir le séjour au lendemain** — `{ ...b, von: morgen }` | **une** nuit |

La seconde branche porte le garde de **BUGS-947 · JOSAN-V2-L10** (« retirer le
premier jour d'un séjour ouvert effaçait tout le séjour »). J'avais d'abord écrit
une clause qui la supposait tronquante : **elle était fausse**, et la mesure l'a
dite avant le correctif. Supposer une étendue là aurait fait refuser des gestes
licites — l'inverse exact du défaut qu'on corrige.

## Le rouge, et pourquoi ce cas-là

Séjour **25.06 → 10.09**, clic sur le **15.07**. Le séjour tombe à 25.06 → 14.07 :
s'en vont la fin de juillet, **tout août**, et le début de septembre. La règle
des bornes demande `{06, 09, 07}` — **août n'y est pas.**

**Un seul mois est clos dans les clauses ① à ③, et c'est ce qui rend le rouge
concluant** : août fermé, juin, juillet et septembre **ouverts**. Aucun des trois
mois que les bornes savent nommer ne peut porter le refus à la place du mois du
milieu. Avec les quatre clos, le banc n'aurait rien prouvé.

**Et le cas est posé dans le passé par mesure, pas par goût** : la maison refuse
de clore un mois à venir (`abschluss/repository.js:93`, le mois courant excepté).
Ma première écriture plaçait le cas en novembre — elle a rougi pour **la mauvaise
raison** (« Ein Monat in der Zukunft wird nicht geschlossen »), c'est-à-dire
qu'elle ne mesurait rien. Trois clauses sur cinq étaient creuses.

### Les sept clauses

| | ce qu'elle juge | avant | après |
| --- | --- | --- | --- |
| ① | la fonction pure nomme **tous** les mois vidés, bornes comprises | rouge | vert |
| ② | un **août clos** refuse la troncature, et le refus **nomme** août | rouge | vert |
| ③ | **rien n'est écrit** quand le verrou refuse (la borne n'a pas bougé) | rouge | vert |
| ④ | **deux** mois du milieu (séjour 25.05 → 10.09, clic 15.06) : une étendue, pas un mois de plus | rouge | vert |
| ⑦ | un séjour **à fin ouverte** perd ses nuits jusqu'à aujourd'hui | rouge | vert |
| ⑤ | **l'autre bord** : un séjour dans un mois ouvert passe, même si un autre mois est clos | vert | vert |
| ⑥ | la branche du **premier jour** ne retire qu'une nuit | vert | vert |

La clause ③ est celle qui chiffre le dégât : avant le correctif, elle mesure
`bis = 2026-07-14` — les nuits d'août avaient bel et bien quitté un mois clos.

La clause ④ **interdit le demi-correctif** : un patch qui ajouterait « le mois
suivant la nouvelle borne » passerait ① et tomberait ici.

## Le correctif — à la cause, et dans le fichier qui n'est pas cité

Tout tient dans `src/modules/unterkunft/monatsTore.js`, et c'est **la raison
d'être de ce fichier** : `repository.js` est cité par ligne (373 lignes, 1 751
citations), on y remplace et on n'y insère jamais. **Le site d'appel l.525 n'a
pas changé d'un caractère** — le nouveau paramètre a une valeur par défaut.

* `setzeSpanne(menge, von, bis)` ajoute **tous** les mois de `von` à `bis`
  inclus. Une fin manquante ou antérieure au début ne rend que le premier mois :
  on n'invente pas une étendue qu'on ne connaît pas. Le plafond de 600 tours
  n'est pas une limite métier — c'est la promesse qu'une donnée aberrante ne
  fait pas tourner la porte sans fin.
* Dans la branche tronquante seulement :
  `setzeSpanne(monate, tag, b.bis || <mois courant>)`.
* **Aucun ancien appel ne se perd** : les mois que les bornes nommaient sont
  toujours nommés, l'étendue s'**ajoute**. C'est l'interdit du §9 (« aucun ancien
  vert ne se perd ») pris au mot.

### La fin ouverte, et pourquoi une horloge entre ici

`bis` vide veut dire « le séjour court toujours ». La troncature le **ferme** :
les nuits perdues vont du jour cliqué jusqu'à maintenant, et une étendue ne peut
pas s'arrêter à une borne qui n'existe pas. Elle s'arrête donc au **mois
courant** — le dernier mois qu'un verrou puisse encore fermer.

Le mois courant est **emprunté** à `heuteMonat()` (`lib/dates.js:268`), jamais
recalculé ici : une seule autorité de mot pour un seul fait. Et `jetzt` permet au
banc de le fixer, comme la maison le fait déjà (`antwortLage(eintrag, { jetzt })`)
— sans quoi la clause ⑦ changerait de verdict selon le jour où on la joue.

## Les mesures

* **Rouge d'abord** : 5 rouges / 2 verts (`evidence/MONATSSPERRE-ETENDUES/fix/rouge.txt`).
* **Vert après** : 7/7 (`.../vert.txt`).
* **Sonde de mutation, avec son assertion d'applicabilité** : la seule ligne de
  l'étendue retirée, les **cinq** clauses rougissent et les **deux** gardes
  restent vertes. Le banc est sensible à ce qui compte, et à rien d'autre.
* **Voisinage** : `src/modules/unterkunft/` entier — **83 fichiers / 1 126
  clauses / 0 rouge** ; puis les **27 bancs hors module** qui nomment
  `tagSetzen`, `monatSperre` ou `unterkunftRepository` — **27 fichiers / 463
  clauses / 0 rouge** (`.../voisins.txt`).
* **Gate Sweep de la porte touchée** (`--tor unterkunftRepository.tagSetzen`) :
  `CLOSED MONTH` **vert à la l.525**, les onze contrôles inchangés — les deux
  `ohne` restants sont ceux que la fiche documente (MISSING REASON G0, RÜCKWEG
  R2).
* **La suite du balayage** : `src/__tests__/gate-sweep` — **3 fichiers / 55
  clauses / 0 rouge**, et le balayage régénéré donne **684 portes, 522
  écrivantes, 0 rot**. L'artefact `src/diagnose/gate-sweep.json` est **rendu à
  son état**, jamais poussé.

## Ce qui reste, et ce que je ne touche pas dans ce commit

Les autres portes qui déplacent une **période** ont le même défaut, mesuré :

* `belegungAendern` (repository.js l.460) — l'idiome du train 4 lui-même : il ne
  collecte que `{mois(ancien von), mois(nouveau von), mois(ancien bis),
  mois(nouveau bis)}` ;
* `freigeben` / Auszug (l.687) — `{mois(ende), mois(ancien bis)}` ;
* et à relire : `belegungWiederOeffnen` (l.731), `zuordnungWiederOeffnen`
  (l.1306), `vertragWiederOeffnen` (l.1412), qui ne demandent qu'**un** mois.

**Une porte par commit** : elles viennent ensuite, chacune avec son rouge. Les
paiements (l.597, 645, 1496, 1550, 1636/1637, 1662) portent un mois **en
propre** — un seul appel y est juste, et `zahlungKorrigieren` demande déjà
l'ancien et le nouveau.

**Un sur-appel que je laisse, et que je ne revendique pas** : dans la branche du
premier jour, l'ancienne règle demande aussi le mois de l'ancien `bis`, alors
qu'une seule nuit s'en va. C'est un mois demandé **en trop**, pas un mois
manquant ; le resserrer n'est pas « étendues » et toucherait à un vert existant.
Je le nomme ici plutôt que de le corriger en passant.

---

# PORTE ③ — `unterkunftRepository.freigeben` : l'Auszug

**O6 · 23.10.2026, 05 h 55.** Troisième porte du lot, une porte par commit,
rouge d'abord.

## Ce que la porte faisait, et c'était déjà mieux que ses voisines

Son commentaire du train 4 (`repository.js:681-684`, 18.10.2026, réparation
ordonnée par le propriétaire sur `BEFUNDE-M4 « freigeben (Auszug) écrit le bis d'un
séjour dans un mois CLOS sans refus »`) demandait **les deux bornes** — « celui
de la fin qu'on écrit, et celui de la fin qu'elle remplace ». La plupart de ses
voisines n'en demandent qu'une.

**Et ce n'est pas assez** : entre les deux bornes il peut y avoir des mois
**entiers** dont toutes les nuits changent, et aucune borne ne les nomme.

## Les trois façons dont les bornes mentent ici

| | le cas | les bornes demandent | ce qu'elles manquent |
| --- | --- | --- | --- |
| ① **raccourcir** | séjour 25.06 → 10.09, Auszug le **15.07** | `{07, 09}` | **août entier** |
| ④ **allonger** | séjour 25.06 → 10.07, Auszug le **10.09** | `{07, 09}` | **août entier**, où des nuits **naissent** |
| ⑥ **fin ouverte** | séjour 25.06 → (rien), Auszug le **15.07** | `{07}` | août, septembre, **octobre** |

Un **loyer qui naît** dans un mois arrêté le fausse autant qu'un loyer qui en
part : un seul calcul sert les deux sens.

**Un seul mois est clos dans chaque clause de refus** — août fermé, juin,
juillet et septembre **ouverts** —, sans quoi un mois de borne porterait le refus
à la place du mois du milieu et le banc ne prouverait rien.

## Le correctif, et la ligne qui ne devait pas bouger

`auszugMonate({ alt, ende, jetzt })` dans **`monatsTore.js`**, qui n'est pas
cité. Dans `repository.js` — **373 lignes citées, 1 751 citations** — seules les
**l.685-686** changent : elles ne portent **aucune** citation (mesuré, chemin
compris). **La l.687 porte le refus ET une citation : elle est intacte à
l'octet**, et le Gate Sweep la retrouve au même endroit (`CLOSED MONTH gruen
687`). `git diff --numstat` → `3 3` (la l.43 d'import, et les deux lignes du
calcul).

La **fin ouverte** suit la règle déjà posée à la porte ① : l'étendue s'arrête au
**mois courant**, le dernier qu'un verrou puisse encore fermer, emprunté à
`heuteMonat()` (`lib/dates.js:268`) et fixable par `jetzt` pour que la clause ne
change pas de verdict selon le jour où on la joue.

## Les mesures

* **Rouge d'abord** : 5 rouges / 2 verts (`evidence/.../porte3/rouge.txt`).
  La clause ③ chiffre le dégât : avant le correctif, `bis` passe à `2026-07-15`
  — les nuits d'août avaient bel et bien quitté un mois clos.
* **Vert après** : **7/7**.
* **Sonde de mutation, avec son assertion d'applicabilité** : la seule ligne de
  l'étendue retirée, **les cinq clauses rougissent et les deux gardes restent
  vertes**.
* **Voisinage** : `src/modules/unterkunft/` entier — **86 fichiers / 1 144
  clauses / 0 rouge** ; puis les **70 bancs hors module** qui nomment
  `freigeben`, `Auszug`, `monatSperre` ou `monatsTore` — **1 282 clauses / 0
  rouge**.
* **Gate Sweep de la porte** : `CLOSED MONTH` **vert à la l.687**, les onze
  contrôles inchangés, les deux `ohne` étant ceux que la porte documente. Aucun
  artefact écrit par la mesure.

## Ce qui reste

À relire, chacune avec son rouge : `belegungWiederOeffnen` (l.731),
`zuordnungWiederOeffnen` (l.1306), `vertragWiederOeffnen` (l.1412) — elles ne
demandent qu'**un** mois. Les paiements portent un mois **en propre** : un seul
appel y est juste.

---

# PORTE ④ — `unterkunftRepository.belegungWiederOeffnen` : le retour

**O6 · 23.10.2026, 06 h 10.** Quatrième porte du lot.

## Ce que la porte fait, dit par son propre en-tête

> Rouvrir un séjour n'est pas « corriger une date » : c'est décider que l'homme
> dort encore là — donc que les nuits comptent, donc que l'argent se répartit
> autrement.

Elle demandait **un** mois, celui de la fin qu'elle efface (l.731). **Le bon
mois, mais pas le seul** : effacer `bis` ne rend pas une nuit, il en rend
**toutes**, de la fin effacée jusqu'à **maintenant**. Un séjour clos au 10.07 et
rouvert aujourd'hui fait **naître** les nuits de fin juillet, d'août, de
septembre et d'octobre — et août, septembre, octobre peuvent être clos **et
payés**.

## Un seul calcul pour les trois portes de retour

`wiederOeffnenMonate({ bis, neuBis, jetzt })` dans `monatsTore.js` sert les
**deux formes** de retour, et c'est voulu :

* `belegungWiederOeffnen` **vide** la fin → `neuBis` vide → l'étendue va jusqu'au
  mois courant ;
* `zuordnungWiederOeffnen` (l.1306) et `vertragWiederOeffnen` (l.1412)
  **reposent** la fin d'avant la clôture (`beendetVorherBis`) → l'étendue
  s'arrête **à elle**. Demander au-delà serait un **sur-appel**, et un sur-appel
  rendrait le geste impossible dans tout mois clos ultérieur — aussi faux, dans
  l'autre sens, qu'un mois manquant. La clause ② le fige **avant** que ces deux
  portes soient câblées.

## La ligne citée, et ce que la citation dit vraiment

La **l.731** porte une citation : le contrôle **CLOSED MONTH** du Drehbuch du
**03.12** (`gesten[206].pruefungen[0].zeile`), dont l'attente est « après la
clôture de novembre, une écriture datée de novembre est refusée ». La ligne est
**remplacée, jamais doublée**, et elle **garde l'appel au verrou sous le même
nom** : l'acte cité reste vrai à sa ligne, et le Gate Sweep le confirme —
`CLOSED MONTH gruen 731`. `numstat 2 2`.

## UN ROUGE QUE MA PORTE A FAIT, ET CE QUE J'EN AI FAIT

`src/__tests__/lauf4/befunde-01-auszug-monat-geschlossen.test.js` (lot M4,
constat ①) **figeait au caractère** l'expression
`monatSperrePruefen(String(b.bis).slice(0, 7), "Auszug zurücknehmen")`, comme
**témoin** que la porte voisine applique le verrou « dans l'autre sens ».

J'avais deux chemins. **Garder l'ancien appel en plus du nouveau** aurait fait
passer le témoin — c'est écrire du code pour satisfaire une expression
régulière, et un appel en double pour le même mois. **Ou réécrire le témoin pour
qu'il juge l'acte** : le verrou demandé, sous le bon nom, sur le mois de la fin
effacée — **et l'étendue par-dessus**, que l'ancien ne voyait pas. J'ai pris le
second, et je le dis plutôt que de le glisser : l'expression a changé, **la
garantie du témoin est plus forte qu'avant** (12/12).

## Les mesures

* **Rouge d'abord** : 4 rouges / 3 verts. La clause ④ chiffre le dégât : avant le
  correctif, `bis` passe à vide — le séjour est bien revenu à travers un août
  clos.
* **Vert après** : **7/7**.
* **Sonde de mutation** (assertion d'applicabilité comprise) : la seule ligne de
  l'étendue retirée, **les quatre clauses rougissent, les trois gardes restent
  vertes**.
* **Voisinage** : module entier — **87 fichiers / 1 151 clauses / 0 rouge** ; les
  **7 bancs hors module** qui nomment une porte de retour — **73 clauses / 0
  rouge** (après la réécriture du témoin).
* **Gate Sweep** : `CLOSED MONTH gruen 731`, `MISSING REASON gruen 730`,
  `IDEMPOTENCE gruen 726`, `AUDIT gruen 735`, `GOOD ACTOR gruen 867` — inchangés.

## Les gardes, et pourquoi elles comptent ici

Le **non-geste reste un non-geste** : un séjour déjà ouvert est rendu **avant**
le verrou (l.729), sinon rouvrir deux fois échouerait la seconde. Et le **motif
reste obligatoire**, demandé **avant** le verrou. Les deux sont figées (⑤, ⑥).

---

# PORTE ⑤ — `unterkunftZuordnungRepository.wiederOeffnen` : le retour de l'affectation

**O6 · 23.10.2026, 06 h 25.** Cinquième porte du lot. **Une seule ligne de
`repository.js` change** (`numstat 1 1`).

## L'enjeu, dit par la porte elle-même

> Grund der Wiedereröffnung ist Pflicht — **eine Zuordnung entscheidet über die
> Miete der Baustelle**.

C'est la clé de répartition du loyer entre les chantiers. Et le retour ne se
contente pas d'effacer une fin : il **repose** le `bis` d'avant la clôture
(`beendetVorherBis`, posé par `beenden` l.1262).

## Ce que les bornes manquent, et dans les deux sens

| | le cas | la porte demandait | ce qui changeait vraiment |
| --- | --- | --- | --- |
| ① | clôture 10.07 → terme reposé 30.09 | `{07}` | **août entier** renaît |
| ③ | idem | `{07}` | **septembre** aussi — le mois du terme **reposé** |
| ④ | terme reposé **vide** | `{07}` | tout jusqu'à **maintenant** |
| ⑧ | terme reposé **20.08**, septembre clos | `{07}` | **rien en septembre** — et un sur-appel le refuserait à tort |

## MA CLAUSE ③ NE DISTINGUAIT RIEN, ET C'EST LA SONDE QUI ME L'A DIT

J'ai retiré `neuBis` de l'appel pour voir quelles clauses rougiraient : **les
sept sont restées vertes**. La raison est instructive — **sans** le terme
reposé, le calcul court jusqu'à *maintenant* et demande **davantage** de mois :
il refuse donc aussi le septembre clos de ③. **Le demi-correctif n'est pas moins
strict, il est trop strict** — et un mois demandé en trop est une faute à part
entière : il rend le geste impossible alors que **rien** n'y change.

J'ai donc écrit la clause **⑧**, celle qui tranche : terme reposé au 20.08,
clôture au 10.07, **septembre clos** → le retour **doit passer**. Avec le terme
reposé il passe ; sans lui, l'étendue court jusqu'à octobre et septembre le
refuse. La sonde rejouée éclaire **exactement** cette clause, et elle seule.

Je ne l'aurais pas trouvé en relisant mon banc : seule la sonde le dit.

## Les mesures

* **Rouge d'abord** : 4 rouges / 3 verts. La clause ② chiffre le dégât : avant le
  correctif, `beendet` passe à `false` **à travers un août clos**.
* **Vert après** : **8/8**.
* **Deux sondes, chacune avec son assertion d'applicabilité** :
  * **A** — le terme reposé retiré de l'appel : **⑧ seule** rougit (le sur-appel) ;
  * **B** — l'étendue elle-même retirée : **①②④** rougissent, les cinq autres
    restent vertes (③ est couverte par le repli « jusqu'à maintenant », comme la
    sonde A l'a établi).
* **Voisinage** : module entier — **88 fichiers / 1 159 clauses / 0 rouge** ; les
  **8 bancs hors module** qui nomment la Zuordnung ou un retour — **276 clauses /
  0 rouge**.
* **Gate Sweep** : `CLOSED MONTH gruen 1306` — la ligne **citée** porte toujours
  le refus, à sa ligne —, `MISSING REASON 1304`, `IDEMPOTENCE 1301`, `AUDIT
  1319`, `GOOD ACTOR 1338` : inchangés.

## Ce qui reste de la famille

`vertragWiederOeffnen` (l.1412) a la **même forme** (`beendetVorherBis` posé par
`beenden` l.1453) et attend son propre rouge.

---

# PORTE ⑥ — `unterkunftVertragRepository.wiederOeffnen` : le retour du bail

**O6 · 23.10.2026, 06 h 40.** Sixième porte, et **la dernière de la famille des
trois retours**. `numstat 1 1`.

## Sa promesse, et la moitié qu'elle en tenait

Son en-tête écrit : « verrou du mois du terme effacé — **le loyer d'un mois clos
ne se rallume pas en silence** ». La promesse est juste ; la porte ne la tenait
qu'à moitié. Elle demandait **un** mois (l.1412), celui du terme effacé. Or **le
terme fait autorité sur le montant depuis le n°253** (`monatsKostenAm`) : rendre
son terme à un contrat **rallume son loyer dans chaque mois qu'il recouvre**.

## La leçon de la porte ⑤, appliquée AVANT d'écrire le correctif

À la porte ⑤, la sonde m'avait appris qu'un demi-correctif « jusqu'à maintenant »
n'est pas moins strict mais **trop** strict, et qu'un mois demandé en trop est une
faute à part entière. Cette fois la clause de l'autre bord (③ : terme reposé au
20.08, **septembre clos**, le retour doit **passer**) est écrite **d'emblée** —
elle est verte avant comme après le correctif, et c'est exactement son rôle.

## Les mesures

* **Rouge d'abord** : 3 rouges / 4 verts. La clause ② chiffre le dégât : avant le
  correctif, `status` passe à `"Aktiv"` **à travers un août clos**.
* **Vert après** : **7/7**.
* **Deux sondes, chacune avec son assertion d'applicabilité** :
  * **A** — le terme reposé retiré : **③ seule** rougit (le sur-appel) ;
  * **B** — l'étendue retirée : **①②④** rougissent, les quatre autres restent
    vertes.
* **Voisinage** : module entier — **89 fichiers / 1 166 clauses / 0 rouge** ; les
  **6 bancs hors module** qui nomment le Vertrag ou un retour — **106 clauses / 0
  rouge**.
* **Gate Sweep** : `CLOSED MONTH gruen 1412` — la ligne **citée deux fois** porte
  toujours le refus, à sa ligne —, `MISSING REASON 1411`, `STALE VERSION/CAS
  1420`, `IDEMPOTENCE 1408`, `AUDIT 1421`, `GOOD ACTOR 1470` : inchangés.

## LA FAMILLE DES RETOURS EST COMPLÈTE — et ce qui reste du lot

Les trois portes de retour (`belegungWiederOeffnen` l.731, `zuordnungWiederOeffnen`
l.1306, `vertragWiederOeffnen` l.1412) partagent **un seul calcul**,
`wiederOeffnenMonate` : aucun second vocabulaire pour un seul fait. Avec les portes
① `tagSetzen`, ② `belegungAendern` et ③ `freigeben`, **six portes sont posées**.

**Les paiements** (l.597, 645, 1496, 1550, 1636/1637, 1662) portent un mois **en
propre** — un seul appel y est juste, et `zahlungKorrigieren` demande déjà l'ancien
et le nouveau. **Un sur-appel pré-existant reste nommé et non corrigé** : dans la
branche du premier jour de `tagSetzen`, l'ancienne règle demande aussi le mois de
l'ancien `bis` alors qu'une seule nuit s'en va. Le resserrer n'est pas « étendues »
et toucherait à un vert existant.

---

# PORTE ⑦ — `zuordnungBeenden` : ET LÀ, LE VERROU N'EXISTAIT PAS DU TOUT

**O6 · 23.10.2026, 06 h 50.** Septième porte — et la première d'une **autre
famille**, routée sous `MONATSSPERRE-VERROU-ABSENT-01`.

## Le constat, mesuré en jouant les portes

Les six portes précédentes demandaient **trop peu** de mois. Celle-ci n'en
demandait **aucun**. Mesure sur le magasin en mémoire, **août 2026 clos**
(`evidence/VERROU-ABSENT/releve.txt`) — **huit** portes de ce fichier écrivent
ou déplacent une période dans un mois clos sans rien demander :

| porte | le cas joué | aujourd'hui |
| --- | --- | --- |
| `belegen` | un séjour 01.07 → 30.09 **à travers** août | **passe** |
| `belegen` | un séjour **entièrement dans** août | **passe** |
| `zuordnung.anlegen` | 01.07 → 30.09 à travers août | **passe** |
| `vertrag.anlegen` | 01.07 → 30.09 à travers août | **passe** |
| `zuordnung.aendern` / `.beenden` | vident août | **passent** |
| `vertrag.aendern` / `.beenden` | éteignent le loyer d'août | **passent** |

## Ce qui rend le constat indéfendable, c'est la jumelle

`zuordnungWiederOeffnen` (l.1306) **demande** le verrou — je viens de la
renforcer (porte ⑤). On pouvait donc **vider** un mois clos librement, et pas le
**remplir**. Ce n'est pas une politique : c'est un trou. Et `beenden` écrit le
`bis` exactement comme `freigeben` (l.687), qui demande le verrou depuis le
train 4.

**Ce n'est pas dans `BEFUNDE-M4`** (relu, 6 lignes) : sa ligne 5 est la **même
famille** — « n°466 classe A : le verrou du mois ne juge que le début de la
période », Leistungszeitraum 28.10 → 30.11 avec novembre clos — mais pour le
module **`ln`**, qui n'est pas à moi. Constat neuf, donc, et routé.

## Ce que je n'ai pas touché, et pourquoi

**`belegen` est une décision de politique, pas une mesure** : refuser de **loger
un homme** sur une période qui touche un mois clos arrête un geste du quotidien,
et un séjour **entièrement** dans un mois clos passe aujourd'hui. Je mesure, je
nomme, je pose la question — et je ne l'impose pas. L'ordre de passage que je
recommande est dans le routage.

## Le correctif

Le calcul est **celui de `freigeben`** (`auszugMonate`) : même geste, même
autorité de mot. **Aucune ligne n'est ajoutée** au fichier cité : la l.1258 porte
le contrôle **DOUBLE CLICK** du Drehbuch du 28.11, prouvé sur
`if (zFehler) throw new Error(zFehler);` — cet acte reste **en tête** de sa
ligne et le verrou vient derrière, sur la même ligne (`numstat 1 1`). Le Gate
Sweep donne maintenant **deux** contrôles à cette ligne : `DOUBLE CLICK gruen
1258` **et** `CLOSED MONTH gruen 1258`.

## Les mesures

* **Rouge d'abord** : 4 rouges / 2 verts. La clause ② chiffre le dégât : avant le
  correctif, `beendet` passe à `true` **à travers un août clos**.
* **Vert après** : **6/6**.
* **Deux sondes, chacune avec son assertion d'applicabilité** :
  * **A** — le verrou entier retiré (l'état d'avant) : **①②③④** rougissent ;
  * **B** — le verrou placé **avant** le garde de forme : **⑥ seule** rougit.
    Cette clause **fixe l'endroit de l'appel** : une date à l'envers doit nommer
    **sa** faute (« Ende liegt vor dem Beginn »), pas celle du mois.
* **Voisinage** : module entier — **90 fichiers / 1 172 clauses / 0 rouge** ; les
  **199 bancs hors module** qui nomment la Zuordnung — **4 089 clauses / 0
  rouge**.
* **Gate Sweep** : `CLOSED MONTH gruen 1258`, `DOUBLE CLICK gruen 1258`,
  `IDEMPOTENCE gruen 1247`, `AUDIT gruen 1265`, `GOOD ACTOR gruen 1338` ;
  `MISSING REASON` reste `ohne` avec son motif (la porte ne défait rien).

---

# PORTE ⑧ — `vertragBeenden` : la dernière asymétrie de la paire

**O6 · 23.10.2026, 07 h 15.** Huitième porte.

## Le loyer s'éteignait en silence — et sa jumelle refuse de le rallumer

`unterkunftVertragRepository.beenden` (l.1438) écrit `status: "Beendet"` et
`bis: ende` sans consulter **aucun** verrou. `vertragWiederOeffnen` (l.1412), si
— et son en-tête écrit « **le loyer d'un mois clos ne se rallume pas en
silence** ». Or il **s'éteignait** en silence. La même paire, les deux sens, deux
règles.

**La porte le dit elle-même**, l.1445-1448, à propos d'un garde de **forme** :

> le TERME fait autorité sur le MONTANT depuis le n°253 : un contrat terminé
> AVANT son propre début rend `monatsKostenAm` à 0 pour tous ses mois, et la
> dette déjà planifiée cesse d'être réclamée. **Un loyer ne s'efface pas parce
> qu'on ferme mal un contrat.**

La même phrase vaut mot pour mot pour le verrou du **mois**, qui manquait.

## Le correctif

Le calcul est **celui de `freigeben` et de `zuordnungBeenden`**
(`auszugMonate`) : même geste, même autorité de mot. **Aucune ligne n'est
ajoutée** : la l.1450 porte une citation sur
`if (vFehler) throw new Error(vFehler);` — cet acte reste **en tête** de sa
ligne, le verrou vient derrière (`numstat 1 1`). Le Gate Sweep donne maintenant
**deux** contrôles à cette ligne : `DOUBLE CLICK gruen 1450` **et**
`CLOSED MONTH gruen 1450`.

## Les mesures

* **Rouge d'abord** : 4 rouges / 2 verts. La clause ② chiffre le dégât : avant le
  correctif, `status` passe à `"Beendet"` **à travers un août clos**.
* **Vert après** : **6/6**.
* **Deux sondes, chacune avec son assertion d'applicabilité** : **A** (verrou
  retiré) → ①②③④ rougissent ; **B** (verrou placé **avant** le garde de forme) →
  **⑥ seule** rougit — la clause **fixe l'endroit** de l'appel.
* **Voisinage** : module entier — **91 fichiers / 1 178 clauses / 0 rouge** ; les
  **37 bancs hors module** qui nomment le Vertrag — **705 clauses / 0 rouge**.
* **Gate Sweep** : `CLOSED MONTH 1450`, `DOUBLE CLICK 1450`, `STALE VERSION/CAS
  1454`, `IDEMPOTENCE 1440`, `AUDIT 1455`, `GOOD ACTOR 1470` verts ;
  `MISSING REASON` reste `ohne` avec son motif.

## Les deux asymétries de paire sont fermées

`zuordnungBeenden` ⇄ `zuordnungWiederOeffnen` et `vertragBeenden` ⇄
`vertragWiederOeffnen` demandent désormais le verrou **dans les deux sens**.
Restent du constat : `zuordnung.aendern`, `vertrag.aendern`, les deux `anlegen`,
et **`belegen` — en attente de décision**.

---

# PORTE ⑨ — `zuordnungAendern` : le ✎ d'une affectation

**O6 · 23.10.2026, 07 h 30.** Neuvième porte. `numstat 1 1`.

Le crayon de l'affectation maison↔chantier déplace des nuits — donc **la clé de
répartition du loyer entre les chantiers** — et ne demandait **aucun** verrou,
alors que son voisin direct `belegungAendern` (l.460) le demande depuis le train
4 et que je l'ai porté aux étendues à la porte ②. **Deux crayons, le même mois
clos, deux règles.**

Le calcul est donc **celui de la porte ②** (`belegungPatchMonate`) : un seul
vocabulaire pour un seul fait, et il connaît déjà les trois mensonges des bornes
prouvés là-bas.

## Où l'appel se place, et pourquoi là

**Derrière les deux refus que la porte avait déjà** — celui de la **forme**
(`zuordnungFehler`) et celui de **Q24** (la somme des parts manuelles) — pour que
chacun nomme **sa** faute avant que le mois parle. La clause ⑦ le fige, et la
sonde B le prouve : le verrou placé devant, **elle seule** rougit.

La **l.1231** ne porte **aucune** citation (mesuré, chemin compris) ; sa voisine
l.1230, `const anteilFehler = …`, en porte **deux** et n'a pas bougé. **Aucune
ligne n'est ajoutée.**

*Au passage : ma première écriture visait l'index 1229 et l'assertion
d'applicabilité l'a arrêtée net — un décalage d'une ligne, dit par la mesure
avant d'avoir touché le fichier. C'est exactement pourquoi chaque écriture passe
par une assertion plutôt que par un `sed`.*

## Les mesures

* **Rouge d'abord** : 4 rouges / 3 verts. La clause ② chiffre le dégât : avant le
  correctif, `bis` passe à `2026-07-05` — août s'était vidé.
* **Vert après** : **7/7**.
* **Deux sondes** : **A** (verrou retiré) → ①②③④ ; **B** (verrou devant la forme
  et Q24) → **⑦ seule**.
* **Voisinage** : module — **92 fichiers / 1 185 clauses / 0 rouge** ; les **199
  bancs hors module** nommant la Zuordnung — **4 089 clauses / 0 rouge**.
* **Gate Sweep** : `CLOSED MONTH` est **neuf** à la l.1231 (la porte n'en avait
  **aucun**) ; `DOUBLE CLICK 1227`, `STALE VERSION/CAS 1233`, `IDEMPOTENCE
  1223`, `AUDIT 1234`, `GOOD ACTOR 1338` inchangés.

---

# PORTE ⑩ — `vertragAendern` : et ici, le troisième mot de la décision compte

**O6 · 23.10.2026, 07 h 45.** Dixième porte — **la dernière avant le GEL**.

## Deux faits différents vivent dans cette porte

**① Les dates.** Une borne qui bouge déplace des mois entiers : le geste des
neuf portes d'avant, calcul **emprunté** à `belegungPatchMonate` (porte ②).

**② Le montant, et il ne déplace aucune date.** Mesuré à la source :
`monatsKostenAm` (`logic.js`) rend `betrag + nebenkosten` **du contrat actif** —
« le TERME vient de la même autorité que le montant », n°253. Changer l'un des
deux change donc le coût de **chaque mois que le contrat recouvre**, y compris un
mois arrêté dont l'Abrechnung a déjà été lue **et payée**.

La décision du 23.10 ne dit pas « toute nuit » : elle dit « toute nuit, **tout
loyer ou tout montant** ». **C'est la seule porte du lot où le troisième mot a
une conséquence.**

## Et `kaution` n'en fait pas partie — mesuré aussi

`monatsKostenAm` **ne la lit pas** : une caution n'est pas un loyer mensuel. La
demander au verrou serait un **sur-appel**, et un mois demandé en trop est une
faute à part entière (leçon de la porte ⑤). La clause ⑥ l'interdit, et la **sonde
B** le prouve : `kaution` ajoutée aux champs d'argent, **① et ⑥ rougissent**.

## Les mesures

* **Rouge d'abord** : 5 rouges / 3 verts.
* **Vert après** : **8/8**.
* **Trois sondes, chacune avec son assertion d'applicabilité** :
  * **A** — la règle du montant retirée : **①③④⑤** rougissent (les dates seules
    ne voient rien) ;
  * **B** — `kaution` ajoutée aux champs d'argent : **①⑥** rougissent (le
    sur-appel) ;
  * **C** — le verrou placé **avant** le garde de forme : **⑧ seule** rougit.
* **Voisinage** : module — **93 fichiers / 1 193 clauses / 0 rouge** ; les **37
  bancs hors module** nommant le Vertrag — **705 clauses / 0 rouge**.
* **Gate Sweep** : `CLOSED MONTH` est **neuf** à la l.1378 (la porte n'en avait
  **aucun**) ; `DOUBLE CLICK 1378`, `STALE VERSION/CAS 1379`, `IDEMPOTENCE
  1374`, `AUDIT 1380`, `GOOD ACTOR 1470` inchangés. `numstat 2 2`.

## LE GEL, ET CE QUI RESTE ÉCRIT POUR LA SUITE

Ordre du coordinateur cloud reçu à 06 h 42 (mot de le propriétaire, peu d'usage
restant) : **arrêter après la porte en cours**, ne faire que **A15 ①** (les trois
chaînes neuves dans les cinq langues) pour que la branche soit verte, puis
s'arrêter.

**Ce qui reste donc à faire, et qui est déjà décidé** — je le laisse écrit pour
qui reprendra :

* **`belegen`** : décision déléguée rendue — un mois clos l'est pour **toutes**
  les portes. Une période qui touche un mois clos est **refusée**, avec un motif
  qui **nomme** le mois et dit quoi faire (« Zeitraum ab \<1. offener Tag\>
  anlegen »), en cinq langues. Rien n'est coupé en silence.
* **`zuordnung.anlegen`** et **`vertrag.anlegen`** : même famille que ⑨ et ⑩.
* Trois chemins que le lot C a relevés hors de mes dix portes, décisions
  déléguées : **(a)** `unterkunft.aendern` — un patch de `kostenMonat` qu'un mois
  clos relirait (repli de `monatsKostenAm`) est refusé avec motif ; **(b)**
  `unterkunft.loeschen` d'une maison portant un séjour qui touche un mois clos,
  refusé avec motif ; **(c)** `mitarbeiterEntfernt` — c'est **l'appel** qui
  manque, la porte de `freigeben` (`auszugMonate` + `monatSperrePruefen`) étant
  déjà là.

---

# PORTE ⑪ — `belegen` : loger un homme sur un mois clos (train 5)

**Train 5 · 23.10.2026.** Première des six portes laissées « déjà décidées » au
GEL. `numstat 3 3` sur `repository.js` (2271 → 2271).

## La décision, exécutée telle qu'écrite

Un mois clos l'est pour **toutes** les portes : une période qui **touche** un
mois clos est **refusée**, et le motif **nomme** le mois et **dit quoi faire**.
Les deux cas `belegen` du relevé (l.430-431) qui **passaient** refusent
désormais — c'est le renversement décidé, pas un effet de bord. Rien n'est
coupé en silence : la porte ne raccourcit pas la période à la place de celui
qui la saisit.

## Le calcul, et pourquoi à rebours

`anlegenMonate({ von, bis, jetzt })` (monatsTore.js) : **tous** les mois de la
période qui naît, fin ouverte jusqu'au mois courant, rendus **du plus récent au
plus ancien**. Le premier mois clos rencontré porte le refus : c'est donc le
**dernier** mois clos de la période, et le conseil qui le suit est **juste du
premier coup** — une période saisie depuis ce jour-là ne touche plus aucun mois
clos (clause ⑥, sonde C).

## Le conseil, et la ligne 56 qu'il ne fallait pas toucher

Le refus reste dans `monatSperrePruefen`, seule autorité. Il reçoit un
**troisième argument**, le conseil (`ZEITRAUM_RAT = "Oder: Zeitraum ab {tag}
anlegen."`), et `sperrRat` (monatsTore.js) le dit dans la langue active, `{tag}`
valant le **1er jour ouvert** après le mois refusé — en sautant les mois clos
contigus (clause ⑤, sonde D). Un magasin illisible vaut ouvert, comme dans le
verrou lui-même.

**La signature l.56 est figée AU CARACTÈRE** par le témoin
`src/__tests__/lauf4/befunde-01-auszug-monat-geschlossen.test.js` ① — ma
première écriture (`, rat = ""`) l'a fait rougir. Je l'ai **rendue à l'octet** et
le troisième argument est lu par `arguments[2]` sur la l.66, qui ne porte aucune
citation.

**Cinq langues** : la clef vit en fin de `nachtraege()` (`src/i18n.js`), comme
les blocs X16 et ABW — `i18n.auto.js` est cité par ligne. Le marqueur `{tag}`
reste dans la clef. tr/pl/ro posés sans locuteur : **à relire**.

## UN TÉMOIN DU LAUF 4 POSAIT SON SÉJOUR DANS UN MOIS CLOS

`befunde-01` ② (trois clauses) et sa clause `belegungAendern` fermaient
novembre **puis** logeaient l'homme — ce que la décision interdit maintenant.
J'ai **inversé l'ordre** (séjour posé, puis mois fermé) : le banc éprouve
l'Auszug d'un mois clos, jamais la pose, et sa garantie est inchangée (12/12).
Je le dis plutôt que de le glisser.

## Les mesures

* **Rouge d'abord** : 7 rouges / 3 verts (⑦⑧⑨, les autres bords).
* **Vert après** : **10/10**.
* **Quatre sondes, chacune avec son assertion d'applicabilité** :
  **A** (verrou retiré) → ②③④⑤⑥ ; **B** (verrou placé avant le rejeu
  `clientRequestId`) → **⑧ seule** ; **C** (mois dans l'ordre, pas à rebours) →
  ①⑥ ; **D** (le conseil ne saute pas les mois clos contigus) → **⑤ seule**.
* `i18n.coverage`, `i18n.doublons`, `i18n.logik` : 22/22.
* **Gate Sweep** : `CLOSED MONTH` passe de `ohne` à **`gruen 334`** ;
  `DOUBLE CLICK 328`, `STALE VERSION/CAS 353`, `IDEMPOTENCE 296`, `AUDIT 354`
  inchangés.

---

# PORTE ⑫ — `zuordnung.anlegen` : la clé de répartition qui naît (train 5)

**Train 5 · 23.10.2026.** `numstat 1 1`, la **l.1206** (0 citation), derrière
`if (anteilFehler) throw …`. Famille de la porte ⑨ : même maison, même clé de
répartition — et ses jumelles `beenden` (⑦, l.1258) et `wiederOeffnen` (⑤,
l.1306) demandent déjà. Le cas du relevé (l.432) qui **passait** refuse. Calcul
et conseil de la porte ⑪ (`anlegenMonate`, `ZEITRAUM_RAT`) : poser un Zeitraum,
un seul libellé, une seule autorité.

* **Rouge d'abord** : 4 rouges / 3 verts. **Vert après** : **7/7**.
* **Trois sondes** (assertion d'applicabilité comprise) : **A** (verrou retiré) →
  ①②③④ ; **B** (verrou devant la forme) → **⑥⑦** ; **C** (après la forme, devant
  Q24) → **⑦ seule** — la clause fixe l'endroit : chaque refus nomme SA faute.
* **Gate Sweep** : `CLOSED MONTH` `ohne` → **`gruen 1206`** ; `DOUBLE CLICK
  1193`, `STALE VERSION/CAS 1208`, `IDEMPOTENCE 1192`, `AUDIT 1209` inchangés.

---

# PORTE ⑬ — `vertrag.anlegen` : le bail qui naît (train 5)

**Train 5 · 23.10.2026.** `numstat 1 1`, la **l.1356** (0 citation), derrière
le garde de forme et `Unterkunft nicht gefunden.` (l.1355, citée par le Gate
Sweep `DOUBLE CLICK` : non touchée). Famille de la porte ⑩ (`vertrag.aendern`),
mesurée à la source : `monatsKostenAm` rend `betrag + nebenkosten` du contrat
actif et le repli `kostenMonat` **seulement** sans contrat — un bail qui naît
change le coût de **chaque** mois qu'il recouvre, **même à 0 €** (900 → 0,
clause ③). Le cas du relevé (l.433) qui **passait** refuse. Calcul et conseil de
la porte ⑪ (`anlegenMonate`, `ZEITRAUM_RAT`) : aucun libellé neuf.

* **Rouge d'abord** : 4 rouges / 3 verts. **Vert après** : **7/7**.
* **Trois sondes** (assertion d'applicabilité comprise) : **A** (verrou retiré) →
  ①②③④ ; **B** (verrou devant la forme) → **⑥⑦** ; **C** (après la forme, devant
  la maison) → **⑦ seule**.
* **Gate Sweep** : `CLOSED MONTH` `ohne` → **`gruen 1356`** ; `DOUBLE CLICK
  1355`, `STALE VERSION/CAS 1365`, `IDEMPOTENCE 1354`, `AUDIT 1366`, `GOOD ACTOR
  1470` inchangés.
* **Voisins** (un fichier à la fois) : les 8 bancs qui posent un Vertrag près
  d'un mois clos — **103 clauses / 0 rouge**.

---

# PORTE ⑭ — `unterkunft.aendern` : la fiche qu'un mois clos relirait (train 5)

**Train 5 · 23.10.2026.** Décision (a) du GEL. `numstat 2 2` sur
`repository.js` (2271 → 2271) : l'import l.43 et la **l.134** (0 citation),
`const fehler = unterkunftFehler(neu);` — le verrou n'y joue que **sans**
faute de forme, et la l.135 (citée par `DOUBLE CLICK`) n'est pas touchée.

## La mesure, d'abord (logic.js)

`monatsKostenAm` (l.550-570) : le contrat **actif** fait le coût du mois ;
`kostenMonat` n'est qu'un **repli**, lu seulement quand **aucun** contrat ne
couvre, et seulement dans la vie de la maison (`aktivAb` … `vertragsEndeAm`) —
hors de sa vie, **0**. `sollKostenMonat` (l.1333) sonde le **15**, puis le 1er et
le dernier jour : un contrat qui ne couvre août qu'à partir du 20 laisse le 15
août relire le repli (clause ④).

## Le calcul (monatsTore.js)

`kostenPatchMonate({ alt, neu, vertraege, monate })` demande à **la seule
autorité du loyer** le Soll de chaque mois candidat, avant et après le patch,
et rend ceux qui bougent, du plus récent au plus ancien — sans recopier sa
règle. Les candidats sont les mois que le magasin du Monatsabschluss connaît
(`abschlussRepository.list()`, lu par la porte ; illisible = aucun) ; le refus
reste dans `monatSperrePruefen`, qui décide seul ce qui est clos. Aucun libellé
neuf : le motif du verrou dit le mois, le geste (« Unterkunft ändern ») et quoi
faire (« Erst den Monatsabschluss öffnen »).

**Ce que le calcul couvre au-delà du mot « kostenMonat »**, et je le dis : le
Soll d'un mois clos relit aussi `vertragsBeginn` et `vertragsEnde` de la fiche
(la vie de la maison). Un patch de ces champs qui change le Soll d'un mois clos
est demandé de la même façon — c'est le même fait (un euro arrêté qui bouge),
mesuré par la même autorité. Un patch qui ne change aucun Soll clos passe.

* **Rouge d'abord** : 3 rouges / 5 verts. **Vert après** : **8/8**.
* **Quatre sondes** (assertion d'applicabilité comprise) : **A** (verrou retiré)
  → ①③④ ; **B** (verrou devant la forme) → **⑧ seule** ; **C** (le CHAMP
  comparé, pas le Soll) → **⑤⑦** — l'anti-sur-appel tient au Soll ; **D** (tous
  les mois connus, sans filtre) → **⑤⑥⑦**.
* **Gate Sweep** : `CLOSED MONTH` `ohne` → **`gruen 134`** ; `DOUBLE CLICK
  135`, `STALE VERSION/CAS 136`, `IDEMPOTENCE 131`, `AUDIT 137` inchangés.
* **Voisins** (un fichier à la fois) : les 22 bancs du module qui ferment un
  mois et les 8 bancs hors module qui touchent la maison et le Monatsabschluss
  — **30 fichiers / 505 clauses / 0 rouge**.

---

# PORTE ⑮ — `unterkunft.loeschen` : la maison qui emporte ses séjours (train 5)

**Train 5 · 23.10.2026.** Décision (b) du GEL. `numstat 2 2` sur
`repository.js` (2271 → 2271) : l'import l.43 et la **l.184**, derrière le
`throw` du motif — la ligne garde son motif cité (`MISSING REASON 184`) mot
pour mot, l'appel vient après lui sur la même ligne : un motif manquant est
nommé d'abord (clause ⑦, sonde B). Les l.179-183 (0 citation) sont du
commentaire **avant** le motif ; y poser l'appel l'aurait fait passer devant.

La maison partie, ses séjours partent avec elle, et chacune de leurs nuits sort
des mois qu'ils recouvrent. Le calcul (`loeschenMonate`, monatsTore.js) :
l'**étendue entière** de chaque séjour, fin ouverte jusqu'au mois courant —
`anlegenMonate` de la porte ⑪, emprunté. Aucun libellé neuf.

**Ce que je n'ai pas élargi, et je le nomme** : une maison **sans** séjour mais
dont un mois clos relit le repli `kostenMonat` (porte ⑭) emporte aussi ce Soll
en partant. La décision (b) dit « un séjour » : je m'y tiens (clause ⑥, la
maison sans séjour part) et je le laisse écrit pour une décision.

* **Rouge d'abord** : 3 rouges / 4 verts. **Vert après** : **7/7**.
* **Trois sondes** (assertion d'applicabilité comprise) : **A** (verrou retiré)
  → ①②③ ; **B** (verrou devant le motif) → **⑦ seule** ; **C** (les deux bornes
  du séjour, pas l'étendue) → ①②③.
* **Gate Sweep** : `CLOSED MONTH` `ohne` → **`gruen 184`** ; `MISSING REASON
  184`, `STALE VERSION/CAS 185`, `DOUBLE CLICK 177`, `IDEMPOTENCE 176`, `AUDIT
  253` inchangés.
* **Voisins** (un fichier à la fois) : **31 fichiers / 513 clauses / 0 rouge**.

---

# PORTE ⑯ — `mitarbeiterEntfernt` : l'appel qui manquait (train 5)

**Train 5 · 23.10.2026.** Décision (c) du GEL. `numstat 1 1`, la **l.838** (0
citation), avant l'écriture l.839. La cascade ferme les séjours ouverts d'un
homme retiré, à la date : le geste exact de `freigeben` (l.661). Sa porte
existait (`auszugMonate` + `monatSperrePruefen`, mot « Auszug ») ; **seul l'appel
manquait**. Tous les séjours sont demandés **avant** toute écriture : tout ou
rien (clause ④).

**Le Gate Sweep disait vert à tort** : `CLOSED MONTH gruen 56` — il lisait la
**déclaration** de `monatSperrePruefen`, pas un appel. Il dit maintenant
**`gruen 838`**, l'appel lui-même ; les autres contrôles (`STALE VERSION/CAS
839`, `DOUBLE CLICK 835`, `AUDIT 847`, `NOTIFICATION 854`) sont inchangés.

**Ce que je nomme et ne touche pas** (hors de mon module) : l'appelant,
`verwaltungRepository.mitarbeiterEntfernt` (verwaltung/repository.js
l.1216-1223), appelle cette porte en **best-effort** (`try … catch →
console.warn`). Un refus du verrou y est donc **avalé** : l'homme est retiré,
son séjour reste **ouvert**, et aucun motif n'atteint l'écran. Le mois clos est
protégé ; le lit, lui, reste occupé sans que rien ne le dise. À décider par le
propriétaire de la cascade (remonter le refus, ou une cloche).

* **Rouge d'abord** : 4 rouges / 2 verts. **Vert après** : **6/6**.
* **Trois sondes** (assertion d'applicabilité comprise) : **A** (appel retiré)
  → ①②③④ ; **B** (le mois de la fin seul, `auszugMonate` contourné) → **②
  seule** ; **C** (le premier séjour seul demandé) → **④ seule**.
* **Voisins** (un fichier à la fois) : les bancs de la cascade du retrait qui
  touchent la maison, plus ceux des portes ⑭⑮ — **34 fichiers / 537 clauses / 0
  rouge**.

---

# PORTE ⑮ ÉTENDUE AU REPLI — `unterkunft.loeschen`, séjour ou pas (T6-U)

**23.10.2026, campagne SIM5 lot T6-U, volet A.** DÉCISION DE LE PROPRIÉTAIRE (« décide
selon ton vorschlag », tranchée par la coordination) sur ce que la porte ⑮
avait nommé sans l'élargir : on interdit aussi. L'esprit de la porte est « le
Soll d'un mois clos ne bouge pas en silence » ; si la suppression change ce
qu'un mois clos **relirait** (le repli `kostenMonat`), elle demande ses mois,
séjour ou pas. `numstat 1 1` sur `repository.js` (**2271 → 2271**) : la
**l.184** seule, derrière le `throw` du motif comme avant.

## Ce qu'un mois clos relit d'une maison — mesuré aux lecteurs

* **L'autorité** : `sollKostenMonat` (logic.js l.1333) — le contrat actif,
  sinon le repli dans la vie de la maison.
* **Les mois lus** : `zahlungsStand` (logic.js l.899-900) et la Statistik
  (`kostenAusUnterkunft`, sammler.js l.536-553) ne lisent que les **mois de vie**
  (`monateVon`) et les **mois d'une échéance** de la maison. Une maison **sans
  vie** (ni début, ni séjour, ni paiement) a un `sollKostenMonat` de 900 € en
  août — et aucun lecteur ne lit août pour elle. Refuser sa suppression, ce
  serait refuser d'effacer une fiche jamais habitée pour un Soll que personne
  ne relit : le calcul emprunte le périmètre des lecteurs (clause ⑪, sonde B).
* **La maison partie** : la Statistik la relit par un **mandataire** qui ne porte
  que l'id (sammler.js l.588) — ses contrats restent (n°125 (c)), son repli s'en
  va. Le calcul compare la fiche à ce mandataire, par `kostenPatchMonate` de la
  porte ⑭ : un mois qu'un contrat couvre ne bouge pas et n'est pas demandé
  (clause ⑩, sonde C).

Le calcul (`loeschenSollMonate`, monatsTore.js, ajouté en fin de fichier ;
`loeschenMonate` l'unit aux étendues des séjours) ne lit aucun magasin. La porte
lui passe les mois connus du Monatsabschluss (illisible = aucun, comme ⑭), les
contrats et les échéances. Refus dans `monatSperrePruefen` seul, **aucun libellé
neuf** (« Monat … ist geschlossen — Unterkunft löschen nicht mehr möglich »).

## La clause ⑥ réécrite — un changement de prémisse ordonné

L'ancienne ⑥ (« une maison sans séjour — elle part ») mesurait le comportement
d'avant. Elle est réécrite **avec sa source** (la décision du 23.10, citée dans
l'en-tête du banc) : une maison **sans séjour mais vivante** en août est refusée.
La maison de l'ancienne ⑥ était **sans vie** : elle part toujours, c'est la
nouvelle ⑪. L'ancienne ⑤ (séjour mai-juin) faisait vivre la maison dès mai —
août relisait son repli, la décision la refuse ; pour garder ce qu'elle mesurait
(l'étendue du séjour), un contrat couvre maintenant l'année.

* **Rouge d'abord** : 3 rouges / 10 verts (⑥ ⑨ ⑫) ; la mesure ⑧ (la Statistik
  chiffre août 900 €, puis 0 la maison partie) est verte avant : c'est la
  prémisse. **Vert après** : **13/13**.
* **Cinq sondes** (assertion d'applicabilité comprise, `porte15-repli/sonde.txt`) :
  **A** (le repli retiré) → ⑥⑨⑫ ; **B** (sans le périmètre des lecteurs) →
  **⑪ seule** ; **C** (après = Soll 0, pas le mandataire) → **⑤⑩** ; **D** (sans
  les mois d'échéance) → **⑫ seule** ; **E** (le garde du motif retiré) → **⑦
  seule**.
* **Gate Sweep** : les onze verdicts inchangés, `CLOSED MONTH gruen 184`,
  `MISSING REASON gruen 184`.
* **Voisins** (un fichier à la fois, `porte15-repli/voisins.txt`) : tout
  `src/modules/unterkunft` — **102 fichiers / 1 266 clauses** — et les 30 bancs
  hors module qui nomment la maison — **132 fichiers / 1 841 clauses / 0 rouge**.
* **Nommé, non touché** : la l.134 (porte ⑭) porte un `no-useless-assignment`
  d'eslint (`let bekannt = {}` réassigné dans le `try`) — présent à la base
  `f3741ec53`, ligne citée par le Gate Sweep ; la l.184 ne le reproduit pas.

---

# CASCADE ⑯ — LE REFUS SE PROPAGE (T6-U)

**23.10.2026, campagne SIM5 lot T6-U, volet B.** DÉCISION DE LE PROPRIÉTAIRE (« décide
selon ton vorschlag », tranchée par la coordination) sur ce que la porte ⑯
avait nommé sans le toucher : le retrait d'un Mitarbeiter dont un séjour touche
un mois clos est **refusé avec son motif** (le mois nommé), comme les portes
⑬⑭⑮ — « tout ou rien », « un refus exige son motif ».

## La mesure du chemin, d'abord

* **Un seul appelant** : l'écran des Stammdaten, `del` (`src/legacy/App.jsx`
  l.18618). `VerwaltungBereich.jsx` n'appelle pas la cascade (0 occurrence) :
  il n'est pas touché.
* **L'ordre de `del`** : l'homme est retiré d'abord (`mitarbeiterSchreiben`,
  l.18687), puis le plan est vidé, le Verlauf écrit, et la cascade part **sans
  être attendue** (l.18756, `.catch → console.warn`). Un refus n'atteignait
  donc jamais l'écran, quoi que fasse la cascade.
* **L'ordre de la cascade** (`verwaltung/repository.js` l.1089) : la branche
  Unterkunft (l.1216-1223) vient **après** les Dokumente, les Nachweise, les
  Freigaben, les Anträge, le Fuhrpark et la Fahrgemeinschaft. Y laisser
  remonter le refus aurait laissé tout cela écrit : la moitié d'un retrait.
* **Quel mois clos la cascade touche** : elle ne passe aucun Stichtag, le
  séjour se ferme **aujourd'hui** (unterkunft/repository.js l.831). La sortie
  n'emporte que les nuits d'aujourd'hui à maintenant : c'est le **mois courant
  clos** qui refuse (la maison le permet, abschluss/repository.js l.86) ; un
  mois passé clos garde ses nuits et ne refuse rien (clause ⑤). Le rouge
  d'abord le montre : `console.warn("[verwaltung] Unterkunft …", Monat 2026-10
  ist geschlossen …)` — le refus avalé : les documents archivés, le séjour
  resté ouvert, et rien à l'écran.
* **Le chemin des autres refus jusqu'à l'écran** : `catch (e) { toast(e.message,
  "err") }` (UnterkunftHaeuser l.552-554, l.697-699) ; dans `del`, le `try` du
  retrait a le même : `catch(e){toast(tt(schreibFehlerText(e)),"err");return;}`
  — `schreibFehlerText` rend le message d'origine hors collision.

## Ce qui est en place — quatre lignes remplacées 1:1, aucune insérée

* **unterkunft/repository.js l.838** (2271 → 2271) : la porte ⑯ sait répondre
  **sans écrire** — `{ nurPruefen: true }` en 4e argument, lu par `arguments`
  (la signature l.828 est citée, l'idiome de la l.66) ; même calcul, même
  verrou, même mot (« Auszug »).
* **verwaltung/repository.js l.1098** (3900 → 3900) : sur la ligne du motif,
  derrière lui, la cascade pose cette question **avant toute écriture**. Seul
  le refus du verrou (`monatGeschlossen`) remonte ; une panne technique reste
  best-effort comme avant (la branche l.1216-1223, inchangée, fait le geste).
  `{ nurPruefen }` en 5e argument rend `{ geprueft: true }` sans rien écrire.
* **verwaltung/repository.js l.3442** : la façade transmet ce 5e argument.
* **App.jsx l.18686** (22 593 → 22 593) : `del` pose la question **dans le `try`
  du retrait, avant `mitarbeiterSchreiben`** — le refus passe par le même
  `catch` que tout refus d'écriture (toast « err », `return`) : ni l'homme, ni
  le plan, ni le Verlauf, ni la cascade.
* **Aucun libellé neuf** : le motif est celui du verrou, mot pour mot (« Monat
  … ist geschlossen — Auszug nicht mehr möglich. Erst den Monatsabschluss
  öffnen. »).

## Les mesures

* **Rouge d'abord** : 5 rouges / 4 verts (① ② ③ ④ ⑧), le `console.warn` du refus
  avalé dans la trace (`cascade16/rouge.txt`). **Vert après** : **9/9**.
* **Un écart du banc, mesuré et dit** : la clause ② compare le magasin entier ;
  la clôture du mois archive la Dokumentation **en différé**, et cette ligne
  (`dokumentation_monat_archiviert`) tombait pendant la cascade sans rien lui
  devoir. Le banc l'attend après la clôture ; il n'exclut rien du magasin.
* **Cinq sondes** (assertion d'applicabilité comprise, `cascade16/sonde.txt`) :
  **A** (la question retirée) → ①②③ ; **B** (la question avalée comme une
  panne) → ①②③ ; **C** (la porte ignore `nurPruefen`) → ④⑤ ; **D** (la façade
  perd le 5e argument) → **④ seule** ; **E** (l'écran ne demande plus) → **⑧
  seule**.
* **Gate Sweep** : `verwaltungRepository.mitarbeiterEntfernt` et
  `unterkunftRepository.mitarbeiterEntfernt` — les onze verdicts inchangés, aux
  mêmes lignes.
* **eslint** muet sur les fichiers changés (hors la l.134 préexistante, volet A).
* **Voisins** (un fichier à la fois, `cascade16/voisins.txt`) : les 30 bancs qui
  nomment `mitarbeiterEntfernt`, les bancs qui relisent `del` dans App.jsx ou
  `verwaltung/repository.js` par la source, les bancs du Gate Sweep,
  `i18n.coverage`, et tout `src/modules/unterkunft` (102 fichiers / 1 266
  clauses) — **195 fichiers / 2 869 clauses / 0 rouge**. Un rouge en cours de
  passe, mesuré et dit : `lauf4/befunde-01` lit `src/diagnose/gate-sweep.json`,
  que les bancs du Gate Sweep **régénèrent** quand ils passent avant lui ;
  l'artefact rendu à son état, il rejoue **12/12**. Ce qu'il dit du registre
  régénéré tient au **train 5** (porte ⑯ : `mitarbeiterEntfernt` prouvé sur
  l'appel l.838 et non plus sur la définition l.56 — la clause « L'EMPREINTE »
  l'attend encore sur la l.56), pas à ce lot : à reprendre au prochain
  balayage régénéré.

## Ce qui reste, nommé

* **Le `CLOSED MONTH` de la cascade reste `ohne`** au Gate Sweep : l'instrument
  lit l'idiome du verrou dans le fichier de la porte, et la cascade le
  **délègue** à la porte ⑯. Le dire vert demanderait de toucher l'instrument :
  hors de ce lot.
* **La fenêtre entre la question et le geste** : la branche l.1216-1223 reste
  best-effort. Un mois clos **entre** la question (l.1098) et elle serait encore
  avalé — une clôture dans la même milliseconde ; le faire remonter là
  laisserait les branches déjà écrites. Nommé, non touché.
* **La question vient après la boîte de confirmation** de `del` : on confirme
  (« LÖSCHEN »), puis le refus tombe. C'est le chemin des autres refus
  d'écriture ; une question posée **avant** la boîte demanderait une ligne de
  plus dans la coque.
