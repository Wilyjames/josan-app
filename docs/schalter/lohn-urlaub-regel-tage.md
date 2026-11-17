# Interrupteur `read_from["lohn:urlaub_regel_tage"]` — les jours de travail de la personne comptent

**AUS par défaut**, et il en faut **DEUX** : `lohn:urlaub_regel` (d1) **et**
celui-ci. L'un éteint, le décompte d'aujourd'hui, à l'octet : un jour d'Urlaub
est chaque jour du lundi au vendredi, pour tout le monde.

## Pourquoi (et pourquoi d1 ne suffisait pas)

Relecture légale M5 (`8ozg` § B) : les règles **b** (anteilig) et **c**
(gesetzliches Minimum) donnent un droit en **jours de travail de la personne**
(3 j/sem → c = 12). Décomptés lun–ven, ces douze jours ne font que
**2,4 semaines** : **sous le minimum légal**, et faux. C'est pour cela que d1
ne les propose même pas, et que d2 commence par le DÉCOMPTE.

## Ce que cette tranche livre

- **`src/lib/arbeitstage.js`** — les jours de travail de la personne, **datés** :
  - `ma.arbeitstage` = liste d'entiers 1..6 (1 = lundi … 6 = samedi). Absent ou
    vide = **lun–ven**, comme aujourd'hui. Le dimanche n'est pas offert.
  - `ma.arbeitstageVerlauf = [{ bis, arbeitstage }]` et `arbeitstageAm(ma, datum)`,
    **calqués à l'identique** sur `vertragVerlauf` / `vertragAm`. Sans la date,
    faire passer quelqu'un à 3 j/sem en novembre **recompterait son congé de
    janvier** — mot pour mot le bug L-B4 que `vertragVerlauf` a fermé.
  - « Arbeitstage pro Woche » = `arbeitstageAnzahl(ma, datum)` — **un seul champ
    sert aux deux** (M5 § B point 1).
  - `arbeitstageWechsel(ma, neu, ab)`, calqué sur `vertragWechsel` : les anciens
    jours sont gardés jusqu'à la **veille** de `ab`.
- **`urlaubstageListe(von, bis, ma)` et `urlaubstage(von, bis, ma)`** suivent la
  personne. `ma` est **facultatif** : sans lui, lun–ven, à l'octet.
  **Les deux suivent ENSEMBLE**, parce que `urlaubstage` garde la **porte
  d'entrée** de la réservation (`verwaltung/repository.js`). Si seule la Liste
  suivait, le samedi d'une personne qui travaille le samedi serait refusé **à la
  porte**, avant d'atteindre la liste.
- **Le passé ne bouge pas** : `wirksameUrlaubstage` préfère toujours la
  `tageListe` gelée d'une demande déjà posée, clé allumée ou non.
- **Le férié qui tombe un jour non travaillé** n'est pas un jour de la personne
  (`logic.js` « Feiertag », tranché par M3 `9xv6`).

## ⚠ La paie sort ENTIÈREMENT de d2 — et ne pas la toucher ne suffisait pas

`lohn/stundenkontoGutschrift.js` crédite l'AZK `Math.round((h * 60) / 5)` — un
**÷ 5 en dur** — en parcourant la semaine par la liste des jours. Les deux
forment une **paire** : 5 jours × h/5 = h, le Soll de la semaine. Il appelait
`urlaubstageListe` : **changer cette fonction l'aurait changé lui aussi**, même
« intouché » (M5, `gsb5` point 3).

Il appelle donc maintenant **`urlaubstageListeLunVen`**, qui ne suit **jamais**
personne. Un appel **nommé** dit pourquoi il ne suit pas la personne ; un
argument omis ne dirait rien et se « corrigerait » tout seul au premier passant.

Sans cela : un jour de congé d'un 3 j/sem dans une semaine **servie** serait
crédité h/5 au lieu de h/3 — pour h = 24, **4,8 h au lieu de 8 h dues, −3,2 h
par jour**, droit dans l'AZK. C'est le bug **03-M1** que ce fichier a été écrit
pour fermer. Le banc ⑱ est **rouge** si quelqu'un lui rebranche la liste qui
suit la personne.

## Droits : AUCUN de neuf, et aucune migration

`ma.arbeitstage` est un champ de **premier niveau** de l'élément Mitarbeiter.
La projection serveur de `app:stammdaten`
(`20261028020400_r32_feldprojektion_stammdaten.sql:121`) range par `rest` tout
champ non nommé dans `teile` → groupe `mitarbeiter`, droits `mitarbeiter.write`,
**déjà posés**. Aucune ligne SQL, aucune migration, `roles.js` intact.
Le loger sous `ma.vertrag` l'aurait fait passer au groupe `lohn` (`lohn.write`) :
un **déplacement de droits**, interdit par l'ordre du propriétaire (`ak0s`).

## `verwaltung/logic.js` ne gagne pas une ligne

Ce fichier est cité **par numéro de ligne** (bancs SIM5 « le 1:1 » :
`sim5-schulung-avis-ort-und-datum`, `sim5-schulung-trois-portes-lieu-et-date`,
qui exigent **1473 lignes exactement**). Les corps des deux listes vivent donc
dans `lib/arbeitstage.js`, et logic.js ne garde que des appels, sur ses propres
lignes. L'import est posé sur une **ligne existante** — et pas derrière un `//`,
qui l'aurait avalé en silence.

## Ce que cette tranche NE fait PAS (et qui a ses propres bancs rouges)

1. ~~Les soldes existants~~ — **livré, tranche 3/3**, voir
   « Les soldes » plus bas. Ce qui n'est PAS fait, et qui ne doit pas l'être
   ici : **la conversion n'a été exécutée nulle part**. La fonction existe,
   éteinte, avec son banc idempotent (M5, `gsb5`).
2. ~~Les cases sur la fiche~~ — **livré, tranche (c)**, voir « Les cases »
   plus bas. M6 a tranché (`rv0j`) : **Lohn → Büro-Personal**, à côté de
   « Urlaub/J. ». Reste hors lot : **les règles b et c** elles-mêmes (une seule
   règle existe, `feste_tage`) et **la capture au propriétaire**.

Ce qui manque est nommé ici pour qu'on le voie. **Tant que la capture au
propriétaire n'a pas eu lieu, la clé ne doit pas s'allumer.**

## La porte de réservation (livrée, tranche 2/3)

`urlaubVerbuchen` refuse tout net quand `urlaubstage(von, bis) <= 0` — sa
première ligne utile. Tant que cette porte comptait lun–ven, une personne qui
travaille le **samedi** ne pouvait pas poser son samedi : la demande était
rejetée **avant** d'atteindre la liste des jours, et le défaut ne se voyait
nulle part. C'est pour cela que `urlaubstage` suit la personne elle aussi.

`urlaubVerbuchen` et `urlaubStornieren` prennent un `ma` **facultatif** ; sans
lui, lun–ven, à l'octet. `abwesenheit/wirkung.js` le passe à ses trois appels.

`lohn/bueroUrlaubHalbtag.js` **ne le passe pas** : il ne connaît que
`kalender.maId`, pas la fiche. Ses demi-journées du Büro-Kalender restent donc
sur lun–ven — elles portent de toute façon **un jour explicite**, choisi à la
main dans le calendrier, et non une période à décompter. Si cela doit changer,
il faudra lui donner la fiche, et c'est un lot à part.

`verwaltung/repository.js` est cité **par numéro de ligne** lui aussi
(**4122 lignes** exactement) : tout y est en remplacement sur place. Idem
`verwaltung/logic.js` (1473) et `VerwaltungBereich.jsx` (3114).

### Une garde de source ÉVITÉE plutôt que modifiée

`n217-ein-tag-zaehlt-einmal` cherche le texte `urlaubVerbuchen({ maId: m.id`
dans `wirkung.js` pour prouver que la porte d'approbation existe. Mon premier
jet écrivait `{ ma: m, maId: m.id` et la cassait. `maId` est donc resté en
premier : la garde retrouve sa ligne, et **aucune assertion n'a été touchée**.

## Les soldes (livré, tranche 3/3)

### Le piège, en un exemple

Une personne à 3 j/sem, droit 12, qui a posé une semaine civile entière :

| | anspruch | genommen | reste | en semaines |
|---|---|---|---|---|
| aujourd'hui (lun–ven) | 12 | 5 | 7 | **1,4** |
| règle allumée, sans rien faire | 12 | 5 | 7 | **2,33** |

`anspruch` vaut **12 avant et 12 après** (Teilzeit standard 12 ; règle c =
4 × 3 = 12). Le chiffre ne bouge pas, sa valeur double presque, et **personne ne
voit rien à l'écran**. Le sens de l'erreur est **défavorable à la personne** :
c'est du congé dû.

### La garde qui rend l'allumage inoffensif (M5, `gsb5` point 4)

Chaque compte porte **son** unité : `urlaubKonto[maId].einheit`, absent =
`"lun-ven"` (l'état de tous les comptes aujourd'hui — **aucune donnée à
écrire** pour cela). **Le décompte d'un compte suit SON unité, pas la clé
seule** : `repository.js` passe `ma` à `neueUrlaubstage` **seulement** si
`kontoFolgtPerson(konto)`. Clé allumée sans conversion = chaque compte reste
lun–ven, et le cas « ne rien faire » devient impossible **par construction**.

**Une exception, et je la déclare** : un compte **vide** (aucune demande au
registre, rien de pris, aucun report) suit la personne **immédiatement**. La
garde de M5 protège les **soldes existants** ; un compte vide n'en porte aucun.
Sans cette exception, une personne nouvellement embauchée qui travaille le
samedi ne pourrait pas poser son samedi tant que quelqu'un n'aurait pas
« converti » un compte qui ne contient rien.

**ET LE TROU QUE M5 A LU DANS CETTE EXCEPTION** (`5bcw`), parce qu'il faut
l'écrire : la première réservation REMPLIT le compte. `kontoLeer` devient faux,
`kontoFolgtPerson` aussi, et le compte se relirait en lun–ven alors que sa
première demande a été comptée en jours de la personne. **Deux unités sur le
même compte** — exactement ce que la garde interdit. La réservation qui profite
de l'exception **fige donc son unité dans la MÊME écriture** (`einheit`,
`convertiAm`, `convertiRegel: "compte vide"`), sur une ligne existante de
`repository.js`. Trois gardes : pas de fiche → rien (le Büro-Kalender a compté
lun–ven, et marquer « personne » mentirait sur ce qui vient d'être écrit) ;
rien de décompté → rien ; déjà « personne » → rien (`convertiAm` n'est pas
réécrit).

**Le marqueur ne décide RIEN tout seul** : clé éteinte ensuite, tout se relit
lun–ven, ce compte-là compris — `kontoFolgtPerson` commence par la clé.

### Le recompte, pas un prorata (M5, `gsb5` point 1)

Le prorata est une moyenne qui ne vaut que sur des semaines pleines, et il ment
**dans les deux sens** : lu/ma/me posés (3 jours tous travaillés) → vrai coût 3,
prorata 1,8, on **offre** 1,2 jour ; je/ve posés (aucun travaillé) → vrai coût 0,
prorata 1,2, on **prend** 1,2 jour qui n'est pas dû. Le recompte depuis
`gebuchteAntraege[].tageListe` est exact dans tous les cas, et il est
**vérifiable** : les dates sont là, gelées.

### Ce qui n'est JAMAIS touché

- `genommenJahre` des années **closes** — on ne réécrit jamais une année passée ;
- `anspruch` **saisi à la main** — décision humaine dans l'ancienne unité ; elle
  se re-décide, elle ne se convertit pas en silence. Elle est **signalée** ;
- un compte **sans `tageListe`** — aucun recompte deviné. Il garde son unité, et
  il **se voit** dans la mesure (`ohneListe`) ;
- les `tageListe` elles-mêmes : la preuve reste vérifiable après coup.

### L'ordre, qui ne se négocie pas

**Mesurer en lecture seule → montrer au propriétaire → écrire en une fois.**

1. `urlaubEinheit.js` — le marqueur, le recompte, `umstellungMessen()`. Il
   **n'écrit rien et ne lit aucun magasin** : on lui passe les données.
   La mesure dit la vérité **pendant que la clé est éteinte** : c'est à cela que
   servent `istArbeitstagRoh` / `arbeitstageRoh`, qui ne consultent pas les clés.
2. La capture au propriétaire — **hors de ce lot**.
3. `urlaubEinheitSchreiben.js` — `einheitUmstellen()`, la porte d'écriture.
   **Éteinte** : sans les deux clés, elle ne lit même pas le magasin et rend 0.

### Pourquoi un module à part pour l'écriture

M5 (`gsb5`) : « l'écriture passe par l'**APP** — une fonction du repository,
tracée au Verlauf — **jamais par SQL** ». C'est bien cette fonction-là. Elle vit
dans son propre fichier parce que `repository.js` est cité **par numéro de
ligne** (4122, à l'unité) : il ne peut pas gagner une méthode. **Même magasin,
même clé, même trace — seule l'adresse du code diffère.**

### Une mesure qui corrige la fiche `P54d2.md` § 10.9

§ 10.9 dit que le marqueur survit à la bascule d'année « par construction, et
il n'y a rien à ajouter ». **C'est vrai pour la survie** : `urlaubSpeichern`
reconstruit le compte avec `{ ...bisher, … }`, donc un champ déjà **au
magasin** survit — banc ㉑, vert, et il reste écrit pour le jour où quelqu'un
remplacera ce spread par une liste énumérée.

**Ce n'est pas vrai pour l'entrée** : cette même porte lit une liste **fermée**
de champs sur son argument (`anspruch`, `genommen`, `uebertrag`, `jahr`) et jette
le reste. Lui passer `einheit` ne le pose pas — **mesuré, et le banc le dit**.
C'est exactement ce qui manquait : une porte d'**entrée**. Elle existe
maintenant.

### Droits

`droits : urlaubkonto (lecture seule d'un droit existant)` — la même clé que
`urlaubSpeichern` (`roles.js` `urlaubkonto`, posée le 30.10.2026). **Aucune clé
neuve, aucun droit donné ni retiré, `roles.js` intact.** Le contrôle est
facultatif (`drole` absent = l'appelant l'a déjà fait, comme ailleurs dans ce
module) et **refuse** quand il est demandé et manquant.

## Les cases « Arbeitstage » (livré, tranche c)

**Où** : Lohn › Büro-Personal, à côté de « Urlaub/J. » (M6, `rv0j`). Ni
Stammdaten — bloqué par la preuve d'identité T36 — ni App.jsx.

**Six cases, Mo…Sa. Le dimanche n'est pas offert** : un congé dominical
n'existe pas dans cette maison, et l'offrir inviterait à l'erreur.

**La clé commande aussi LE CHAMP**, et c'est la partie qui compte :

| | clé AUS | clé AN |
|---|---|---|
| les cases, dans le formulaire | absentes | affichées |
| la colonne « Arbeitstage » | absente | affichée (`Mo–Fr` grisé si rien) |
| `arbeitstage` dans les champs de la fiche | **non** | oui |
| la porte d'écriture (création **et** correction) | **jette le champ** | écrit |

Éteinte, un formulaire rempli avant l'extinction **n'écrit rien** : ni
`bueroFicheFelder` (la normalisation) ni la boucle du patch ne connaissent le
champ. Allumée, la valeur fait l'aller-retour jusqu'à `arbeitstageWirksam` —
celle que le décompte des congés lit vraiment.

**Rien n'est écrit pour dire l'état d'aujourd'hui.** Décocher le samedi d'une
semaine complète rend `null`, pas `[1,2,3,4,5]` : « absent = lun–ven ».
Décocher le dernier jour rend `null` aussi — une fiche ne reste jamais sans
aucun jour de travail. Une saisie illisible retombe sur `null`.

**Les jours se comparent par VALEUR.** `[2,6] !== [2,6]` : sans
`arbeitstageGleich`, chaque enregistrement aurait réécrit la fiche et posé une
ligne de Verlauf pour rien. Un banc le tient.

**Trace** : la ligne `mitarbeiter_geaendert` du Verlauf, celle de tous les
autres champs de cette porte, avec `feld: "arbeitstage"`, « — » → « 2,6 ».

**Droits : aucun de neuf.** Le champ suit `darfFicheAendern`, exactement comme
« Urlaubsanspruch » juste au-dessus. `roles.js` intact (1902), aucune
migration : `ma.arbeitstage` est un champ de premier niveau, rangé par `rest`
dans le groupe `mitarbeiter` (voir « Droits » plus haut).

**Fichiers** : `lohn/arbeitstageFeld.js` (pur), `lohn/components/ArbeitstageKaesten.jsx`
(les six cases). `BueroPersonal.jsx` gagne **6 lignes** et aucune logique ;
`lohn/bueroPersonal.js` gagne l'import, 1 ligne de normalisation et 2 lignes de
patch — `FICHE_FELDER`, qui est gelé et exporté, **n'est pas touché**.

**Banc** : `lohn/__tests__/p1-p54d2-cases.test.jsx`, **20 cas** (① l'éteint :
le champ n'existe dans aucune des deux portes · ② l'aller-retour, la trace, la
non-réécriture, l'illisible, le droit · ③ les six cases, le dimanche absent,
le retour au standard, le verrou, la colonne · ④ la source de l'écran : les
deux gardes de clé, et aucun droit neuf).
**Rouge d'abord, prouvé** sur `8b2c35a640`, le neuf greffé et le branchement
NON posé : **5 rouges**, tous pour la bonne raison (rien d'écrit, rien de
tracé, et l'écran sans ses gardes). Les cas « éteint » et les fonctions pures
sont verts des deux côtés, comme ils doivent l'être.
**Passe** : **113** bancs — **1941 verts, 1 ignoré, 0 rouge**.

## Le delta correctif de paiea39-r et M5 (`aaui` / `b46b` / `jxcx`)

Quatre défauts, tous prouvés par les sondes de `paiea39-r`, tous **défavorables
à la personne** sauf le dernier.

### 1. L'année du compte — un seul filtre pour deux défauts

Le recompte ne compte QUE les jours de `tageListe` qui tombent dans
`konto.jahr`. Une demande d'une **année close** ne compte pas ; les jours de
**janvier** d'une demande à cheval sur le 31.12 non plus — ils attendent dans
`genommenJahre` de l'année suivante, et on ne réécrit jamais une année passée.

### 2. Le compte MIXTE — on ne remplace pas, on corrige

```
neu = alt − (les jours datés de l'année du compte, tels qu'ils ont été réservés)
          + (les mêmes jours, recomptés en jours de la personne)
```

La part **saisie à la main**, ou posée sans demande datée, reste donc telle
quelle. La première version REMPLAÇAIT `genommen` par le recompte : elle
l'aurait effacée en silence.

Si le solde est plus petit que ce que ses propres demandes datées ont coûté
(donnée incohérente), le compte est **non convertible**, signalé avec sa raison
(`GRUND_UNSTIMMIG`, compté à part dans la mesure), et il reste lun–ven. On ne
devine rien.

### 3. Le « samedi gratuit », refusé

La porte suivait la **clé** ; le décompte suit l'**unité du compte**. Entre les
deux, un trou : clés allumées, compte non converti, un samedi seul passait la
porte — puis la liste des jours comptait lun–ven et ne trouvait rien. La
demande s'inscrivait au registre **à 0 jour** : un congé posé, accepté, qui ne
coûte rien.

La porte suit donc la même unité que le décompte. Elle a dû **descendre de deux
lignes** pour cela (il faut avoir lu le compte) : elle est posée sur la ligne de
`const konto`, et la ligne qu'elle occupait porte l'explication. Rien n'est
inséré — 4122 lignes à l'unité.

### 4. Le samedi des ANCIENNES demandes : un MINORANT, et c'est voulu

Une demande d'hier n'a jamais pu contenir de samedi : la porte d'hier le
refusait. Le recompte ne peut donc pas en trouver — il rend **au plus** ce qui a
été réservé. L'écart est **favorable à la personne**, et M5 a tranché : pas de
correction. « Recompte exact » se lit donc : **recompte des jours datés, sans
les samedis non réservés**.

### 5. Les cases s'écrivent DATÉES (M5 `jxcx`, bloquant)

`bueroFicheAendern` passe par `arbeitstageWechsel(ma, neu, ab)` : les anciens
jours valent jusqu'à la **veille** de `ab`, dans `arbeitstageVerlauf` — comme
`vertragVerlauf` (bug L-B4).

- `ab` = **le 1er du mois en cours**. L'écran ne propose aucune date : un mois
  passé, clos ou déjà parti en DATEV, ne change pas parce qu'on coche une case ;
- **première saisie** sur une fiche qui n'avait rien : le Verlauf garde
  **lun–ven** jusqu'à la veille. C'est ce que cette fiche décomptait jusque-là ;
- **décocher** jusqu'à revenir à lun–ven passe par le même chemin (`null` daté),
  pas par un effacement ;
- **deux changements le même mois** : la borne de ce mois-ci est déjà posée et
  elle **tient** — la réécrire figerait les jours d'hier à la place de ceux que
  le mois passé a vraiment connus ;
- la trace du Verlauf dit aussi **`ab`**, et le Verlauf de la fiche ne fait pas
  une seconde ligne de cloche.

Trois conséquences mesurées, chacune avec son banc : le **crédit AZK** de t45 ne
bouge pas (il ne suit jamais la personne), le **férié** lu à sa date reste jugé
avec les jours de l'époque, et la **mesure** d'une demande ancienne compte les
jours de l'époque.

### 6. Deux derniers points (M5 `ioeq`, après le SÛR de `paiea39-r`)

**`ab` se lit à l'heure LOCALE, jamais par `toISOString`.** Le 1er janvier à
00h30 à Berlin, l'UTC est encore le 31 décembre : la borne du Verlauf aurait
figé un mois de trop, et **un mois clos aurait changé**. L'Allemagne est
toujours en avance sur UTC — +1 l'hiver, +2 l'été — donc le défaut valait toute
l'année. Banc horloge : le 1er à 00h30, en hiver **et** en été.

**Sous AUS, rien ne change — pas même la façon d'échouer.** En faisant
descendre la porte de deux lignes (elle doit avoir lu le compte pour suivre son
unité), j'avais déplacé aussi le chemin d'erreur : une demande sans jour ouvré
lisait désormais le magasin avant de rendre 0. La porte d'hier est donc restée
à sa place, gardée par `!urlaubRegelTageAn()`, et rend **avant toute lecture**.
Sous AN, c'est la porte de la ligne `const konto` qui décide. Banc : clé
éteinte, magasin dont **toute lecture jette**, demande sans jour ouvré → 0 jour
et pas une erreur.

### Bancs du delta

`p1-p54d2-einheit.test.js` **26 cas**, `p1-p54d2-porte.test.js` **24 cas**,
`p1-p54d2-cases.test.jsx` **30 cas**.
**Mordant par mutation**, à chaque fois sur le bon banc : plus de filtre
d'année → 3 rouges ; l'ancienne formule (le recompte remplace) → 2 rouges ;
plus de garde d'incohérence → 1 rouge ; la porte qui suit la clé seule → le
samedi gratuit revient ; les cases écrites à plat → 5 rouges ; la première
saisie qui ne garde pas lun–ven → 5 rouges ; la borne du mois réécrite → 2
rouges ; `ab` revenu à `toISOString` → le banc horloge ; la porte d'hier retirée de
sa place → les deux bancs du chemin d'erreur.
**Passe** : 113 bancs — **1966 verts, 1 ignoré, 0 rouge**. Lignes verrouillées
revues à l'unité : 4122 / 1473 / 3114 / 2082 / 77 / 1902.

## Allumage

```sql
insert into app_config (key, value) values ('lohn:urlaub_regel', 'an');
insert into app_config (key, value) values ('lohn:urlaub_regel_tage', 'an');
```

**Les deux sont nécessaires.** Et pas avant que les trois parts ci-dessus
soient livrées, ni avant la capture au propriétaire.

## Retour arrière

```sql
delete from app_config where key = 'lohn:urlaub_regel_tage';
```

Immédiat, sans migration. Les cases posées restent sur les fiches, simplement
plus personne ne les lit.

## Banc

`src/lib/__tests__/p1-p54d2-arbeitstage.test.js`, **22 cas** : ① l'ÉTEINT (les
cases posées ne changent rien ; chaque clé seule ne suffit pas ; sans `ma`,
lun–ven) · ③ la semaine d'un 3 j/sem coûte **trois** jours · ④ le **samedi**
compte, par la liste **et** par `urlaubstage` · ⑨ le passé garde sa `tageListe`
· ⑩ les jours sont **datés** · ⑪ sans cases, lun–ven · ⑱ la paie : aucun appel
à la liste qui suit la personne, et `abwesenheitsTage` rend les mêmes jours.

**Rouge d'abord, prouvé** sur `8b2c35a640`, le seul neuf greffé et le
branchement NON posé : **6 rouges**, tous pour la bonne raison.
**Passe** : 152 bancs (tout ce qui lit `urlaubstage`, `verwaltung/logic.js`,
`stundenkontoGutschrift`, `arbeitstage`, `urlaubVerbuchen`, `resturlaub`) —
**2457 verts, 0 rouge**.

### Bancs de la tranche 3/3

`src/modules/verwaltung/__tests__/p1-p54d2-einheit.test.js`, **20 cas** : le
marqueur absent = lun–ven · le compte vide suit la personne · le recompte exact
(les deux sens du mensonge du prorata) · aucune `tageListe` = rien de deviné ·
`anspruch` saisi signalé, pas converti · années closes intactes · la mesure
**n'écrit rien** (banc ㉔) · `kontoUmstellen` idempotente.

`src/modules/verwaltung/__tests__/p1-p54d2-porte.test.js`, **19 cas** : les 6 de
la porte (tranche 2/3) · ㉑ le marqueur survit à la bascule d'année, et
`urlaubSpeichern` **ne sait pas le poser** · ㉕ l'écriture : éteinte elle ne lit
rien, allumée elle écrit le recompte exact (5 → 1) et pose le marqueur, la trace
nomme **les deux soldes, les deux unités et la règle**, rejouée elle n'écrit
rien et **ne réécrit pas `convertiAm`**, un compte sans demande datée n'est pas
touché, et sans le droit la porte refuse · ㉖ le compte vide fige son unité à
la première réservation (M5 `5bcw`) : la deuxième demande reste dans la même
unité, la clé éteinte ensuite tout redevient lun–ven, sans fiche aucun marqueur,
et un compte qui porte déjà un solde n'en gagne pas en passant.

**Mordant prouvé par mutation** (le module est neuf : un rouge « d'abord » n'y
dirait que « le fichier n'existe pas »). Quatre mutations, quatre rouges, chacun
sur le bon banc : la porte qui n'écoute plus la clé → ㉕ ÉTEINT ; le marqueur
non posé → ㉕ ALLUMÉ + idempotence ; la mesure qui ne voit plus « déjà
converti » → idempotence ; la trace qui ne dit plus l'unité → la trace.

**Passe de la tranche 3/3** : les **89** mêmes bancs — **1707 verts, 1 ignoré,
0 rouge**. Lignes verrouillées revérifiées : 4122 / 1473 / 3114 / 2082 / 77 /
1902, à l'unité.
